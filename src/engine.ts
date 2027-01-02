import { AhoCorasick } from './aho-corasick';
import {
  ALL_CATEGORIES, AMBIGUOUS_WORDS, BUILTIN_ENGLISH, CATEGORY_WEIGHTS, CORE_FAMILIES, EXTRA_EXCEPTIONS, GUARDS, DISTINCT_WORDS, IGNORED_WORDS, INSULTING_SUFFIX_RE, INSULT_TAIL_RE,
  INTERJECTION_RE, LEFT_BOUNDED, NEEDS_PREFIX, NO_SPACE_JOIN, PREFIX_RE, PRIORITY, QWERTY_DIRECT, REVERSED_WORDS, ROMANIZED, SAFE_CHOSUNG, SAFE_ENGLISH,
  SOLO_SHORTHAND, STRICT_SOLO, STRICT_ONLY_WORDS, SPACED_SUFFIX_RE, STRONG_CHOSUNG, STRONG_ENGLISH, SUFFIX_RE, VARIANT_SUFFIX_RE, VERB_STEMS, VERB_TAIL_RE
} from './lexicon';
import type { GuardContext } from './lexicon';
import {
  blankUrls, buildFillerView, buildJoinedLatinView, buildKoreanView, buildLatinRepeatView, buildLeetText, buildSqueezedView, buildStretchView,
  foldAndBlank, foldJamoInLatin, forEachQwertyToken, lowerSameLength, normalizeUnicode
} from './normalizer';
import { AMPLIFIER_RE, DIRECTED_ATTACK_RE, EMOJI_RULES, PATTERN_RULES, QUOTED_OR_META_RE, findProfaneAttachments } from './rules';
import type { PatternRule } from './rules';
import { Tracked } from './tracked';
import type { FilterCategory, FilterContextInfo, FilterHit, FilterMatch, FilterMatchMethod, FilterSeverity, FilterSpan } from './types';

const KOREAN: readonly FilterCategory[] = ['profanity', 'slang', 'sexual', 'hate'];
const CJK: ReadonlySet<string> = new Set(['japanese', 'chinese']);
const LATIN_INTL: ReadonlySet<string> = new Set(['russian', 'spanish', 'french', 'german', 'portuguese']);
const AMBIGUOUS_PENALTY = 0.55;

type KoreanKind =
  /** 토큰 중간이어도 잡음. 예외는 GUARDS */
  | 'core'
  /** 3글자 이상은 토큰 어디서나, 2글자 이하는 앞뒤 확인 */
  | 'word'
  /** 길이와 상관없이 앞뒤 확인 */
  | 'variant';

interface KoreanEntry {
  category: FilterCategory;
  root: string;
  form: string;
  kind: KoreanKind;
  custom: boolean;
}

interface WordEntry {
  category: FilterCategory;
  root: string;
  custom: boolean;
}

interface LatinEntry extends WordEntry {
  embedded: boolean;
}

interface ExceptionEntry {
  text: string;
  latin: boolean;
  /** 시발점은 예외지만 '시발 점'은 아님 */
  noSpace: boolean;
}

export interface CompiledIndex {
  korean: AhoCorasick<KoreanEntry>;
  chosung: Map<string, WordEntry>;
  latin: AhoCorasick<LatinEntry>;
  strongLatin: AhoCorasick<LatinEntry>;
  latinWords: Map<string, WordEntry>;
  intl: Map<string, WordEntry>;
  phrases: AhoCorasick<WordEntry>;
  cjk: AhoCorasick<WordEntry>;
  exceptions: AhoCorasick<ExceptionEntry>;
  exceptionSet: Set<string>;
  /** removeWords로 뺀 단어 */
  removed: Set<string>;
}

export interface IndexSource {
  words: Partial<Record<FilterCategory, readonly string[]>>;
  /** 카테고리 -> 어근 -> 공백으로 구분한 음운 변형 */
  variants: Partial<Record<FilterCategory, Readonly<Record<string, string>>>>;
  exceptions: Iterable<string>;
  custom: ReadonlySet<string>;
  removed: ReadonlySet<string>;
}

export interface Evaluation {
  score: number;
  severity: FilterSeverity;
  categories: FilterCategory[];
  hits: FilterHit[];
  spans: FilterSpan[];
  matches: FilterMatch[];
  context: FilterContextInfo;
}

const compactKorean = (w: string): string => w.replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
const compactException = (w: string): string => w.toLowerCase().replace(/[\s()[\]{}._-]+/g, '');

