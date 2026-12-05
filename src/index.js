const fs = require('fs');
const path = require('path');
const { buildIndex, evaluateText } = require('./engine');

const DEFAULT_CATEGORIES = [
  'profanity', 'slang', 'sexual', 'hate', 'english',
  'japanese', 'chinese', 'russian', 'spanish', 'french', 'german', 'portuguese'
];

class bareunMal {
  constructor(options = {}) {
    this.threshold = typeof options.threshold === 'number' ? options.threshold : 0.7;
    const categoryOption = options.enabledCategories || options.categories || DEFAULT_CATEGORIES;
    this.enabledCategories = new Set(categoryOption);

    const dictPath = options.dictionaryPath || path.join(__dirname, 'generated', 'expanded-dict.json');
    const loaded = this._loadDictionaryFile(dictPath);

    this.dictionary = {
      profanity: [...(loaded.dictionary.profanity || [])],
      slang: [...(loaded.dictionary.slang || [])],
      sexual: [...(loaded.dictionary.sexual || [])],
      hate: [...(loaded.dictionary.hate || [])],
      english: [...(loaded.dictionary.english || [])],
      japanese: [...(loaded.dictionary.japanese || [])],
      chinese: [...(loaded.dictionary.chinese || [])],
      russian: [...(loaded.dictionary.russian || [])],
      spanish: [...(loaded.dictionary.spanish || [])],
      french: [...(loaded.dictionary.french || [])],
      german: [...(loaded.dictionary.german || [])],
      portuguese: [...(loaded.dictionary.portuguese || [])]
    };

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
}

module.exports = bareunMal;