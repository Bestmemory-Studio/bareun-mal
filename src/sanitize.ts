import type { CleanOptions, FilterCategory, FilterSpan } from './types';

export const CATEGORY_REPLACEMENTS: Readonly<Record<FilterCategory, string>> = {
  profanity: '[고운말]', slang: '[순화어]', sexual: '[부적절한 표현]', hate: '[혐오 표현]', english: '[censored]',
  japanese: '[不適切な表現]', chinese: '[屏蔽词]', russian: '[цензура]', spanish: '[censurado]', french: '[censuré]',
  german: '[zensiert]', portuguese: '[censurado]'
};

/** spans는 정렬되어 있고 겹치지 않아야 한다 */
export function sanitizeText(raw: string, spans: readonly FilterSpan[], options: CleanOptions = {}): string {
  if (spans.length === 0) return raw;
  const mode = options.mode ?? 'mask';
  const maskChar = [...(options.maskChar ?? '')][0] ?? '*';
  const placeholders: Partial<Record<FilterCategory, string>> = options.categoryPlaceholders ?? CATEGORY_REPLACEMENTS;

  let out = '';
  let cursor = 0;
  for (const sp of spans) {
    out += raw.slice(cursor, sp.start);
    const segment = raw.slice(sp.start, sp.end);
    if (typeof options.replacer === 'function') out += options.replacer({ text: segment, category: sp.category, root: sp.root });
    else if (mode === 'replace') out += options.placeholder ?? placeholders[sp.category] ?? '[순화어]';
    else if (mode === 'mask') out += maskChar.repeat(Math.max(1, [...segment].length));
    cursor = sp.end;
  }
  out += raw.slice(cursor);
  return mode === 'remove' ? out.replace(/\s{2,}/g, ' ').trim() : out;
}