export function buildIndex(source: IndexSource): CompiledIndex {
  const exceptionSet = new Set<string>();
  for (const e of source.exceptions) {
    const w = String(e ?? '').trim().toLowerCase();
    if (w) exceptionSet.add(w);
  }
  const removed = new Set([...source.removed].map((w) => w.toLowerCase()));
  const blocked = (w: string): boolean => exceptionSet.has(w) || removed.has(w);

  const index: CompiledIndex = {
    korean: new AhoCorasick(), chosung: new Map(), latin: new AhoCorasick(), strongLatin: new AhoCorasick(), latinWords: new Map(),
    intl: new Map(), phrases: new AhoCorasick(), cjk: new AhoCorasick(), exceptions: new AhoCorasick(), exceptionSet, removed
  };

  const koreanForms = new Set<string>();
  const addKorean = (category: FilterCategory, root: string, form: string, kind: KoreanKind, custom = false): void => {
    if (koreanForms.has(form) || blocked(form) || removed.has(root)) return;
    koreanForms.add(form);
    index.korean.add(form, { category, root, form, kind, custom });
  };
  const latinForms = new Map<string, LatinEntry>();
  const strong = new Set(STRONG_ENGLISH);
  const addLatin = (root: string, custom: boolean): void => {
    const form = root.replace(/[^a-z0-9]/g, '');
    if (!form || blocked(root)) return;
    const entry: LatinEntry = { category: 'english', root, custom, embedded: strong.has(form) || (custom && form.length >= 4) };
    latinForms.set(form, entry);
    index.latinWords.set(form, entry);
  };

  const has = (c: FilterCategory): boolean => Array.isArray(source.words[c]);

  // customWords가 내장 단어보다 우선
  for (const category of KOREAN) {
    for (const raw of source.words[category] ?? []) {
      const word = String(raw ?? '').trim().toLowerCase();
      if (source.custom.has(word) && !/^[ㄱ-ㅎ]+$/.test(word)) addKorean(category, word, compactKorean(word), 'word', true);
    }
  }
  for (const family of CORE_FAMILIES) {
    // 시발을 빼면 씨발, 슈발도 뺀다
    if (removed.has(family.root)) for (const form of family.forms) removed.add(form);
    if (!has(family.category)) continue;
    for (const form of family.forms) addKorean(family.category, family.root, form, 'core');
  }
  for (const category of KOREAN) {
    for (const raw of source.words[category] ?? []) {
      const word = String(raw ?? '').trim().toLowerCase();
      const compact = compactKorean(word);
      const custom = source.custom.has(word);
      if (!compact || blocked(word)) continue;
      if (!custom && (IGNORED_WORDS.has(compact) || SAFE_CHOSUNG.has(compact))) continue;
      if (/^[ㄱ-ㅎ]+$/.test(compact)) {
        const key = compact.replace(/ㅄ/g, 'ㅂㅅ');
        if (!index.chosung.has(key) || custom) index.chosung.set(key, { category, root: word, custom });
      } else if (/^[a-z0-9]+$/.test(compact)) {
        if (!latinForms.has(compact)) addLatin(compact, custom);
      } else {
        addKorean(category, word, compact, 'word', custom);
      }
    }
    for (const [root, list] of Object.entries(source.variants[category] ?? {})) {
      if (blocked(root)) continue;
      for (const form of list.split(' ')) if (!IGNORED_WORDS.has(form)) addKorean(category, root, form, 'variant');
    }
  }

  if (has('english')) {
    for (const w of [...BUILTIN_ENGLISH, ...STRONG_ENGLISH]) addLatin(w, false);
    for (const raw of source.words.english ?? []) {
      const word = String(raw ?? '').trim().toLowerCase();
      const custom = source.custom.has(word);
      if (custom || !latinForms.has(word)) addLatin(word, custom);
    }
  }
  for (const [form, entry] of latinForms) {
    index.latin.add(form, entry);
    if (entry.embedded) index.strongLatin.add(form, entry);
  }

  for (const category of ALL_CATEGORIES) {
    for (const raw of source.words[category] ?? []) {
      const word = String(raw ?? '').trim().toLowerCase();
      if (!word || blocked(word)) continue;
      const entry: WordEntry = { category, root: word, custom: source.custom.has(word) };
      if (CJK.has(category)) {
        index.cjk.add(word.replace(/\s+/g, ''), entry);
      } else if (LATIN_INTL.has(category)) {
        if (/\s/.test(word)) index.phrases.add(word.replace(/\s+/g, ''), entry);
        else if (!index.intl.has(word)) index.intl.set(word, entry);
      }
    }
  }

  const seen = new Set<string>();
  for (const raw of [...exceptionSet, ...EXTRA_EXCEPTIONS]) {
    const text = compactException(raw);
    // 노무현을 가리면 '노무현 자살'을 못 잡는다
    if (text.length < 2 || seen.has(text) || (!source.custom.has(raw) && /^(?:개시발|노무현|cu|병신년)$/.test(text))) continue;
    seen.add(text);
    index.exceptions.add(text, { text, latin: /^[a-z]+$/.test(text), noSpace: /^(?:시발|병신|지랄|등신|시바|발기)/.test(text) });
  }

  index.korean.build();
  index.latin.build();
  index.strongLatin.build();
  index.phrases.build();
  index.cjk.build();
  index.exceptions.build();
  return index;
}

