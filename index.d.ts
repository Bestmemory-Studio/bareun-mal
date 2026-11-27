export type FilterCategory = 'profanity' | 'slang' | 'sexual' | 'hate' | 'english';

export interface FilterHit {
  category: FilterCategory;
  root: string;
  matchedBy: 'exact' | 'jamo' | 'chosung' | 'qwerty' | 'qwerty-chosung' | 'word' | 'embedded' | 'context' | 'emoji';
  score: number;
}

export interface FilterResult {
  isProfane: boolean;
  action: 'allow' | 'review' | 'block';
  score: number;
  categories: FilterCategory[];
  hits: FilterHit[];
  source: string;
}

export interface FilterOptions {
  enableCategories?: FilterCategory[];
  blockThreshold?: number;
  reviewThreshold?: number;
  skipBuiltDictionary?: boolean;
  customDictionary?: Partial<Record<FilterCategory, string[]>>;
  customExceptions?: string[];
  aiClassifier?: (text: string, ruleResult: Omit<FilterResult, 'source'>) => Promise<{
    isProfane: boolean;
    score?: number;
    category?: FilterCategory;
  }>;
}

export class bareun-mal {
  constructor(options?: FilterOptions);
  addWords(category: FilterCategory, words: string[]): void;
  addExceptions(words: string[]): void;
  loadDictionary(data: {
    dictionary?: Partial<Record<FilterCategory, string[]>>;
    exceptions?: string[];
  }): void;
  check(text: string): Promise<FilterResult>;
  checkSync(text: string): FilterResult;
}

export default bareun-mal;