<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:2f7fe6,100:7dbcff&height=200&section=header" width="100%" alt="" />
</p>

<h1 align="center">바른말</h1>

<p align="center">
  <b>한국어·영어 비속어를 빠르게 걸러내는 의존성 없는 JavaScript / TypeScript 라이브러리</b><br />
  A fast, zero-dependency profanity filter for Korean, English and multilingual text.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/bareun-mal"><img src="https://img.shields.io/npm/v/bareun-mal?color=5aa2ff&logo=npm&labelColor=29292d" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/bareun-mal"><img src="https://img.shields.io/npm/dm/bareun-mal?color=5aa2ff&labelColor=29292d" alt="npm downloads" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/npm/l/bareun-mal?color=5aa2ff&labelColor=29292d" alt="license" /></a>
  <a href="./src/types.ts"><img src="https://img.shields.io/badge/TypeScript-Ready-3178c6?logo=typescript&logoColor=white&labelColor=29292d" alt="TypeScript" /></a>
  <img src="https://img.shields.io/badge/dependencies-0-5aa2ff?labelColor=29292d" alt="zero dependencies" />
</p>

<p align="center">
  <a href="#-installation">설치</a> ·
  <a href="#-simple-usage">사용법</a> ·
  <a href="#-features--benchmark">특징</a> ·
  <a href="#-development">개발</a>
</p>

---

**Bareun-mal (바른말)** blocks Jamo splitting, QWERTY typos, leetspeak, symbols, emojis, and Discord emoji codes while protecting normal words from false positives.

---

## 📦 Installation
```bash
npm install bareun-mal
```
---

## 🚀 Simple Usage

### 1. Basic Detection (`checkSync`)
```js
const bareunMal = require('bareun-mal');

const filter = new bareunMal();

// Profanity & bypass detection
console.log(filter.checkSync('에라이 싯팔 진짜'));
// -> { isProfane: true, action: 'block', score: 0.95, categories: ['profanity'], hits: [...] }

console.log(filter.checkSync('tlqkf :middle_finger:'));
// -> { isProfane: true, action: 'block', score: 0.95, categories: ['profanity'], hits: [...] }

// Normal words are safe (no false positives)
console.log(filter.checkSync('오늘 피시방에서 8시에 만나서 시발점부터 다시 보자'));
// -> { isProfane: false, action: 'allow', score: 0, categories: [], hits: [] }
```
### 2. Mask, Remove, or Replace (`mask` / `remove` / `replace`)
```js
const text = '에라이 싯팔 진짜 뭐하는 짓이야';

// Mask with '*'
filter.mask(text);
// -> '에라이 ** 진짜 뭐하는 짓이야'

// Remove profane parts
filter.remove(text);
// -> '에라이 진짜 뭐하는 짓이야'

// Replace with placeholder
filter.replace(text);
// -> '에라이 [고운말] 진짜 뭐하는 짓이야'

filter.replace(text, '***');
// -> '에라이 *** 진짜 뭐하는 짓이야'
```
### 3. Options & Presets
```js
const filter = new bareunMal({
  preset: 'ko-en', // 'full' (8 languages) | 'ko-en' (Korean + English) | 'ko-only'
  threshold: 0.7,
  customWords: { slang: ['추가비속어'] },
  exceptions: ['허용할단어']
});

// Add words or exceptions dynamically
filter.addWords('profanity', ['새욕설']);
filter.addExceptions(['예외단어']);
```
### 4. Discord Bot Example (`discord.js`)
```js
const { Client, GatewayIntentBits } = require('discord.js');
const bareunMal = require('bareun-mal');

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
 });
const filter = new bareunMal({ preset: 'ko-en' });

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const result = filter.checkSync(message.content);
    if (result.isProfane) {
      await message.delete();
      await message.channel.send(`${message.author}, 바른 말을 사용해 주세요!`);
    }
});
```
### 5. TypeScript
```ts
import bareunMal, { type FilterOptions, type FilterResult } from 'bareun-mal';

const options: FilterOptions = { preset: 'ko-en' };
const filter = new bareunMal(options);
const result: FilterResult = filter.checkSync('야 시1발 뭐해');

result.isProfane; // true
result.masked;    // '야 *** 뭐해'
result.matches;   // [{ word: '시1발', root: '시발', category: 'profanity', start: 2, end: 5, ... }]
```
`text.slice(start, end)` gives `word`.

### 6. Strict mode
Words like `쓰레기`, `지루하다`, `콘돔`, `나치` and `BBC` show up in ordinary text, so they get a low score and are not blocked. Set `strict: true` to block them too.
```js
new bareunMal().checkSync('영화가 지루하다').isProfane;                 // false (action: 'review')
new bareunMal({ strict: true }).checkSync('영화가 지루하다').isProfane; // true
```
`18`, `ss`, `sb`, `tq`, `wf` and `tr` are blocked only when they are the whole message, so `18세` and `SS501` pass. Use `exceptions: ['18']` to allow one.

---

## ✨ Features & Benchmark

* **Anti-Bypass:** Jamo separation (`ㅅ ㅣ ㅂ ㅏ ㄹ`), phonetic shifts (`싯팔`, `시봘`), QWERTY typos (`tlqkf`), leetspeak (`시8놈`, `a$$hole`), zero-width and full-width characters, emojis (`🖕`), and Discord emoji codes (`:middle_finger:`, `<:fuck:123>`).
* **Word boundaries:** `시 발` is blocked, `수뇌부 모집` and `다시 발송` are not.

`npm run bench` on Node 22:

| Input | 1.3.2 | current |
|---|---|---|
| Initialization | 505 ms | 22 ms |
| Chat message | 0.082 ms | 0.015 ms |
| 10,000 chars | 16.0 ms | 3.2 ms |
| 50,000 chars | 108 ms | 18.8 ms |

---

## 🛠 Development
```bash
npm install        # also builds dist/
npm test           # build + type check + vitest
npm run bench -- <path to an older entry file>
```

## 📄 License

MIT License

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:2f7fe6,100:7dbcff&height=110&section=footer" width="100%" alt="" />
</p>