const EXCEPTION_SKIP_RE = /[\s()[\]{}._-]+/g;
const LATIN_CHAR_RE = /[a-z\u00c0-\u017f]/;

/** 예외 단어를 같은 길이의 공백으로 바꾼다 */
function maskExceptions(text: string, lower: string, index: CompiledIndex): string {
  const ranges: Array<[number, number]> = [];
  const collect = (view: Tracked, digitless: boolean): void => {
    index.exceptions.search(view.text, (ex, i, j) => {
      if (digitless && /\d/.test(ex.text)) return;
      const start = view.start(i);
      const end = view.end(j - 1);
      const inner = lower.slice(start, end);
      if (ex.noSpace && /\s/.test(inner)) return;
      if (/\s{3,}|\n/.test(inner)) return;
      const before = lower.slice(Math.max(0, start - 8), start);
      const after = lower.slice(end, end + 8);
      if (ex.latin && ex.text.length <= 4 && (LATIN_CHAR_RE.test(before.slice(-1)) || LATIN_CHAR_RE.test(after.charAt(0)))) return;
      if (ex.text.startsWith('새끼') && /개\s*$/.test(before)) return;
      if (ex.text === '시바견' && /^\s*(?:같|새)/.test(after)) return;
      if (ex.text === '시발점' && (/(?:야이|이|저|그|개|씹)\s*$/.test(before) && /^\s*(?:아|야)/.test(after) || /^\s*(?:년(?!도)|놈|새끼|새키|련|같은)/.test(after))) return;
      if (ex.text.endsWith('새끼') && /^\s*(?:같|놈|년|야|들아)/.test(after)) return;
      // 띄어 쓴 예외는 단어 첫머리에서만
      if (/\s/.test(inner) && /[가-힣]/.test(before.slice(-1))) return;
      ranges.push([start, end]);
    });
  };
  const compact = Tracked.of(lower).replace(EXCEPTION_SKIP_RE, '');
  collect(compact, false);
  if (/[가-힣a-z]\d+[가-힣a-z]/.test(compact.text)) collect(compact.replace(/(?<=[가-힣a-z])\d+(?=[가-힣a-z])/g, ''), true);
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a[0] - b[0]);
  let out = '';
  let cursor = 0;
  for (const [s, e] of ranges) {
    if (e <= cursor) continue;
    const from = Math.max(s, cursor);
    out += text.slice(cursor, from) + ' '.repeat(e - from);
    cursor = e;
  }
  return out + text.slice(cursor);
}

function isWordCode(c: number): boolean {
  return (c >= 0xac00 && c <= 0xd7a3) || (c >= 0x3131 && c <= 0x3163) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57);
}
const isLatinCode = (c: number): boolean => c >= 97 && c <= 122;

/** 지운 자리에 있던 글자 종류 */
function innerGap(view: Tracked, base: string, i: number, j: number): 'none' | 'symbol' | 'space' {
  let kind: 'none' | 'symbol' = 'none';
  for (let k = i + 1; k < j; k++) {
    if (!view.gapBefore(k)) continue;
    if (/\s/.test(base.slice(view.end(k - 1), view.start(k)))) return 'space';
    kind = 'symbol';
  }
  return kind;
}

const MAX_AFFIX = 24;

function readPrefix(view: Tracked, i: number): string {
  let k = i;
  while (k > 0 && i - k < MAX_AFFIX && !view.gapBefore(k) && isWordCode(view.text.charCodeAt(k - 1))) k--;
  return view.text.slice(k, i);
}

function readSuffix(view: Tracked, j: number): string {
  let k = j;
  while (k < view.text.length && k - j < MAX_AFFIX && !view.gapBefore(k) && isWordCode(view.text.charCodeAt(k))) k++;
  return view.text.slice(j, k);
}

