import { buildIndex, evaluateText } from './engine';
import type { CompiledIndex, Evaluation } from './engine';
import dictEn from './generated/dict-en.json';
import dictIntl from './generated/dict-intl.json';
import dictKo from './generated/dict-ko.json';
import { ALL_CATEGORIES } from './lexicon';
import { sanitizeText } from './sanitize';
import type {
  CleanOptions, CleanResult, FilterAction, FilterCategory, FilterDictionary, FilterMatch, FilterOptions, FilterPreset, FilterResult, FilterSpan, UserContextEntry
} from './types';

export * from './types';

const KO_ONLY: readonly FilterCategory[] = ['profanity', 'slang', 'sexual', 'hate'];
const PRESETS: Readonly<Record<FilterPreset, readonly FilterCategory[]>> = {
  full: ALL_CATEGORIES,
  'ko-en': [...KO_ONLY, 'english'],
  'ko-only': KO_ONLY
};

const BASE_WORDS: Partial<Record<FilterCategory, readonly string[]>> = {
  profanity: dictKo.profanity, slang: dictKo.slang, sexual: dictKo.sexual, hate: dictKo.hate, ...dictEn, ...dictIntl
};

/** 기본 설정이면 인덱스 공유 */
const SHARED_INDEX = new Map<string, CompiledIndex>();
const MAX_HISTORY = 5;

const normalizeWord = (w: unknown): string => String(w ?? '').trim().toLowerCase();
const num = (v: unknown, fallback: number): number => (typeof v === 'number' ? v : fallback);

export class bareunMal {
  threshold: number;
  reviewThreshold: number;
  contextWindowMs: number;
  enableEscalation: boolean;
  strict: boolean;
  categoryThresholds: Partial<Record<FilterCategory, number>>;
  enabledCategories: Set<FilterCategory>;

  private options: FilterOptions;
  private index: CompiledIndex;
  private words: Partial<Record<string, string[]>> | null = null;
  private exceptions = new Set<string>();
  private custom = new Set<string>();
  private removed = new Set<string>();
  private readonly history = new Map<string, UserContextEntry[]>();

  constructor(options: FilterOptions = {}) {
    this.options = { ...options };
    this.threshold = num(options.threshold, 0.7);
    this.reviewThreshold = num(options.reviewThreshold, 0.45);
    this.contextWindowMs = num(options.contextWindowMs, 30000);
    this.enableEscalation = options.enableEscalation !== false;
    this.strict = options.strict === true;
    this.categoryThresholds = { ...options.categoryThresholds };
    this.enabledCategories = bareunMal.resolveCategories(options);

    const isDefault = !options.dictionary && !options.exceptions?.length && !(options.customWords && Object.keys(options.customWords).length);
    const key = [...this.enabledCategories].sort().join(',');
    const shared = isDefault ? SHARED_INDEX.get(key) : undefined;
    if (shared) {
      this.index = shared;
      return;
    }
    this.loadDictionary();
    this.index = this.compile();
    if (isDefault) SHARED_INDEX.set(key, this.index);
  }

  private static resolveCategories(options: FilterOptions): Set<FilterCategory> {
    const preset = options.preset && Object.prototype.hasOwnProperty.call(PRESETS, options.preset) ? PRESETS[options.preset] : ALL_CATEGORIES;
    return new Set(options.enabledCategories ?? options.categories ?? preset);
  }

  private loadDictionary(): void {
    const { dictionary, customWords, exceptions } = this.options;
    const words: Partial<Record<string, string[]>> = {};
    this.custom = new Set();
    this.removed = new Set();
    for (const cat of this.enabledCategories) {
      const own = dictionary?.[cat];
      // dictionary를 넘기면 빠진 외국어는 비우고 한국어만 기본 사전 사용 (1.x 동작)
      words[cat] = Array.isArray(own) ? [...own] : dictionary && !KO_ONLY.includes(cat) ? [] : [...(BASE_WORDS[cat] ?? [])];
      if (Array.isArray(own)) for (const w of own) this.custom.add(normalizeWord(w));
    }
    this.exceptions = new Set(dictionary?.exceptions ?? dictKo.exceptions);
    this.words = words;
    for (const [cat, list] of Object.entries(customWords ?? {})) this.pushWords(cat, list ?? []);
    for (const e of exceptions ?? []) this.exceptions.add(e);
  }

