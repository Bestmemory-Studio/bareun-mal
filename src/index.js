const { buildIndex, evaluateText, sanitizeText } = require('./engine');
const koDict = require('./generated/dict-ko.json');

let enDictCache = null;
let intlDictCache = null;

function getEnDict() {
  if (!enDictCache) {
    enDictCache = require('./generated/dict-en.json');
  }
  return enDictCache;
}

function getIntlDict() {
  if (!intlDictCache) {
    intlDictCache = require('./generated/dict-intl.json');
  }
  return intlDictCache;
}

const DEFAULT_CATEGORIES = [
  'profanity', 'slang', 'sexual', 'hate', 'english',
  'japanese', 'chinese', 'russian', 'spanish', 'french', 'german', 'portuguese'
];

const KO_CATEGORIES = new Set(['profanity', 'slang', 'sexual', 'hate']);
const INTL_CATEGORIES = ['japanese', 'chinese', 'russian', 'spanish', 'french', 'german', 'portuguese'];

const PRESET_CATEGORIES = {
  full: DEFAULT_CATEGORIES,
  'ko-en': ['profanity', 'slang', 'sexual', 'hate', 'english'],
  'ko-only': ['profanity', 'slang', 'sexual', 'hate']
};

const SHARED_INDEX_CACHE = new Map();
const FILLER_RE = /(?<=[가-힣])(?:[ㅋㅎㅠㅜㅡㅣ|]+|[a-z]+)(?=[가-힣])/gi;

class bareunMal {
  constructor(options = {}) {
    this.threshold = typeof options.threshold === 'number' ? options.threshold : 0.7;
    this.reviewThreshold = typeof options.reviewThreshold === 'number' ? options.reviewThreshold : 0.45;
    this.contextWindowMs = typeof options.contextWindowMs === 'number' ? options.contextWindowMs : 30000;
    this._userContextHistory = new Map();

    const presetList = options.preset && PRESET_CATEGORIES[options.preset] ? PRESET_CATEGORIES[options.preset] : DEFAULT_CATEGORIES;
    const categoryOption = options.enabledCategories || options.categories || presetList;
    this.enabledCategories = new Set(categoryOption);

    const hasCustomWords = Boolean(options.customWords && Object.keys(options.customWords).length > 0);
    const hasCustomExceptions = Array.isArray(options.exceptions) && options.exceptions.length > 0;
    this._isDefaultConfig = !hasCustomWords && !hasCustomExceptions && !options.dictionary;

    const cacheKey = [...this.enabledCategories].sort().join(',');

    if (this._isDefaultConfig && SHARED_INDEX_CACHE.has(cacheKey)) {
      this.dictionary = null;
      this.exceptions = null;
      this.index = SHARED_INDEX_CACHE.get(cacheKey);
      return;
    }

    this._initDictionaries(options);
    this._rebuildIndex();

    if (this._isDefaultConfig) {
      SHARED_INDEX_CACHE.set(cacheKey, this.index);
    }
  }

  _initDictionaries(options = {}) {
    const customDict = options.dictionary || null;
    const needEn = this.enabledCategories.has('english');
    const needIntl = INTL_CATEGORIES.some((c) => this.enabledCategories.has(c));

    const enSource = customDict || (needEn ? getEnDict() : {});
    const intlSource = customDict || (needIntl ? getIntlDict() : {});

    this.dictionary = {};
    for (const cat of DEFAULT_CATEGORIES) {
      if (!this.enabledCategories.has(cat)) {
        this.dictionary[cat] = [];
        continue;
      }
      if (customDict && Array.isArray(customDict[cat])) {
        this.dictionary[cat] = [...customDict[cat]];
      } else if (KO_CATEGORIES.has(cat)) {
        this.dictionary[cat] = [...(koDict[cat] || [])];
      } else if (cat === 'english') {
        this.dictionary[cat] = [...(enSource.english || [])];
      } else {
        this.dictionary[cat] = [...(intlSource[cat] || [])];
      }
    }

    const baseExceptions = customDict && Array.isArray(customDict.exceptions)
      ? customDict.exceptions
      : (koDict.exceptions || []);
    this.exceptions = new Set(baseExceptions);

    if (options.customWords) {
      for (const [cat, words] of Object.entries(options.customWords)) {
        if (!this.dictionary[cat]) this.dictionary[cat] = [];
        this.dictionary[cat].push(...words);
      }
    }

    if (Array.isArray(options.exceptions)) {
      for (const ex of options.exceptions) {
        this.exceptions.add(ex);
      }
    }
  }

  _ensureMutableDictionary() {
    if (!this.dictionary) {
      this._initDictionaries();
    }
  }

  _rebuildIndex() {
    this.index = buildIndex(this.dictionary, this.exceptions);
  }

  addWords(category, words = []) {
    this._ensureMutableDictionary();
    if (!this.dictionary[category]) {
      this.dictionary[category] = [];
    }
    this.dictionary[category].push(...words);
    this._rebuildIndex();
  }