function acceptKorean(entry: KoreanEntry, view: Tracked, base: string, i: number, j: number): boolean {
  const prefix = readPrefix(view, i);
  const suffix = readSuffix(view, j);
  const { form, kind, root } = entry;
  const gap = innerGap(view, base, i, j);

  // 수[뇌부 모]집처럼 단어 중간에서 시작하거나 끝나면 버린다
  if (gap !== 'none') {
    if (kind === 'variant' || (form.length === 1)) return false;
    if (prefix !== '' && !INTERJECTION_RE.test(prefix)) return false;
    if (gap === 'space') {
      if (!entry.custom && (NO_SPACE_JOIN.has(form) || NO_SPACE_JOIN.has(root) || form === '십팔' || NEEDS_PREFIX.has(form))) return false;
      if (!SPACED_SUFFIX_RE.test(suffix) && !(root === '지랄' && /^(?:하|맞|병)/.test(suffix)) && !(entry.custom && SUFFIX_RE.test(suffix))) return false;
    } else if (!SUFFIX_RE.test(suffix) && !INSULT_TAIL_RE.test(suffix)) {
      return false;
    }
  } else if (entry.custom) {
    if (form.length < 3 && !((prefix === '' || PREFIX_RE.test(prefix)) && SUFFIX_RE.test(suffix))) return false;
    return true;
  } else if (NEEDS_PREFIX.has(form)) {
    const aimed = /^(?:개|이|저|그|씹|미친|씨발|시발|병신|좆|요)$/.test(prefix) || (prefix === '' && (/^들(?!이다)/.test(suffix) || (/^(?:야|아)/.test(suffix) && /(?:^|\s)(?:이|저|그|개|야|미친)\s*$/.test(base.slice(Math.max(0, view.start(i) - 5), view.start(i))))));
    if (!aimed || !SUFFIX_RE.test(suffix)) return false;
  } else if (kind === 'variant') {
    if (!(prefix === '' || PREFIX_RE.test(prefix)) || !VARIANT_SUFFIX_RE.test(suffix)) return false;
  } else if (LEFT_BOUNDED.has(form)) {
    if (prefix !== '') return false;
  } else if (kind === 'word' && form.length < 3 && !DISTINCT_WORDS.has(form)) {
    const verb = VERB_STEMS.has(form) && prefix === '' && VERB_TAIL_RE.test(suffix);
    if (!verb && !(prefix === '' || PREFIX_RE.test(prefix)) || (!verb && !SUFFIX_RE.test(suffix))) {
      // 씹은 뒤에 오는 말이 너무 많아서 GUARDS에서 거른다
      if (!(prefix === '' && form === '씹')) return false;
    }
  }

  const guard = GUARDS[root] ?? GUARDS[form];
  if (!guard) return true;
  const start = view.start(i);
  const end = view.end(j - 1);
  const context: GuardContext = { prefix, suffix, form, gap, before: base.slice(Math.max(0, start - prefix.length - 16), Math.max(0, start - prefix.length)), after: base.slice(end + suffix.length, end + suffix.length + 16) };
  return !guard(context);
}

/** 4글자부터는 camelCase도 단어 경계로 본다 */
function latinBoundary(view: Tracked, original: string, i: number, j: number): boolean {
  const t = view.text;
  const camel = j - i >= 4;
  const left = i === 0 || !isLatinCode(t.charCodeAt(i - 1)) || view.gapBefore(i) ||
    (camel && /[a-z]/.test(original.charAt(view.start(i) - 1)) && /[A-Z]/.test(original.charAt(view.start(i))));
  if (!left) return false;
  return j === t.length || !isLatinCode(t.charCodeAt(j)) || view.gapBefore(j) ||
    (camel && /[a-z]/.test(original.charAt(view.end(j - 1) - 1)) && /[A-Z]/.test(original.charAt(view.end(j - 1))));
}

function latinWordAt(text: string, i: number, j: number): string {
  while (i > 0 && isLatinCode(text.charCodeAt(i - 1))) i--;
  while (j < text.length && isLatinCode(text.charCodeAt(j))) j++;
  return text.slice(i, j);
}

const CRITICAL_ROOTS: ReadonlySet<string> = new Set(['자해유도', '패드립', '고인비하', '성희롱']);

function computeSeverity(score: number, hits: FilterHit[], categories: FilterCategory[], context: FilterContextInfo): FilterSeverity {
  if (score <= 0 || hits.length === 0) return 'none';
  const sensitive = categories.includes('hate') || categories.includes('sexual');
  if (hits.some((h) => CRITICAL_ROOTS.has(h.root) && h.score >= 0.7) || (score >= 0.96 && ((sensitive && context.directed) || categories.length >= 2))) return 'critical';
  if (score >= 0.88 || (score >= 0.82 && context.directed)) return 'high';
  return score >= 0.74 ? 'medium' : 'low';
}

const round2 = (n: number): number => Number(Math.min(1, n).toFixed(2));

class Collector {
  readonly hits = new Map<string, FilterHit>();
  readonly found: FilterMatch[] = [];

