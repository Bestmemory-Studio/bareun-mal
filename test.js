const assert = require('assert');
const bareunMal = require('./src/index');

const filter = new bareunMal();

const cases = [
  { text: '시발', expected: true },
  { text: '병신같은 소리하네', expected: true },
  { text: 'ㅅ ㅣ ㅂ ㅏ ㄹ', expected: true },
  { text: 'tlqkf 진짜', expected: true },
  { text: 'what the fuck', expected: true },
  { text: '오늘 피시방에서 8시에 만나서 시발점부터 다시 보자', expected: false },
  { text: '청양고추랑 고추장 좀 가져와', expected: false },
  { text: '강아지 새끼 손가락', expected: false }
];

for (const { text, expected } of cases) {
  assert.strictEqual(filter.checkSync(text).isProfane, expected, `Failed for: "${text}"`);
}

assert.strictEqual(typeof filter.mask('시발'), 'string');
assert.strictEqual(typeof filter.remove('시발'), 'string');
assert.strictEqual(typeof filter.replace('시발', '***'), 'string');

console.log('All tests passed.');