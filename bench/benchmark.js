// 사용법
//   npm run build && npm run bench
//   npm run bench -- <이전 버전 진입점 경로>   예) npm run bench -- ../bareun-mal-1.3.2/src/index.js
const path = require('path');

const targets = [['현재', path.join(__dirname, '..', 'dist', 'index.js')]];
if (process.argv[2]) targets.unshift(['이전', path.resolve(process.argv[2])]);

const paragraph = '대한민국의 수도는 서울특별시이며, 1948년 정부 수립 이후 정치와 경제의 중심지로 발전해 왔다. Wikipedia 문서를 참고하라. ';
const doc = (n) => {
  let out = '';
  for (let i = 0; out.length < n; i++) out += `${paragraph}(${i}) `;
  return out.slice(0, n);
};
const cases = [['채팅 한 줄', '오늘 피시방에서 8시에 만나서 시발점부터 다시 보자'], ['1,000자', doc(1000)], ['10,000자', doc(10000)], ['50,000자', doc(50000)]];
const ms = (t) => Number(process.hrtime.bigint() - t) / 1e6;

const rows = {};
for (const [name, file] of targets) {
  let t = process.hrtime.bigint();
  const Filter = require(file);
  const filter = new (Filter.default || Filter)();
  rows['초기화(모듈 로드 포함)'] = { ...rows['초기화(모듈 로드 포함)'], [name]: `${ms(t).toFixed(1)}ms` };
  for (const [label, text] of cases) {
    const runs = Math.max(5, Math.min(2000, Math.floor(400000 / text.length)));
    for (let i = 0; i < runs; i++) filter.checkSync(text);
    t = process.hrtime.bigint();
    for (let i = 0; i < runs; i++) filter.checkSync(text);
    rows[label] = { ...rows[label], [name]: `${(ms(t) / runs).toFixed(3)}ms` };
  }
}
console.table(rows);