  constructor(
    private readonly raw: string,
    private readonly norm: Tracked,
    private readonly index: CompiledIndex,
    private readonly enabled: ReadonlySet<FilterCategory>,
    private readonly context: FilterContextInfo,
    private readonly strict: boolean
  ) {}

  /** start, end는 norm 기준 */
  add(category: FilterCategory, root: string, matchedBy: FilterMatchMethod, multiplier: number, start: number, end: number, ambiguous: boolean): void {
    if (!this.enabled.has(category) || end <= start || this.index.removed.has(root)) return;
    const from = this.norm.start(start);
    const to = this.norm.end(end - 1);
    const penalty = ambiguous && !this.strict ? AMBIGUOUS_PENALTY : 1;
    // 가산점 때문에 '니 쓰레기 버려'가 차단되면 안 됨
    const boost = penalty < 1 ? 0 : (this.context.directed ? 0.04 : 0) + (this.context.amplified ? 0.03 : 0);
    const meta = this.context.quotedOrMeta && !this.context.directed ? 0.82 : 1;
    const score = round2((CATEGORY_WEIGHTS[category] * multiplier * penalty + boost) * meta);
    const word = this.raw.slice(from, to);
    this.found.push({ start: from, end: to, category, root, word, matchedBy, score });
    const key = `${category}:${root}`;
    const prev = this.hits.get(key);
    if (!prev || prev.score < score) this.hits.set(key, { category, root, matchedBy, matchedText: word.trim() || root, score });
  }
}

/** 겹치는 구간을 합친다 */
export function mergeMatches(found: readonly FilterMatch[], raw: string): FilterMatch[] {
  const sorted = [...found].sort((a, b) => a.start - b.start || b.end - a.end || b.score - a.score);
  const out: FilterMatch[] = [];
  for (const m of sorted) {
    const last = out[out.length - 1];
    if (last && m.start < last.end) {
      const end = Math.max(last.end, m.end);
      const best = m.score > last.score ? m : last;
      out[out.length - 1] = { ...best, start: last.start, end, word: raw.slice(last.start, end) };
    } else {
      out.push({ ...m });
    }
  }
  return out;
}

function emptyEvaluation(): Evaluation {
  return { score: 0, severity: 'none', categories: [], hits: [], spans: [], matches: [], context: { directed: false, amplified: false, quotedOrMeta: false } };
}

function runRules(rules: readonly PatternRule[], text: string, visit: (rule: PatternRule, start: number, end: number) => void): void {
  for (const rule of rules) {
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (m[0].length === 0) {
        rule.pattern.lastIndex++;
        continue;
      }
      if (rule.accept && !rule.accept(m[0], text.slice(Math.max(0, start - 16), start), text.slice(end, end + 16))) continue;
      visit(rule, start, end);
    }
  }
}

