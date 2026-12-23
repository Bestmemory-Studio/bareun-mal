// tsc만 쓰면 require('bareun-mal')이 클래스가 아니라 { default }가 돼서 진입점을 따로 만든다.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', root], { stdio: 'inherit' });

const files = {
  'index.js': `'use strict';
const { bareunMal } = require('./lib/index.js');

module.exports = bareunMal;
module.exports.default = bareunMal;
module.exports.bareunMal = bareunMal;
`,
  'index.mjs': `import bareunMal from './index.js';

export default bareunMal;
export { bareunMal };
`,
  'index.d.ts': `export * from './lib/types';
export { bareunMal, bareunMal as default } from './lib/index';
`,
  'index.d.mts': `export * from './lib/types.js';
export { bareunMal, bareunMal as default } from './lib/index.js';
`
};
for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dist, name), content, 'utf8');
console.log('Build complete: dist/');
