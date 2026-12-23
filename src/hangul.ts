export const CHOSUNG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
export const JUNGSUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
/** 0번은 종성 없음 */
export const JONGSUNG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';

export const SYLLABLE_BASE = 0xac00;
export const SYLLABLE_LAST = 0xd7a3;
const IEUNG = CHOSUNG.indexOf('ㅇ');

const COMBINED_VOWEL: Readonly<Record<string, string>> = {
  'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ', 'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ', 'ㅡㅣ': 'ㅢ',
  'ㅣㅓ': 'ㅐ', 'ㅣㅏ': 'ㅐ', 'ㅏㅣ': 'ㅐ', 'ㅓㅣ': 'ㅔ', 'ㅣㅔ': 'ㅖ', 'ㅣㅐ': 'ㅒ'
};

export interface Syllable {
  cho: number;
  jung: number;
  jong: number;
}

export function isSyllableCode(code: number): boolean {
  return code >= SYLLABLE_BASE && code <= SYLLABLE_LAST;
}

export function isHangulCode(code: number): boolean {
  return isSyllableCode(code) || (code >= 0x3131 && code <= 0x3163);
}

export function splitSyllable(code: number): Syllable | null {
  if (!isSyllableCode(code)) return null;
  const n = code - SYLLABLE_BASE;
  return { cho: Math.floor(n / 588), jung: Math.floor((n % 588) / 28), jong: n % 28 };
}

export function joinSyllable(cho: number, jung: number, jong: number): string {
  return String.fromCharCode(SYLLABLE_BASE + cho * 588 + jung * 28 + jong);
}

/** [start, end)를 text로 교체 */
export interface Edit {
  text: string;
  start: number;
  end: number;
}

/**
 * 자모 조합 (ㅅㅣㅂㅏㄹ -> 시발, 시ㅂㅏㄹ -> 시발)
 * 바뀐 곳이 없으면 null.
 */
export function composeJamo(str: string): Edit[] | null {
  if (!/[ㄱ-ㅎ][ㅏ-ㅣ]/.test(str)) return null;
  const units: Edit[] = [];
  let i = 0;
  while (i < str.length) {
    const cho = CHOSUNG.indexOf(str.charAt(i));
    if (cho !== -1 && i + 1 < str.length) {
      let vowel = str.charAt(i + 1);
      let step = 2;
      const pair = COMBINED_VOWEL[vowel + str.charAt(i + 2)];
      if (pair) {
        vowel = pair;
        step = 3;
      }
      const jung = JUNGSUNG.indexOf(vowel);
      if (jung !== -1) {
        let jong = 0;
        const next = str.charAt(i + step);
        const candidate = next ? JONGSUNG.indexOf(next) : -1;
        const after = str.charAt(i + step + 1);
        if (candidate > 0 && !(after && JUNGSUNG.includes(after))) {
          jong = candidate;
          step += 1;
        }
        units.push({ text: joinSyllable(cho, jung, jong), start: i, end: i + step });
        i += step;
        continue;
      }
    }
    i += 1;
  }
  return units.length > 0 ? units : null;
}

/** 앞 모음을 늘여 쓴 것으로 볼 모음 (시이발, 새애끼) */
function absorbs(prev: number, next: number): boolean {
  if (prev === next) return true;
  const p = JUNGSUNG.charAt(prev);
  const n = JUNGSUNG.charAt(next);
  switch (n) {
    case 'ㅣ': return 'ㅟㅢ'.includes(p);
    case 'ㅐ': case 'ㅔ': return 'ㅐㅔㅖㅒ'.includes(p);
    case 'ㅏ': return 'ㅑㅘ'.includes(p);
    case 'ㅡ': return p === 'ㅣ';
    case 'ㅜ': return p === 'ㅠ';
    default: return false;
  }
}

/**
 * 늘여 쓴 글자 줄이기 (시이이이발 -> 시발, 시바알 -> 시발, 개애애새끼 -> 개새끼, 십알 -> 시발)
 * 바뀐 곳이 없으면 null.
 */
export function collapseStretch(str: string): Edit[] | null {
  const edits: Edit[] = [];
  let i = 0;
  while (i < str.length) {
    const head = splitSyllable(str.charCodeAt(i));
    if (!head || head.jong !== 0) {
      i++;
      continue;
    }
    let j = i + 1;
    let jong = 0;
    while (j < str.length && jong === 0) {
      const next = splitSyllable(str.charCodeAt(j));
      if (!next || next.cho !== IEUNG || !absorbs(head.jung, next.jung)) break;
      jong = next.jong;
      j++;
    }
    if (j > i + 1) edits.push({ text: joinSyllable(head.cho, head.jung, jong), start: i, end: j });
    i = j;
  }
  return edits.length > 0 ? edits : null;
}
