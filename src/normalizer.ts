import { EN_LEET_MAP, KR_ASCII_VISUAL_MAP, KR_HANJA_MAP, KR_SYMBOL_MAP, KR_VISUAL_UPPER_MAP, LOOKALIKE_MAP, QWERTY_TO_KR, SMALL_CAPS_MAP, UNICODE_STYLIZED_MAP } from './charmaps';
import type { CharMap } from './charmaps';
import { CHOSUNG, JONGSUNG, JUNGSUNG, collapseStretch, composeJamo } from './hangul';
import { Tracked } from './tracked';

const mapChars = (s: string, map: CharMap): string => {
  let out = '';
  for (let i = 0; i < s.length; i++) out += map[s.charAt(i)] ?? s.charAt(i);
  return out;
};

/** 길이를 바꾸지 않는 소문자 변환 */
export function lowerSameLength(s: string): string {
  const lower = s.toLowerCase();
  if (lower.length === s.length) return lower;
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i).toLowerCase();
    out += c.length === 1 ? c : s.charAt(i);
  }
  return out;
}

const PLAIN_RE = /^[\t\n\r\x20-\x7e가-힣ㄱ-ㅣ]*$/;
/** 제로폭·방향 제어·채움 문자, 결합 문자 */
const INVISIBLE_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0\u20e3\u0300-\u036f\u0483-\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20f0\ufe20-\ufe2f]+/g;
const CONJOINING_RE = /[\u1100-\u1112][\u1161-\u1175][\u11a8-\u11c2]?/g;
const LEFTOVER_JAMO_RE = /[\u1100-\u1112\u1161-\u1175\u11a8-\u11c2]/g;
const ENCLOSED_KO_RE = /[\u3200-\u321e\u3260-\u327e]/g;
const COMPAT_RE = /[\u00aa\u00b2\u00b3\u00b9\u00ba\u02b0-\u02ff\u1d00-\u1dbf\u2070-\u209c\u2100-\u214f\u2460-\u24ff\u2776-\u2793\ua730-\ua7ff\uff01-\uffdc]|\ud83c[\udd30-\uddff]|\ud835[\udc00-\udfff]|🔞/g;

function compatChar(ch: string): string {
  const direct = UNICODE_STYLIZED_MAP[ch] ?? SMALL_CAPS_MAP[ch];
  if (direct) return direct;
  const cp = ch.codePointAt(0) ?? 0;
  if (cp >= 0x24b6 && cp <= 0x24cf) return String.fromCharCode(cp - 0x24b6 + 65);
  if (cp >= 0x24d0 && cp <= 0x24e9) return String.fromCharCode(cp - 0x24d0 + 97);
  if (cp >= 0x249c && cp <= 0x24b5) return String.fromCharCode(cp - 0x249c + 97);
  if (cp >= 0x1f130 && cp <= 0x1f149) return String.fromCharCode(cp - 0x1f130 + 97);
  if (cp >= 0x1f150 && cp <= 0x1f169) return String.fromCharCode(cp - 0x1f150 + 97);
  if (cp >= 0x1f170 && cp <= 0x1f189) return String.fromCharCode(cp - 0x1f170 + 97);
  return ch.normalize('NFKC').replace(/[\u1100-\u1112\u1161-\u1175\u11a8-\u11c2]/g, jamoToCompat);
}

function jamoToCompat(ch: string): string {
  const cp = ch.charCodeAt(0);
  if (cp >= 0x11a8) return JONGSUNG.charAt(cp - 0x11a7);
  if (cp >= 0x1161) return JUNGSUNG.charAt(cp - 0x1161);
  return CHOSUNG.charAt(cp - 0x1100);
}

/**
 * 제로폭 문자 제거, NFD 조합, 전각/특수 알파벳 변환.
 * 통째로 normalize('NFKC')하면 원문 위치를 못 찾아서 글자 단위로 한다.
 */