const CHOSUNG_RUN_RE = /[ㄱ-ㅎ]{2,}|ㅄ/g;
const LAUGH_EDGE_RE = /^[ㅋㅎ]+|[ㅋㅎ]+$/g;
const SOLO_RE = /^[\s"'`~!?.,]*([a-z]{2}|(?:18){1,2})[\s"'`~!?.,ㅋㅎㅠㅜ]*$/;

export interface EvaluateOptions {
  enabled: ReadonlySet<FilterCategory>;
  strict: boolean;
}

export function evaluateText(input: unknown, index: CompiledIndex, options: EvaluateOptions): Evaluation {
  const raw = String(input ?? '');
  if (!raw.trim()) return emptyEvaluation();
  const { enabled, strict } = options;
  const korean = KOREAN.some((c) => enabled.has(c));

  const norm = normalizeUnicode(raw);
  const folded = foldAndBlank(norm.text);
  const safe = maskExceptions(folded, lowerSameLength(folded), index);
  const lower = lowerSameLength(safe);

  const context: FilterContextInfo = {
    directed: DIRECTED_ATTACK_RE.test(safe),
    amplified: AMPLIFIER_RE.test(safe),
    quotedOrMeta: QUOTED_OR_META_RE.test(safe)
  };
  const out = new Collector(raw, norm, index, enabled, context, strict);
  const isAmbiguous = (e: { root: string; custom: boolean }): boolean => !e.custom && AMBIGUOUS_WORDS.has(e.root);

  // safe에는 :fu: 같은 이모지 코드가 지워져 있어서 norm으로 검사
  runRules(EMOJI_RULES, norm.text, (r, s, e) => out.add(r.category, r.root, r.matchedBy, r.weight, s, e, r.ambiguous === true));
  for (const a of findProfaneAttachments(norm.text)) out.add('profanity', '첨부파일/이미지', 'emoji', 1, a.start, a.end, false);
  runRules(PATTERN_RULES, safe, (r, s, e) => out.add(r.category, r.root, r.matchedBy, r.weight, s, e, r.ambiguous === true));

  const foldedLower = lowerSameLength(folded);
  const solo = foldedLower.length <= 40 ? SOLO_RE.exec(foldedLower) : null;
  const soloEntry = solo?.[1] ? SOLO_SHORTHAND.get(solo[1]) : undefined;
  if (solo?.[1] && soloEntry && !index.exceptionSet.has(solo[1])) {
    const at = foldedLower.indexOf(solo[1]);
    out.add(soloEntry.category, soloEntry.root, 'bypass', 0.9, at, at + solo[1].length, STRICT_SOLO.has(solo[1]));
  }

  if (korean) {
    const trimmed = folded.trim();
    const reversed = REVERSED_WORDS.get(trimmed);
    if (reversed) {
      const at = folded.indexOf(trimmed);
      out.add('profanity', reversed, 'reversed', 0.95, at, at + trimmed.length, false);
    }
    evaluateKorean(safe, index, out, isAmbiguous);
  }
  if (/[a-z]/.test(lower)) evaluateLatin(safe, lower, index, out, isAmbiguous, enabled.has('english'));
  evaluateIntl(norm.text, folded, safe, index, out, isAmbiguous);

  if (out.found.length === 0) return { ...emptyEvaluation(), context };

  const hits = [...out.hits.values()].sort((a, b) => b.score - a.score || PRIORITY[a.category] - PRIORITY[b.category]);
  const top = hits[0]?.score ?? 0;
  const categories = [...new Set(hits.map((h) => h.category))];
  // 애매한 단어는 여러 개 나와도 가산점 없음
  const confident = hits.filter((h) => h.score >= 0.7).length;
  const score = round2(top + (confident >= 2 ? Math.min(0.06, (confident - 1) * 0.02) : 0));
  const matches = mergeMatches(out.found, raw);
  return {
    score,
    severity: computeSeverity(score, hits, categories, context),
    categories,
    hits,
    spans: matches.map(({ start, end, category, root }) => ({ start, end, category, root })),
    matches,
    context
  };
}

type IsAmbiguous = (e: { root: string; custom: boolean }) => boolean;

function evaluateKorean(safe: string, index: CompiledIndex, out: Collector, isAmbiguous: IsAmbiguous): void {
  const base = lowerSameLength(safe);
  const scan = (view: Tracked, matchedBy: FilterMatchMethod | null, multiplier: number, onlyWhen?: (i: number, j: number) => boolean): void => {
    index.korean.search(view.text, (entry, i, j) => {
      if (onlyWhen && !onlyWhen(i, j)) return;
      if (!acceptKorean(entry, view, base, i, j)) return;
      const method = matchedBy ?? (entry.kind === 'variant' ? 'phonetic' : 'exact');
      out.add(entry.category, entry.root, method, entry.kind === 'variant' ? Math.min(multiplier, 0.95) : multiplier, view.start(i), view.end(j - 1), isAmbiguous(entry) && (STRICT_ONLY_WORDS.has(entry.root) || !INSULTING_SUFFIX_RE.test(readSuffix(view, j))));
    });
  };

  // 띄어쓰기 그대로
  const ko = buildKoreanView(safe);
  scan(ko, null, 1);
  scanChosung(ko, base, index, out, false);

  // 늘여 쓴 글자를 줄이거나 공백을 뺀 자리에서 새로 나온 것만
  const stretch = buildStretchView(ko);
  if (stretch) scan(stretch, 'jamo', 0.95, (i, j) => stretch.end(j - 1) - stretch.start(i) > j - i);

  const squeezed = buildSqueezedView(ko);
  if (squeezed) {
    const spaced = (view: Tracked) => (i: number, j: number): boolean => innerGap(view, base, i, j) === 'space' || (j - i < view.end(j - 1) - view.start(i) && /\s/.test(base.slice(view.start(i), view.end(j - 1))));
    const strictSpan = (view: Tracked) => (i: number, j: number): boolean => {
      if (!spaced(view)(i, j)) return false;
      const first = view.start(i);
      const last = view.end(j - 1);
      // ㅅ ㅣ ㅂ ㅏ ㄹ처럼 조합되면 gapBefore로 안 보여서 원문으로 확인
      return (first === 0 || !/[가-힣]/.test(base.charAt(first - 1))) && !/[ㅏ-ㅣ]/.test(base.charAt(last));
    };
    scan(squeezed, 'spaced', 0.95, strictSpan(squeezed));
    const squeezedStretch = buildStretchView(squeezed);
    if (squeezedStretch) scan(squeezedStretch, 'spaced', 0.95, (i, j) => strictSpan(squeezedStretch)(i, j) && allSingles(base, squeezedStretch.start(i), squeezedStretch.end(j - 1)));
    scanChosung(squeezed, base, index, out, true);
  }

  const filler = buildFillerView(safe);
  if (filler) {
    scan(filler, 'filler_bypass', 0.95, (i, j) => {
      const s = filler.start(i);
      return innerGap(filler, base, i, j) !== 'none' && !/[가-힣]/.test(base.charAt(s - 1)) && !/[a-z]{4,}/.test(base.slice(s, filler.end(j - 1)));
    });
  }

  if (/[a-z]{4}|[a-z]\d/i.test(safe)) {
    forEachQwertyToken(safe, ({ latin, hangul, start, end }) => {
      const direct = QWERTY_DIRECT.get(latin);
      if (direct) {
        out.add(direct.category, direct.root, 'qwerty', 0.95, start, end, false);
        return;
      }
      if (!hangul) return;
      const view = Tracked.of(hangul);
      let hit: KoreanEntry | null = null;
      index.korean.search(hangul, (entry, i, j) => {
        if (hit || i !== 0 || entry.form.length < 2 || isAmbiguous(entry) || !acceptKorean(entry, view, hangul, i, j)) return;
        if (entry.kind === 'variant' || (entry.kind === 'word' && j !== hangul.length)) return;
        hit = entry;
      });
      const found = hit as KoreanEntry | null;
      if (found) out.add(found.category, found.root, 'qwerty', 0.95, start, end, false);
    });
  }
}

/** 한 글자씩 띄어 썼는지 (시 이 발) */
function allSingles(base: string, start: number, end: number): boolean {
  return base.slice(start, end).split(/\s+/).every((p) => p.length <= 1);
}

/** 초성 (ㅅㅂ, ㅅㅅㅅㅅ, ㅅ_ㅅ) */
function scanChosung(view: Tracked, base: string, index: CompiledIndex, out: Collector, spacedOnly: boolean): void {
  CHOSUNG_RUN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CHOSUNG_RUN_RE.exec(view.text)) !== null) {
    const runStart = m.index;
    const run = m[0];
    const gap = innerGap(view, base, runStart, runStart + run.length);
    if (spacedOnly && gap !== 'space') continue;
    // ㅄ -> ㅂㅅ
    let text = '';
    const at: number[] = [];
    for (let k = 0; k < run.length; k++) {
      const c = run.charAt(k);
      const expanded = c === 'ㅄ' ? 'ㅂㅅ' : c;
      for (const x of expanded) {
        text += x;
        at.push(runStart + k);
      }
    }
    const lead = /^[ㅋㅎ]*/.exec(text)?.[0].length ?? 0;
    const core = text.replace(LAUGH_EDGE_RE, '');
    if (!core) continue;
    const prev = view.text.charCodeAt(runStart - 1);
    const next = view.text.charCodeAt(runStart + run.length);
    const touchesHangul = (runStart > 0 && isWordCode(prev) && !view.gapBefore(runStart)) || (runStart + run.length < view.text.length && isWordCode(next) && !view.gapBefore(runStart + run.length));
    const report = (entry: WordEntry, from: number, to: number): void => {
      const s = view.start(at[from] as number);
      const e = view.end(at[to - 1] as number);
      // 'TRT는'이 ㅆㄲㅆ로 바뀌어 걸리는 것 방지
      if (!/[ㄱ-ㅎ]/.test(base.slice(s, e))) return;
      // '자음 ㅂ·ㅅ' 같은 나열
      if (gap !== 'none' && base.trim().length > e - s + 2 && /[,·ㆍ/~、→+&=|:;()[\]]/.test(base.slice(s, e))) return;
      out.add(entry.category, entry.root, gap === 'space' ? 'spaced' : 'chosung', 0.85, s, e, !entry.custom && AMBIGUOUS_WORDS.has(entry.root));
    };

    const exact = index.chosung.get(text);
    if (exact && (exact.custom || !touchesHangul || STRONG_CHOSUNG.has(text))) {
      report(exact, 0, text.length);
      continue;
    }
    const single = index.chosung.get('ㅅㅅ');
    if (single && /^ㅅ{2,}$/.test(core)) {
      report(single, lead, lead + core.length);
      continue;
    }
    const whole = index.chosung.get(core);
    if (whole && (whole.custom || !touchesHangul || STRONG_CHOSUNG.has(core))) {
      report(whole, lead, lead + core.length);
      continue;
    }
    // ㄱㄴㄷㄹㅁㅂㅅ 나열 제외
    if (gap !== 'none' || /ㅁㅂㅅ|ㅂㅅㅇㅈ|ㄱㄴㄷ/.test(core)) continue;
    for (const form of STRONG_CHOSUNG) {
      const entry = index.chosung.get(form.replace('ㅄ', 'ㅂㅅ'));
      const pos = entry ? core.indexOf(form) : -1;
      if (entry && pos !== -1) report(entry, lead + pos, lead + pos + form.length);
    }
  }
}

