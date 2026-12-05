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

export interface FilterHit {
  category: FilterCategory;
  root: string;
  matchedBy: 'exact' | 'jamo' | 'phonetic' | 'chosung' | 'qwerty' | 'word' | 'phrase' | 'embedded' | 'context' | 'emoji' | 'bypass' | 'spaced' | 'reversed' | 'pattern';
  score: number;
}

export interface FilterResult {
  isProfane: boolean;
  action: 'allow' | 'review' | 'block';
  score: number;
  categories: FilterCategory[];
  hits: FilterHit[];
}

export interface FilterOptions {
  enabledCategories?: FilterCategory[];
  categories?: FilterCategory[];
  threshold?: number;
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
}

export default bareunMal;