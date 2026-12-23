import { describe, expect, it } from 'vitest';
import bareunMal from '../src/index';

const filter = new bareunMal();
const PARAGRAPH = '대한민국의 수도는 서울특별시이며, 1948년 정부 수립 이후 정치와 경제의 중심지로 발전해 왔다. 같은 해 다시 발표된 "도시 계획"은 Wikipedia 문서를 참고하라. ';
const doc = (length: number): string => {
  let out = '';
  for (let i = 0; out.length < length; i++) out += `${PARAGRAPH}(${i}) `;
  return out.slice(0, length);
};
const time = (fn: () => void, runs = 5): number => {
  let best = Infinity;
  for (let i = 0; i < runs; i++) {
    const t = performance.now();
    fn();
    best = Math.min(best, performance.now() - t);
  }
  return best;
};

// 로컬에서 20ms 정도. CI가 느릴 수 있어서 넉넉하게
describe('성능', () => {
  it('3만 자', () => {
    const text = doc(30000);
    expect(filter.checkSync(text).isProfane).toBe(false);
    expect(time(() => filter.checkSync(text))).toBeLessThan(300);
  });

  it('긴 문서 끝의 욕', () => {
    const text = `${doc(30000)} 시1발`;
    expect(filter.checkSync(text).matches).toMatchObject([{ start: text.length - 3, end: text.length, root: '시발' }]);
  });

  it('1만 자 대비 8만 자', () => {
    const small = doc(10000);
    const large = doc(80000);
    filter.checkSync(large);
    expect(time(() => filter.checkSync(large)) / time(() => filter.checkSync(small))).toBeLessThan(24);
  });

  it.each([
    ['f___', `f${'_'.repeat(20000)}`], ['f*f*', 'f*'.repeat(10000)], ['aaaa', 'a'.repeat(30000)], ['a.a.', 'a.'.repeat(15000)], ['시 시', '시 '.repeat(15000)],
    ['ㅅㅂ1', 'ㅅㅂ1'.repeat(10000)], ['!!!!', '!'.repeat(30000)], ['공백', `${' '.repeat(30000)}a`], ['URL', `http://${'a.'.repeat(15000)}`], ['<a:', '<a:'.repeat(10000)], ['시발', '시발 '.repeat(8000)]
  ])('ReDoS %s', (_name, text) => {
    expect(time(() => filter.checkSync(text), 1)).toBeLessThan(1000);
  });
});