function evaluateLatin(safe: string, lower: string, index: CompiledIndex, out: Collector, isAmbiguous: IsAmbiguous, english: boolean): void {
  const romanized = /[a-z]{4,}/g;
  let m: RegExpExecArray | null;
  while ((m = romanized.exec(lower)) !== null) {
    const hit = ROMANIZED.get(m[0]);
    if (hit) out.add(hit.category, hit.root, 'phonetic', 0.95, m.index, m.index + m[0].length, false);
  }
  if (!english) return;

  const text = foldJamoInLatin(lower);
  const scan = (matcher: AhoCorasick<LatinEntry>, view: Tracked, accept: (entry: LatinEntry, i: number, j: number) => FilterMatchMethod | null): void => {
    matcher.search(view.text, (entry, i, j) => {
      if (SAFE_ENGLISH.has(latinWordAt(view.text, i, j))) return;
      const method = accept(entry, i, j);
      if (method) out.add('english', entry.root, method, method === 'embedded' ? 0.9 : 1, view.start(i), view.end(j - 1), isAmbiguous(entry));
    });
  };

  const plain = Tracked.of(text);
  scan(index.latin, plain, (entry, i, j) => (latinBoundary(plain, safe, i, j) ? 'word' : entry.embedded ? 'embedded' : null));

  const leet = buildLeetText(text, false);
  if (leet) {
    const view = Tracked.of(leet);
    scan(index.latin, view, (entry, i, j) => {
      if (leet.slice(i, j) === text.slice(i, j)) return null;
      return latinBoundary(view, leet, i, j) ? 'word' : entry.embedded ? 'embedded' : null;
    });
  }
  const swapped = buildLeetText(text, true);
  if (swapped) {
    const view = Tracked.of(swapped);
    scan(index.strongLatin, view, (_entry, i, j) => (swapped.slice(i, j) !== text.slice(i, j) && latinBoundary(view, swapped, i, j) ? 'word' : null));
  }
  const joined = buildJoinedLatinView(text);
  if (joined) {
    scan(index.latin, joined, (entry, i, j) => {
      if (j - i < 4 || isAmbiguous(entry) || innerGap(joined, text, i, j) === 'none') return null;
      return latinBoundary(joined, joined.text, i, j) ? 'word' : null;
    });
  }
  const repeated = buildLatinRepeatView(text);
  if (repeated) {
    scan(index.latin, repeated, (entry, i, j) => {
      if (j - i < 4 || repeated.end(j - 1) - repeated.start(i) === j - i) return null;
      return latinBoundary(repeated, repeated.text, i, j) ? 'word' : entry.embedded ? 'embedded' : null;
    });
  }
}

