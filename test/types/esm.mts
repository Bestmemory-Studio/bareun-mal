import bareunMal, { bareunMal as Named } from 'bareun-mal';
import type { CleanResult, FilterMatch, FilterOptions, FilterResult } from 'bareun-mal';

const options: FilterOptions = { preset: 'ko-en', customWords: { slang: ['추가비속어'] }, strict: true };
const filter = new bareunMal(options);
const same: bareunMal = new Named();

const result: FilterResult = filter.checkSync('시발');
const flag: boolean = result.isProfane;
const masked: string = result.masked;
const first: FilterMatch | undefined = result.matches[0];
const place: [number, number, string] | undefined = first && [first.start, first.end, first.word];
const clean: Promise<CleanResult> = same.clean('시발', { mode: 'replace', replacer: ({ text, category }) => `${category}:${text.length}` });

// @ts-expect-error 존재하지 않는 프리셋
new bareunMal({ preset: 'nope' });
// @ts-expect-error 존재하지 않는 카테고리
filter.addWords('unknown', ['x']);

export { flag, masked, place, clean };