  private pushWords(category: string, list: readonly string[]): void {
    const words = this.editableWords();
    const target = (words[category] ??= []);
    for (const w of list) {
      target.push(w);
      this.custom.add(normalizeWord(w));
      this.removed.delete(normalizeWord(w));
    }
  }

  private editableWords(): Partial<Record<string, string[]>> {
    if (!this.words) this.loadDictionary();
    return this.words ?? {};
  }

  private compile(): CompiledIndex {
    const dictionary: FilterDictionary | undefined = this.options.dictionary;
    const words: Partial<Record<FilterCategory, readonly string[]>> = {};
    const variants: Partial<Record<FilterCategory, Readonly<Record<string, string>>>> = {};
    const current = this.editableWords();
    for (const cat of ALL_CATEGORIES) {
      const list = current[cat];
      if (!list || !this.enabledCategories.has(cat)) continue;
      words[cat] = list;
      if ((cat === 'profanity' || cat === 'slang' || cat === 'sexual' || cat === 'hate') && !Array.isArray(dictionary?.[cat])) variants[cat] = dictKo.variants[cat];
    }
    return buildIndex({ words, variants, exceptions: this.exceptions, custom: this.custom, removed: this.removed });
  }

  reload(options: FilterOptions | null = null): this {
    if (options && typeof options === 'object') {
      this.options = { ...this.options, ...options };
      this.threshold = num(options.threshold, this.threshold);
      this.reviewThreshold = num(options.reviewThreshold, this.reviewThreshold);
      this.contextWindowMs = num(options.contextWindowMs, this.contextWindowMs);
      if (typeof options.enableEscalation === 'boolean') this.enableEscalation = options.enableEscalation;
      if (typeof options.strict === 'boolean') this.strict = options.strict;
      if (options.categoryThresholds) this.categoryThresholds = { ...options.categoryThresholds };
      if (options.enabledCategories || options.categories || options.preset) this.enabledCategories = bareunMal.resolveCategories(this.options);
    }
    this.loadDictionary();
    this.index = this.compile();
    return this;
  }

  addWords(category: FilterCategory, words: string[] = []): void {
    this.editableWords();
    this.pushWords(category, words);
    this.index = this.compile();
  }

  removeWords(category: FilterCategory, words: string[] = []): void {
    const list = this.editableWords()[category];
    if (!list) return;
    const targets = new Set(words.map(normalizeWord));
    this.editableWords()[category] = list.filter((w) => !targets.has(normalizeWord(w)));
    for (const w of targets) {
      this.removed.add(w);
      this.custom.delete(w);
    }
    this.index = this.compile();
  }

  addExceptions(words: string[] = []): void {
    this.editableWords();
    for (const w of words) this.exceptions.add(w);
    this.index = this.compile();
  }

  removeExceptions(words: string[] = []): void {
    this.editableWords();
    for (const w of words) this.exceptions.delete(w);
    this.index = this.compile();
  }

  private evaluate(text: unknown): Evaluation {
    return evaluateText(text, this.index, { enabled: this.enabledCategories, strict: this.strict });
  }

  private effectiveThreshold(categories: readonly FilterCategory[]): number {
    const own = categories.map((c) => this.categoryThresholds[c]).filter((v): v is number => typeof v === 'number');
    return own.length > 0 ? Math.min(...own) : this.threshold;
  }

  private decide(score: number, categories: readonly FilterCategory[]): { isProfane: boolean; action: FilterAction } {
    const isProfane = score > 0 && score >= this.effectiveThreshold(categories);
    return { isProfane, action: isProfane ? 'block' : score >= this.reviewThreshold ? 'review' : 'allow' };
  }

