export type FilterCategory =
  | 'profanity' | 'slang' | 'sexual' | 'hate' | 'english'
  | 'japanese' | 'chinese' | 'russian' | 'spanish' | 'french' | 'german' | 'portuguese';

export type FilterPreset = 'full' | 'ko-en' | 'ko-only';
export type FilterAction = 'allow' | 'review' | 'block';
export type SanitizeMode = 'mask' | 'remove' | 'replace';
export type FilterSeverity = 'none' | 'low' | 'medium' | 'high' | 'critical';

export type FilterMatchMethod =
  | 'exact' | 'jamo' | 'phonetic' | 'chosung' | 'qwerty' | 'word' | 'phrase' | 'embedded'
  | 'context' | 'emoji' | 'bypass' | 'spaced' | 'reversed' | 'pattern' | 'filler_bypass' | 'split_context';

/** 원문(UTF-16) 기준 [start, end) 구간 */
export interface FilterSpan {
  start: number;
  end: number;
  category: FilterCategory;
  root: string;
}

export interface FilterHit {
  category: FilterCategory;
  root: string;
  matchedBy: FilterMatchMethod;
  matchedText: string;
  score: number;
}

/** 위치 순, 겹치지 않음 */
export interface FilterMatch extends FilterSpan {
  /** 원문에 적힌 그대로 */
  word: string;
  matchedBy: FilterMatchMethod;
  score: number;
}

export interface FilterContextInfo {
  directed: boolean;
  amplified: boolean;
  quotedOrMeta: boolean;
  recentViolations?: number;
  splitMerged?: boolean;
}

export interface UserContextEntry {
  text: string;
  score: number;
  at: number;
}

export interface FilterResult {
  isProfane: boolean;
  action: FilterAction;
  score: number;
  severity: FilterSeverity;
  categories: FilterCategory[];
  hits: FilterHit[];
  spans: FilterSpan[];
  /** 감지된 표현과 원문 위치 */
  matches: FilterMatch[];
  /** `*`로 가린 텍스트. 차단 대상이 아니면 원문 */
  masked: string;
  context: FilterContextInfo;
}

export interface ReplacerMatch {
  text: string;
  category: FilterCategory;
  root: string;
}

export interface CleanOptions {
  mode?: SanitizeMode;
  maskChar?: string;
  placeholder?: string;
  categoryPlaceholders?: Partial<Record<FilterCategory, string>>;
  replacer?: (match: ReplacerMatch) => string;
}

export interface CleanResult {
  original: string;
  cleaned: string;
  isProfane: boolean;
  score: number;
  severity: FilterSeverity;
  categories: FilterCategory[];
  hits: FilterHit[];
  matches: FilterMatch[];
}

export type FilterDictionary = Partial<Record<FilterCategory, string[]>> & { exceptions?: string[] };

export interface FilterOptions {
  preset?: FilterPreset;
  enabledCategories?: FilterCategory[];
  /** enabledCategories의 별칭 */
  categories?: FilterCategory[];
  /** 이 점수 이상이면 차단(기본 0.7) */
  threshold?: number;
  /** 이 점수 이상이면 검토 대상(기본 0.45) */
  reviewThreshold?: number;
  contextWindowMs?: number;
  enableEscalation?: boolean;
  categoryThresholds?: Partial<Record<FilterCategory, number>>;
  /** 기본 사전 대신 사용 */
  dictionary?: FilterDictionary;
  /** @deprecated 동작하지 않음. 타입 호환용 */
  dictionaryPath?: string;
  customWords?: Partial<Record<FilterCategory, string[]>>;
  exceptions?: string[];
  /** 쓰레기, 지루, 콘돔처럼 평범한 글에도 나오는 단어까지 차단 (기본 false) */
  strict?: boolean;
}