const INTL_WORD_RE = /[a-z0-9\u00c0-\u024f\u0400-\u04ff\u1e00-\u1eff]+/g;

function evaluateIntl(normText: string, folded: string, safe: string, index: CompiledIndex, out: Collector, isAmbiguous: IsAmbiguous): void {
  // folded는 키릴 문자가 영문으로 바뀌어 있어서 러시아어를 못 찾는다
  let source = lowerSameLength(normText);
  if (safe !== folded) {
    let text = '';
    for (let i = 0; i < source.length; i++) text += safe.charAt(i) === ' ' ? ' ' : source.charAt(i);
    source = text;
  } else {
    source = blankUrls(source);
  }
  if (index.intl.size > 0) {
    INTL_WORD_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = INTL_WORD_RE.exec(source)) !== null) {
      const word = m[0];
      const entry = index.intl.get(word) ?? (/[^a-z0-9]/.test(word) ? index.intl.get(word.replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')) : undefined);
      if (entry) out.add(entry.category, entry.root, 'word', 1, m.index, m.index + word.length, isAmbiguous(entry));
    }
  }
  if (index.phrases.size > 0 && /[a-z\u00c0-\u024f]/.test(source)) {
    const view = Tracked.of(source).replace(/\s{1,3}/g, '');
    index.phrases.search(view.text, (entry, i, j) => {
      if (latinBoundary(view, view.text, i, j)) out.add(entry.category, entry.root, 'phrase', 0.95, view.start(i), view.end(j - 1), isAmbiguous(entry));
    });
  }
  if (index.cjk.size > 0 && /[\u3040-\u30ff\u3400-\u9fff]/.test(source)) {
    index.cjk.search(source, (entry, i, j) => out.add(entry.category, entry.root, 'exact', 1, i, j, isAmbiguous(entry)));
  }
}
