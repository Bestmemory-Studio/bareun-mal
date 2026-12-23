/**
 * Aho-Corasick. 노드별 Map은 느려서 build()에서 해시 테이블 하나로 합친다.
 */
export class AhoCorasick<T> {
  private readonly nodes: Array<Map<number, number>> = [new Map()];
  private readonly outputs: Array<Array<{ value: T; length: number }> | null> = [null];
  private fail = new Int32Array(1);
  /** 자신 또는 실패 링크를 따라갔을 때 처음 만나는 출력 노드 */
  private outLink = new Int32Array(1);
  private keys = new Float64Array(0);
  private vals = new Int32Array(0);
  private mask = 0;
  private readonly rootNext = new Int32Array(65536);
  private readonly charClass = new Uint16Array(65536);
  private classCount = 1;
  private built = false;
  size = 0;

  add(pattern: string, value: T): void {
    if (!pattern) return;
    if (this.built) throw new Error('AhoCorasick: already built');
    let node = 0;
    for (let i = 0; i < pattern.length; i++) {
      const code = pattern.charCodeAt(i);
      if (this.charClass[code] === 0) this.charClass[code] = this.classCount++;
      const edges = this.nodes[node] as Map<number, number>;
      let next = edges.get(code);
      if (next === undefined) {
        next = this.nodes.length;
        this.nodes.push(new Map());
        this.outputs.push(null);
        edges.set(code, next);
      }
      node = next;
    }
    const entry = { value, length: pattern.length };
    const out = this.outputs[node];
    if (out) out.push(entry);
    else this.outputs[node] = [entry];
    this.size++;
  }

  build(): this {
    const n = this.nodes.length;
    let cap = 16;
    while (cap < n * 2) cap *= 2;
    this.keys = new Float64Array(cap).fill(-1);
    this.vals = new Int32Array(cap);
    this.mask = cap - 1;
    this.fail = new Int32Array(n);
    this.outLink = new Int32Array(n);
    this.nodes.forEach((edges, node) => {
      for (const [code, next] of edges) {
        if (node === 0) this.rootNext[code] = next;
        else this.put(node, code, next);
      }
    });
    const queue: number[] = [];
    for (const next of (this.nodes[0] as Map<number, number>).values()) queue.push(next);
    for (let q = 0; q < queue.length; q++) {
      const node = queue[q] as number;
      const f = this.fail[node] as number;
      this.outLink[node] = this.outputs[node] ? node : (this.outLink[f] as number);
      for (const [code, next] of this.nodes[node] as Map<number, number>) {
        let g = f;
        let target = this.step(g, code);
        while (g !== 0 && target === 0) {
          g = this.fail[g] as number;
          target = this.step(g, code);
        }
        this.fail[next] = target;
        queue.push(next);
      }
    }
    this.nodes.length = 0;
    this.built = true;
    return this;
  }

  private key(node: number, code: number): number {
    return node * this.classCount + (this.charClass[code] as number);
  }

  private put(node: number, code: number, next: number): void {
    const key = this.key(node, code);
    let h = Math.imul(key, 0x9e3779b1) >>> 7 & this.mask;
    while (this.keys[h] !== -1) h = (h + 1) & this.mask;
    this.keys[h] = key;
    this.vals[h] = next;
  }

  private step(node: number, code: number): number {
    if (node === 0) return this.rootNext[code] as number;
    if (this.charClass[code] === 0) return 0;
    const key = this.key(node, code);
    let h = Math.imul(key, 0x9e3779b1) >>> 7 & this.mask;
    for (;;) {
      const k = this.keys[h] as number;
      if (k === key) return this.vals[h] as number;
      if (k === -1) return 0;
      h = (h + 1) & this.mask;
    }
  }

  /** 겹치는 단어도 전부 콜백으로 넘긴다 */
  search(text: string, onMatch: (value: T, start: number, end: number) => void): void {
    if (this.size === 0) return;
    let node = 0;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (this.charClass[code] === 0) {
        node = 0;
        continue;
      }
      let next = this.step(node, code);
      while (next === 0 && node !== 0) {
        node = this.fail[node] as number;
        next = this.step(node, code);
      }
      node = next;
      for (let o = this.outLink[node] as number; o !== 0; o = this.outLink[this.fail[o] as number] as number) {
        for (const out of this.outputs[o] as Array<{ value: T; length: number }>) {
          onMatch(out.value, i + 1 - out.length, i + 1);
        }
      }
    }
  }
}
