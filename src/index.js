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
// 한글 사이에 끼워 넣은 자모·영문(필러). 필러 양옆의 공백(최대 2칸)도 함께 걷어낸다. (시ㅇ발, 시 ㅡ 발)
const FILLER_SPAN_RE = /(?<=[가-힣])[ \t]{0,2}(?:[ㄱ-ㅎㅏ-ㅣ|]+|[a-z]+)[ \t]{0,2}(?=[가-힣])/gi;
// 욕설 두 글자 사이에 한글 한 글자를 끼운 단독 낱말(시가발, 병아신). 오탐을 막기 위해 아래 목록의 욕설에만 적용한다.
const SYLLABLE_FILLER_RE = /(?<![가-힣])([시씨병븅지등존졸염])([가나다라마바사아자차카타파하이오으를은의])([발벌팔빨신랄나라병])(?![가-힣])/g;
const SYLLABLE_FILLER_CORES = new Set(['시발', '씨발', '시벌', '씨벌', '시팔', '씨팔', '시빨', '씨빨', '병신', '븅신', '지랄', '등신', '존나', '졸라', '염병']);

class bareunMal {
  constructor(options = {}) {
    this._options = { ...options };
    this.threshold = typeof options.threshold === 'number' ? options.threshold : 0.7;
    this.reviewThreshold = typeof options.reviewThreshold === 'number' ? options.reviewThreshold : 0.45;
    this.contextWindowMs = typeof options.contextWindowMs === 'number' ? options.contextWindowMs : 30000;
    this.enableEscalation = options.enableEscalation !== false;
    this.categoryThresholds = options.categoryThresholds && typeof options.categoryThresholds === 'object'
      ? { ...options.categoryThresholds }
      : {};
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
      this._initDictionaries(this._options);
    }
  }

  _rebuildIndex() {
    this.index = buildIndex(this.dictionary, this.exceptions);
  }

  reload(options = null) {
    if (options && typeof options === 'object') {
      this._options = { ...this._options, ...options };
      if (typeof options.threshold === 'number') this.threshold = options.threshold;
      if (typeof options.reviewThreshold === 'number') this.reviewThreshold = options.reviewThreshold;
      if (typeof options.contextWindowMs === 'number') this.contextWindowMs = options.contextWindowMs;
      if (typeof options.enableEscalation === 'boolean') this.enableEscalation = options.enableEscalation;
      if (options.categoryThresholds && typeof options.categoryThresholds === 'object') {
        this.categoryThresholds = { ...options.categoryThresholds };
      }
      if (options.enabledCategories || options.categories || options.preset) {
        const presetList = this._options.preset && PRESET_CATEGORIES[this._options.preset]
          ? PRESET_CATEGORIES[this._options.preset]
          : DEFAULT_CATEGORIES;
        const categoryOption = this._options.enabledCategories || this._options.categories || presetList;
        this.enabledCategories = new Set(categoryOption);
      }
    }
    this._initDictionaries(this._options);
    this._rebuildIndex();
    return this;
  }

  addWords(category, words = []) {
    this._ensureMutableDictionary();
    if (!this.dictionary[category]) {
      this.dictionary[category] = [];
    }
    this.dictionary[category].push(...words);
    this._rebuildIndex();
  }

  removeWords(category, words = []) {
    this._ensureMutableDictionary();
    if (!Array.isArray(this.dictionary[category])) return;
    const removeSet = new Set(words.map((w) => String(w || '').trim().toLowerCase()));
    this.dictionary[category] = this.dictionary[category].filter(
      (w) => !removeSet.has(String(w || '').trim().toLowerCase())
    );
    this._rebuildIndex();
  }

  addExceptions(words = []) {
    this._ensureMutableDictionary();
    for (const w of words) {
      this.exceptions.add(w);
    }
    this._rebuildIndex();
  }

  removeExceptions(words = []) {
    this._ensureMutableDictionary();
    for (const w of words) {
      this.exceptions.delete(w);
    }
    this._rebuildIndex();
  }

  _getEffectiveThreshold(categories = []) {
    if (!categories || categories.length === 0) return this.threshold;
    let minThreshold = this.threshold;
    let matchedCustom = false;
    for (const cat of categories) {
      if (typeof this.categoryThresholds[cat] === 'number') {
        if (!matchedCustom || this.categoryThresholds[cat] < minThreshold) {
          minThreshold = this.categoryThresholds[cat];
          matchedCustom = true;
        }
      }
    }
    return minThreshold;
  }

  _evaluate(text) {
    const first = evaluateText(text, this.index, this.enabledCategories);
    const firstThreshold = this._getEffectiveThreshold(first.categories);
    if (first.score >= firstThreshold) return first;

    const source = String(text || '');
    const indexMap = [];
    let stripped = '';
    const removed = new Uint8Array(source.length);
    let m;
    FILLER_SPAN_RE.lastIndex = 0;
    while ((m = FILLER_SPAN_RE.exec(source)) !== null) {
      removed.fill(1, m.index, m.index + m[0].length);
    }
    SYLLABLE_FILLER_RE.lastIndex = 0;
    while ((m = SYLLABLE_FILLER_RE.exec(source)) !== null) {
      if (SYLLABLE_FILLER_CORES.has(m[1] + m[3])) removed[m.index + 1] = 1;
    }
    for (let i = 0; i < source.length; i++) {
      if (removed[i]) continue;
      indexMap.push(i);
      stripped += source[i];
    }

    if (stripped === source) return first;

    const second = evaluateText(stripped, this.index, this.enabledCategories);
    const secondThreshold = this._getEffectiveThreshold(second.categories);
    if (second.score < secondThreshold) return first;

    const mappedSpans = (second.spans || [])
      .filter((sp) => sp.start < indexMap.length && sp.end > 0)
      .map((sp) => ({
        start: indexMap[sp.start],
        end: indexMap[Math.min(sp.end - 1, indexMap.length - 1)] + 1,
        category: sp.category,
        root: sp.root
      }));

    const mappedHits = (second.hits || []).map((h) => ({
      ...h,
      matchedBy: 'filler_bypass'
    }));

    return {
      ...second,
      hits: mappedHits,
      spans: mappedSpans
    };
  }

  checkSync(text) {
    const evalResult = this._evaluate(text);
    const effectiveThreshold = this._getEffectiveThreshold(evalResult.categories);
    const isProfane = evalResult.score >= effectiveThreshold;
    let action = 'allow';
    if (isProfane) {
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
      spans: evalResult.spans,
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
    const escalationBoost = this.enableEscalation && recentViolations > 0
      ? Math.min(0.12, recentViolations * 0.04)
      : 0;

    let finalScore = current.score;
    let finalCategories = current.categories;
    let finalHits = current.hits;
    let finalSeverity = current.severity;
    let finalSpans = current.spans;
    let splitMerged = false;

    if (splitBypassEval && splitBypassEval.score > finalScore) {
      finalScore = splitBypassEval.score;
      finalCategories = splitBypassEval.categories;
      finalHits = splitBypassEval.hits.map((h) => ({ ...h, matchedBy: 'split_context' }));
      finalSeverity = splitBypassEval.severity;
      finalSpans = [];
      splitMerged = true;
    }

    if (finalScore > 0 && escalationBoost > 0) {
      finalScore = Number(Math.min(1.0, finalScore + escalationBoost).toFixed(2));
    }

    prevList.push({ text: String(text || ''), score: finalScore, at: now });
    if (prevList.length > 5) prevList.shift();
    this._userContextHistory.set(key, prevList);

    const effectiveThreshold = this._getEffectiveThreshold(finalCategories);
    const isProfane = finalScore >= effectiveThreshold;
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
      spans: finalSpans,
      context: {
        ...current.context,
        recentViolations,
        splitMerged
      }
    };
  }

  getUserContext(userId, now = Date.now()) {
    const key = String(userId || 'anonymous');
    const active = (this._userContextHistory.get(key) || []).filter(
      (item) => now - item.at <= this.contextWindowMs
    );
    return active.map((item) => ({ ...item }));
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
    const effectiveThreshold = this._getEffectiveThreshold(evalResult.categories);
    const isProfane = evalResult.score >= effectiveThreshold;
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