export type FilterCategory =
  | 'profanity'
  | 'slang'
  | 'sexual'
  | 'hate'
  | 'english'
  | 'japanese'
  | 'chinese'
  | 'russian'
  | 'spanish'
  | 'french'
  | 'german'
  | 'portuguese';

export type FilterPreset = 'full' | 'ko-en' | 'ko-only';

export type SanitizeMode = 'mask' | 'remove' | 'replace';

export type FilterSeverity = 'none' | 'low' | 'medium' | 'high' | 'critical';

export interface FilterHit {
  category: FilterCategory;
  root: string;
  matchedBy: 'exact' | 'jamo' | 'phonetic' | 'chosung' | 'qwerty' | 'word' | 'phrase' | 'embedded' | 'context' | 'emoji' | 'bypass' | 'spaced' | 'reversed' | 'pattern';
  score: number;
}

export interface FilterContextInfo {
  directed: boolean;
  amplified: boolean;
  quotedOrMeta: boolean;
  recentViolations?: number;
  splitMerged?: boolean;
}

export interface FilterResult {
  isProfane: boolean;
  action: 'allow' | 'review' | 'block';
  score: number;
  severity: FilterSeverity;
  categories: FilterCategory[];
  hits: FilterHit[];
  context: FilterContextInfo;
}

export interface CleanOptions {
  mode?: SanitizeMode;
  maskChar?: string;
  placeholder?: string;
  categoryPlaceholders?: Partial<Record<FilterCategory, string>>;
  replacer?: (match: { text: string; category: FilterCategory; root: string }) => string;
}

export interface CleanResult {
  original: string;
  cleaned: string;
  isProfane: boolean;
  score: number;
  severity: FilterSeverity;
  categories: FilterCategory[];
  hits: FilterHit[];
}

export interface FilterOptions {
  preset?: FilterPreset;
  enabledCategories?: FilterCategory[];
  categories?: FilterCategory[];
  threshold?: number;
  reviewThreshold?: number;
  contextWindowMs?: number;
  dictionaryPath?: string;
  customWords?: Partial<Record<FilterCategory, string[]>>;
  exceptions?: string[];
}

export class bareunMal {
  constructor(options?: FilterOptions);
  addWords(category: FilterCategory, words: string[]): void;
  addExceptions(words: string[]): void;
  check(text: string): Promise<FilterResult>;
  checkSync(text: string): FilterResult;
  checkWithContext(userId: string | number, text: string, now?: number): FilterResult;
  clearUserContext(userId?: string | number): void;
  clean(text: string, options?: CleanOptions): Promise<CleanResult>;
  cleanSync(text: string, options?: CleanOptions): CleanResult;
  mask(text: string, maskChar?: string): string;
  remove(text: string): string;
  replace(text: string, placeholder?: string): string;
}

export default bareunMal;