import type { Edit } from './hangul';

type Replacement = string | ((match: RegExpExecArray) => string);

/**
 * 글자마다 원문 위치를 들고 다니는 문자열. 치환을 여러 번 해도 원문의 어디를 가려야 하는지 알 수 있다.
 * starts/ends가 null이면 원문과 1:1.
 */
export class Tracked {
  private constructor(
    readonly text: string,
    private readonly starts: number[] | null,
    private readonly ends: number[] | null
  ) {}

  static of(text: string): Tracked {
    return new Tracked(text, null, null);
  }

  start(i: number): number {
    return this.starts ? (this.starts[i] ?? 0) : i;
  }

  end(i: number): number {
    return this.ends ? (this.ends[i] ?? 0) : i + 1;
  }

  /** i번째 글자 앞에 지워진 글자가 있는지 */
  gapBefore(i: number): boolean {
    return i > 0 && this.starts !== null && this.end(i - 1) < this.start(i);
  }

  /** 길이가 같아야 한다 */
  withText(text: string): Tracked {
    if (text === this.text) return this;
    if (text.length !== this.text.length) throw new RangeError('Tracked.withText: length mismatch');
    return new Tracked(text, this.starts, this.ends);
  }

  /** regex에 g 플래그 필요. 바뀐 게 없으면 this 반환 */
  replace(regex: RegExp, replacement: Replacement): Tracked {
    const edits: Edit[] = [];
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(this.text)) !== null) {
      if (m[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      const text = typeof replacement === 'string' ? replacement : replacement(m);
      if (text !== m[0]) edits.push({ text, start: m.index, end: m.index + m[0].length });
    }
    return this.recompose(edits);
  }

  /** edits는 앞에서부터 정렬되어 있어야 한다 */
  recompose(edits: readonly Edit[] | null): Tracked {
    if (!edits || edits.length === 0) return this;
    const src = this.text;
    const starts: number[] = [];
    const ends: number[] = [];
    let text = '';
    let cursor = 0;
    const copy = (to: number): void => {
      if (to <= cursor) return;
      text += src.slice(cursor, to);
      for (let i = cursor; i < to; i++) {
        starts.push(this.start(i));
        ends.push(this.end(i));
      }
    };
    for (const e of edits) {
      copy(e.start);
      text += e.text;
      const sameLength = e.text.length === e.end - e.start;
      for (let k = 0; k < e.text.length; k++) {
        starts.push(this.start(sameLength ? e.start + k : e.start));
        ends.push(this.end(sameLength ? e.start + k : e.end - 1));
      }
      cursor = e.end;
    }
    copy(src.length);
    return new Tracked(text, starts, ends);
  }
}