export function normalizeUnicode(raw: string): Tracked {
  const t = Tracked.of(raw);
  if (PLAIN_RE.test(raw)) return t;
  return t
    .replace(INVISIBLE_RE, '')
    .replace(CONJOINING_RE, (m) => m[0].normalize('NFC'))
    .replace(LEFTOVER_JAMO_RE, (m) => jamoToCompat(m[0]))
    .replace(ENCLOSED_KO_RE, (m) => m[0].normalize('NFKC').replace(/[()]/g, '').replace(/[\u1100-\u11c2]/g, jamoToCompat))
    .replace(COMPAT_RE, (m) => compatChar(m[0]));
}

const URL_RE = /(?:https?:\/\/|www\.)[a-z0-9.-]+\.[a-z]{2,}[a-z0-9./?&=_%#:~+@,;-]*/gi;
const EMOJI_CODE_RE = /<a?:[a-z0-9_]{1,64}:\d{1,24}>|:[a-z][a-z0-9_+-]{0,31}:/gi;
const LOOKALIKE_CANDIDATE_RE = /[\u00c0-\u058f\u1d00-\u1fff\u2070-\u214f\ua720-\ua7ff]/;

/** 비슷한 글자를 영문으로 바꾸고 URL, 이모지 코드를 공백 처리 (길이 유지) */
export function foldAndBlank(text: string): string {
  let out = LOOKALIKE_CANDIDATE_RE.test(text) ? mapChars(text, LOOKALIKE_MAP) : text;
  if (out.includes('://') || /www\./i.test(out)) out = out.replace(URL_RE, (m) => ' '.repeat(m.length));
  if (out.includes(':')) out = out.replace(EMOJI_CODE_RE, (m) => ' '.repeat(m.length));
  return out;
}

export function blankUrls(text: string): string {
  return text.includes('://') || /www\./i.test(text) ? text.replace(URL_RE, (m) => ' '.repeat(m.length)) : text;
}

const qwertyToJamo = (s: string): string => mapChars(s, QWERTY_TO_KR);

const REPEAT_RE = /([^\s\d])\1{2,}/g;
/** 자음 사이에 끼운 숫자·기호 (ㅅ1ㅂ, ㅅlㅂ). ㅅ1ㅂㅏㄹ의 1은 ㅣ라서 제외 */
const JAMO_FILLER_RE = /(?<=[ㄱ-ㅎ])[0-9|!Il]{1,2}(?=[ㄱ-ㅎ](?![ㅏ-ㅣ]))/g;
const JAMO_VISUAL_RE = /(?<=[ㄱ-ㅎ])[|!Il1]{1,2}(?=[ㄱ-ㅎㅏ-ㅣ가-힣])|[oO0](?=[ㅏ-ㅣ])/g;
const SYMBOL_MAP_RE = /[∧Λ┻┴⊥†丨⼁¦｜◯○●◎⭕]/;
const HANJA_RUN_RE = /[人入甘廿艹田口日目丕工刀匚二己乙已巳丁七力之大卜囗丨ㅣㅏㅓ| ]{2,12}/g;
const UPPER_JAMO_RE = /(?<=[ㄱ-ㅎㅏ-ㅣ])[A-Z]{1,3}(?![A-Za-z])|(?<![A-Za-z])[A-Z]{1,3}(?=[ㅏ-ㅣ])/g;
const EIGHT_RE = /(?<=[시씨쉬슈씹싯ㅅㅆ])8(?=[가-힣ㄱ-ㅎ]|$|[\s.,!?])/g;
/** 한글 사이의 기호·이모지 */
const HANGUL_SYMBOL_RE = /(?<=[가-힣ㄱ-ㅣ])[^\s0-9A-Za-z가-힣ㄱ-ㅣ\u3040-\u30ff\u3400-\u9fff]{1,8}(?=[가-힣ㄱ-ㅣ])/g;
const HANGUL_DIGIT_RE = /(?<=[가-힣])[0-9]{1,3}(?=[가-힣])/g;
const HANGUL_LETTER_RE = /(?<=[가-힣])(?:[a-zA-Z]|ㅣ)(?=[가-힣])/g;
const HANGUL_THEN_LATIN_RE = /(?<=[가-힣ㄱ-ㅣ])[a-zA-Z]{2,4}(?![a-zA-Z])/g;
const LATIN_THEN_HANGUL_RE = /(?<![a-zA-Z])[a-zA-Z]{2,4}(?=[가-힣ㄱ-ㅣ])/g;

/** 기호, 숫자, 영문을 섞어 쓴 한글을 되돌린다 */
export function buildKoreanView(safe: string): Tracked {
  let t = Tracked.of(safe).replace(REPEAT_RE, (m) => m[0].slice(0, 2));
  if (SYMBOL_MAP_RE.test(t.text)) t = t.withText(mapChars(t.text, KR_SYMBOL_MAP));
  t = t.replace(HANJA_RUN_RE, (m) => (/[丨卜ㅣㅏㅓ|]/.test(m[0]) && /[^\s|ㅣㅏㅓ]/.test(m[0]) ? mapChars(m[0], KR_HANJA_MAP).replace(/\|/g, 'ㅣ') : m[0]));
  t = t.replace(JAMO_FILLER_RE, '').replace(JAMO_VISUAL_RE, (m) => mapChars(m[0], KR_ASCII_VISUAL_MAP));
  t = t.replace(EIGHT_RE, '발');
  if (/[A-Za-z]/.test(t.text)) {
    t = t
      .replace(UPPER_JAMO_RE, (m) => mapChars(m[0], KR_VISUAL_UPPER_MAP))
      .replace(/(?<=[ㄱ-ㅎ])r(?![a-z])/gi, 'ㅏ')
      .replace(HANGUL_LETTER_RE, '')
      .replace(HANGUL_THEN_LATIN_RE, (m) => qwertyToJamo(m[0]))
      .replace(LATIN_THEN_HANGUL_RE, (m) => qwertyToJamo(m[0]));
  }
  t = t.replace(HANGUL_SYMBOL_RE, '').replace(HANGUL_DIGIT_RE, '').replace(HANGUL_LETTER_RE, '');
  return compose(t.withText(lowerSameLength(t.text)));
}

export function compose(t: Tracked): Tracked {
  return t.recompose(composeJamo(t.text));
}

/** 시이이발 -> 시발. 바뀐 게 없으면 null */
export function buildStretchView(ko: Tracked): Tracked | null {
  const edits = collapseStretch(ko.text);
  return edits ? ko.recompose(edits) : null;
}

const SPACE_RE = /(?<=[^\s])[^\S\n]{0,3}\n?[^\S\n]{0,3}(?=[^\s])/g;

/** 공백 제거. gapBefore로 단어 경계를 같이 확인하지 않으면 '수뇌부 모집' 오탐이 다시 생긴다 */
export function buildSqueezedView(ko: Tracked): Tracked | null {
  const t = ko.replace(SPACE_RE, '');
  return t === ko ? null : compose(t);
}

/** 시ㅇ발, 시 ㅡ 발 -> 시발 */
const FILLER_RE = /(?<=[가-힣])[ \t]{0,2}(?:[ㄱ-ㅎㅏ-ㅣ|]{1,6}|[a-z]{1,6})[ \t]{0,2}(?=[가-힣])/g;
export function buildFillerView(safe: string): Tracked | null {
  const base = Tracked.of(lowerSameLength(safe));
  const t = base.replace(FILLER_RE, '');
  return t === base ? null : t;
}

const LEET_TOKEN_RE = /[a-z0-9@$!|€§¢+(<#]{3,24}/g;

/** b1tch, @ss, sh!t. 나머지는 공백으로 채워 위치를 맞춘다 */
export function buildLeetText(lower: string, foldLV: boolean): string | null {
  if (!foldLV && !/[a-z][0-9@$!|€§¢+(<#]|[0-9@$!|€§¢+(<#][a-z]/.test(lower)) return null;
  let out = '';
  let cursor = 0;
  let found = false;
  LEET_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = LEET_TOKEN_RE.exec(lower)) !== null) {
    const tok = m[0].replace(/[(<+#|¢]+$/, '');
    const count = (tok.match(/[a-z]/g) ?? []).length;
    const mixed = count < tok.length && (count >= 2 || (count === 1 && !/[0-9]/.test(tok)));
    if (!(tok.length >= 3 && (foldLV ? /[lv]/.test(tok) && count >= 2 : mixed))) continue;
    let mapped = '';
    for (const c of tok) mapped += c === 'l' || c === 'v' ? (foldLV ? (c === 'l' ? 'i' : 'u') : c) : (EN_LEET_MAP[c] ?? c);
    out += ' '.repeat(m.index - cursor) + mapped;
    cursor = m.index + tok.length;
    found = true;
  }
  return found ? out + ' '.repeat(lower.length - cursor) : null;
}

const LATIN_SYMBOL_RE = /(?<=[a-z0-9])[^a-z0-9\s가-힣ㄱ-ㅣ]{1,4}(?=[a-z0-9])/g;
const SINGLE_LETTER_GAP_RE = /(?<=(?<![a-z0-9])[a-z])\s{1,3}(?=[a-z](?![a-z0-9]))/g;

/** f,uck, f🔥uck, f u c k */
export function buildJoinedLatinView(lower: string): Tracked | null {
  const base = Tracked.of(lower);
  const t = base.replace(LATIN_SYMBOL_RE, '').replace(SINGLE_LETTER_GAP_RE, '');
  return t === base ? null : t;
}

/** fuuuck, shiiit */
export function buildLatinRepeatView(lower: string): Tracked | null {
  const base = Tracked.of(lower);
  const t = base.replace(/([a-z])\1{2,}/g, (m) => m[1] ?? '');
  return t === base ? null : t;
}

/** fㅓck, shㅣt, fucㅋ */
export function foldJamoInLatin(lower: string): string {
  if (!/[a-z][ㅓㅜㅠㅔㅣㅋ]/.test(lower)) return lower;
  return lower.replace(/(?<=[a-z])[ㅓㅜㅠㅔ](?=[a-z])/g, 'u').replace(/(?<=[a-z])ㅣ(?=[a-z])/g, 'i').replace(/(?<=[a-z])ㅋ(?![ㅋㅎ])/g, 'k');
}

const QWERTY_TOKEN_RE = /(?<![a-zA-Z])[a-zA-Z](?:[a-zA-Z]|\d{1,2}(?=[a-zA-Z])){3,23}(?![a-zA-Z])/g;
const QWERTY_SHAPE_RE = /^(?:[qwertasdfgzxcv][yuiophjklbnm]{1,2}[qwertasdfgzxcv]{0,2})+$/i;

export interface QwertyToken {
  /** 숫자를 뺀 소문자 토큰 */
  latin: string;
  /** 한글로 바꾼 결과. 자모가 남으면 빈 문자열 */
  hangul: string;
  start: number;
  end: number;
}

export function forEachQwertyToken(text: string, visit: (token: QwertyToken) => void): void {
  QWERTY_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = QWERTY_TOKEN_RE.exec(text)) !== null) {
    const latin = m[0].replace(/\d/g, '');
    let hangul = '';
    if (QWERTY_SHAPE_RE.test(latin)) {
      // 쌍자음 키(QWERT)만 대문자 유지
      const jamo = qwertyToJamo(latin.replace(/[^QWERTOP]/g, (c) => c.toLowerCase()));
      hangul = Tracked.of(jamo).recompose(composeJamo(jamo)).text;
      if (/[ㄱ-ㅣ]/.test(hangul)) hangul = '';
    }
    visit({ latin: latin.toLowerCase(), hangul, start: m.index, end: m.index + m[0].length });
  }
}