  addExceptions(words = []) {
    this._ensureMutableDictionary();
    for (const w of words) {
      this.exceptions.add(w);
    }
    this._rebuildIndex();
  }

  _evaluate(text) {
    const first = evaluateText(text, this.index, this.enabledCategories);
    if (first.score >= this.threshold) return first;
    const source = String(text || '');
    const stripped = source.replace(FILLER_RE, '');
    if (stripped === source) return first;
    const second = evaluateText(stripped, this.index, this.enabledCategories);
    return second.score >= this.threshold ? { ...second, spans: [] } : first;
  }

  checkSync(text) {
    const evalResult = this._evaluate(text);
    const isProfane = evalResult.score >= this.threshold;
    let action = 'allow';
    if (evalResult.score >= this.threshold) {
      action = 'block';
    } else if (evalResult.score >= this.reviewThreshold) {
      action = 'review';
    }

    return {
      isProfane,
      action,
      score: evalResult.score,
      severity: evalResult.severity,
      categories: evalResult.categories,
      hits: evalResult.hits,
      context: evalResult.context
    };
  }

  checkWithContext(userId, text, now = Date.now()) {
    const current = this.checkSync(text);
    const key = String(userId || 'anonymous');
    const prevList = (this._userContextHistory.get(key) || []).filter(
      (item) => now - item.at <= this.contextWindowMs
    );

    const cleanTail = [];
    for (let i = prevList.length - 1; i >= 0; i--) {
      if (prevList[i].score >= this.reviewThreshold) break;
      cleanTail.unshift(prevList[i].text);
    }

    const joinedRecent = [...cleanTail, String(text || '')].join(' ');
    const splitBypassEval = cleanTail.length > 0 ? this._evaluate(joinedRecent) : null;

    const recentViolations = prevList.filter((p) => p.score >= this.reviewThreshold).length;
    const escalationBoost = recentViolations > 0 ? Math.min(0.25, recentViolations * 0.1) : 0;

    let finalScore = current.score;
    let finalCategories = current.categories;
    let finalHits = current.hits;
    let finalSeverity = current.severity;
    let splitMerged = false;

    if (splitBypassEval && splitBypassEval.score > finalScore) {
      finalScore = splitBypassEval.score;
      finalCategories = splitBypassEval.categories;
      finalHits = splitBypassEval.hits;
      finalSeverity = splitBypassEval.severity;
      splitMerged = true;
    }

    if (finalScore > 0 && escalationBoost > 0) {
      finalScore = Number(Math.min(1.0, finalScore + escalationBoost).toFixed(2));
      if (finalScore >= 0.95) finalSeverity = 'critical';
      else if (finalScore >= 0.85) finalSeverity = 'high';
      else if (finalScore >= 0.65 && finalSeverity === 'low') finalSeverity = 'medium';
    }

    prevList.push({ text: String(text || ''), score: finalScore, at: now });
    if (prevList.length > 5) prevList.shift();
    this._userContextHistory.set(key, prevList);

    const isProfane = finalScore >= this.threshold;
    let action = 'allow';
    if (isProfane) action = 'block';
    else if (finalScore >= this.reviewThreshold) action = 'review';

    return {
      isProfane,
      action,
      score: finalScore,
      severity: finalSeverity,
      categories: finalCategories,
      hits: finalHits,
      context: {
        ...current.context,
        recentViolations,
        splitMerged
      }
    };
  }

  clearUserContext(userId) {
    if (userId) {
      this._userContextHistory.delete(String(userId));
    } else {
      this._userContextHistory.clear();
    }
  }

  async check(text) {
    return this.checkSync(text);
  }

  cleanSync(text, options = {}) {
    const evalResult = this._evaluate(text);
    const isProfane = evalResult.score >= this.threshold;
    const source = String(text || '');
    let cleaned = isProfane ? sanitizeText(text, evalResult.spans, options) : source;
    if (isProfane && cleaned === source) {
      const whole = [{ start: 0, end: source.length, category: evalResult.categories[0] }];
      cleaned = sanitizeText(source, whole, options);
    }

    return {
      original: String(text || ''),
      cleaned,
      isProfane,
      score: evalResult.score,
      severity: evalResult.severity,
      categories: evalResult.categories,
      hits: evalResult.hits
    };
  }

  async clean(text, options = {}) {
    return this.cleanSync(text, options);
  }

  mask(text, maskChar = '*') {
    return this.cleanSync(text, { mode: 'mask', maskChar }).cleaned;
  }

  remove(text) {
    return this.cleanSync(text, { mode: 'remove' }).cleaned;
  }

  replace(text, placeholder) {
    return this.cleanSync(text, { mode: 'replace', placeholder }).cleaned;
  }
}

module.exports = bareunMal;
module.exports.default = bareunMal;