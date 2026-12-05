const fs = require('fs');
const path = require('path');
const { buildIndex, evaluateText, sanitizeText } = require('./engine');

const DEFAULT_CATEGORIES = [
  'profanity', 'slang', 'sexual', 'hate', 'english',
  'japanese', 'chinese', 'russian', 'spanish', 'french', 'german', 'portuguese'
];

const PRESET_CATEGORIES = {
  full: DEFAULT_CATEGORIES,
  'ko-en': ['profanity', 'slang', 'sexual', 'hate', 'english'],
  'ko-only': ['profanity', 'slang', 'sexual', 'hate']
};

class bareunMal {
  constructor(options = {}) {
    this.threshold = typeof options.threshold === 'number' ? options.threshold : 0.7;
    const presetList = options.preset && PRESET_CATEGORIES[options.preset] ? PRESET_CATEGORIES[options.preset] : DEFAULT_CATEGORIES;
    const categoryOption = options.enabledCategories || options.categories || presetList;
    this.enabledCategories = new Set(categoryOption);

    const dictPath = options.dictionaryPath || path.join(__dirname, 'generated', 'expanded-dict.json');
    const loaded = this._loadDictionaryFile(dictPath);

    this.dictionary = {};
    for (const cat of DEFAULT_CATEGORIES) {
      this.dictionary[cat] = this.enabledCategories.has(cat)
        ? [...(loaded.dictionary[cat] || [])]
        : [];
    }

    this.exceptions = new Set(loaded.exceptions || []);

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

    this._rebuildIndex();
  }

  _loadDictionaryFile(dictPath) {
    if (!fs.existsSync(dictPath)) {
      throw new Error(`Dictionary file not found at ${dictPath}. Run "npm run build:dict" first.`);
    }
    const raw = fs.readFileSync(dictPath, 'utf8');
    return JSON.parse(raw);
  }

  _rebuildIndex() {
    this.index = buildIndex(this.dictionary, this.exceptions);
  }

  addWords(category, words = []) {
    if (!this.dictionary[category]) {
      this.dictionary[category] = [];
    }
    this.dictionary[category].push(...words);
    this._rebuildIndex();
  }

  addExceptions(words = []) {
    for (const w of words) {
      this.exceptions.add(w);
    }
    this._rebuildIndex();
  }

  checkSync(text) {
    const evalResult = evaluateText(text, this.index, this.enabledCategories);
    const isProfane = evalResult.score >= this.threshold;
    let action = 'allow';
    if (evalResult.score >= this.threshold) {
      action = 'block';
    } else if (evalResult.score >= 0.45) {
      action = 'review';
    }

    return {
      isProfane,
      action,
      score: evalResult.score,
      categories: evalResult.categories,
      hits: evalResult.hits
    };
  }

  async check(text) {
    return this.checkSync(text);
  }

  cleanSync(text, options = {}) {
    const evalResult = evaluateText(text, this.index, this.enabledCategories);
    const isProfane = evalResult.score >= this.threshold;
    const cleaned = isProfane ? sanitizeText(text, evalResult.spans, options) : String(text || '');

    return {
      original: String(text || ''),
      cleaned,
      isProfane,
      score: evalResult.score,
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