  /** 점수가 낮은 단어는 가리지 않는다 */
  private spansToHide(matches: readonly FilterMatch[]): FilterSpan[] {
    const sure = matches.filter((m) => m.score >= this.effectiveThreshold([m.category]));
    return sure.length > 0 ? sure : [...matches];
  }

  checkSync(text: string): FilterResult {
    const result = this.evaluate(text);
    const verdict = this.decide(result.score, result.categories);
    const raw = String(text ?? '');
    return {
      ...verdict,
      score: result.score,
      severity: result.severity,
      categories: result.categories,
      hits: result.hits,
      spans: result.spans,
      matches: result.matches,
      masked: verdict.isProfane ? sanitizeText(raw, this.spansToHide(result.matches)) : raw,
      context: result.context
    };
  }

  async check(text: string): Promise<FilterResult> {
    return this.checkSync(text);
  }

  checkWithContext(userId: string | number, text: string, now: number = Date.now()): FilterResult {
    const current = this.checkSync(text);
    const key = String(userId || 'anonymous');
    const recent = (this.history.get(key) ?? []).filter((item) => now - item.at <= this.contextWindowMs);

    const cleanTail: string[] = [];
    for (let i = recent.length - 1; i >= 0; i--) {
      const item = recent[i] as UserContextEntry;
      if (item.score >= this.reviewThreshold) break;
      cleanTail.unshift(item.text);
    }
    const split = cleanTail.length > 0 ? this.evaluate([...cleanTail, String(text ?? '')].join(' ')) : null;
    const recentViolations = recent.filter((p) => p.score >= this.reviewThreshold).length;

    let { score, categories, hits, severity, spans, matches, masked } = current;
    let splitMerged = false;
    if (split && split.score > score) {
      ({ score, categories, severity } = split);
      hits = split.hits.map((h) => ({ ...h, matchedBy: 'split_context' as const }));
      spans = [];
      matches = [];
      splitMerged = true;
    }
    if (score > 0 && this.enableEscalation && recentViolations > 0) {
      score = Number(Math.min(1, score + Math.min(0.12, recentViolations * 0.04)).toFixed(2));
    }

    recent.push({ text: String(text ?? ''), score, at: now });
    if (recent.length > MAX_HISTORY) recent.shift();
    this.history.set(key, recent);

    const verdict = this.decide(score, categories);
    if (verdict.isProfane && !current.isProfane) masked = sanitizeText(String(text ?? ''), matches);
    return { ...verdict, score, severity, categories, hits, spans, matches, masked, context: { ...current.context, recentViolations, splitMerged } };
  }

  getUserContext(userId: string | number, now: number = Date.now()): UserContextEntry[] {
    return (this.history.get(String(userId || 'anonymous')) ?? []).filter((item) => now - item.at <= this.contextWindowMs).map((item) => ({ ...item }));
  }

  clearUserContext(userId?: string | number): void {
    if (userId) this.history.delete(String(userId));
    else this.history.clear();
  }

  cleanSync(text: string, options: CleanOptions = {}): CleanResult {
    const original = String(text ?? '');
    const result = this.evaluate(text);
    const { isProfane } = this.decide(result.score, result.categories);
    return {
      original,
      cleaned: isProfane ? sanitizeText(original, this.spansToHide(result.matches), options) : original,
      isProfane,
      score: result.score,
      severity: result.severity,
      categories: result.categories,
      hits: result.hits,
      matches: result.matches
    };
  }

  async clean(text: string, options: CleanOptions = {}): Promise<CleanResult> {
    return this.cleanSync(text, options);
  }

  mask(text: string, maskChar = '*'): string {
    return this.cleanSync(text, { mode: 'mask', maskChar }).cleaned;
  }

  remove(text: string): string {
    return this.cleanSync(text, { mode: 'remove' }).cleaned;
  }

  replace(text: string, placeholder?: string): string {
    return this.cleanSync(text, placeholder === undefined ? { mode: 'replace' } : { mode: 'replace', placeholder }).cleaned;
  }
}

export default bareunMal;
