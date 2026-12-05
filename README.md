# bareun-mal

[![npm version](https://img.shields.io/npm/v/bareun-mal.svg)](https://www.npmjs.com/package/bareun-mal)
[![npm downloads](https://img.shields.io/npm/dm/bareun-mal.svg)](https://www.npmjs.com/package/bareun-mal)
[![license](https://img.shields.io/npm/l/bareun-mal.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](./index.d.ts)

**Bareun-mal (바른말)** is a fast, zero-dependency JavaScript & TypeScript profanity filter library built for Korean, English, and multilingual text moderation. It blocks Jamo splitting, QWERTY typos, leetspeak, symbols, emojis, and Discord emoji codes while protecting normal words from false positives.

---

## Installation
```bash
npm install bareun-mal
```
---

## Simple Usage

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
```js
import bareunMal, { FilterResult, CleanResult } from 'bareun-mal';

const filter = new bareunMal({ preset: 'ko-en' });
const check: FilterResult = filter.checkSync('tlqkf');
const clean: CleanResult = filter.cleanSync('tlqkf', { mode: 'mask' });
```
---

## Features & Benchmark

* **Anti-Bypass:** Jamo separation (`ㅅ ㅣ ㅂ ㅏ ㄹ`), phonetic shifts (`싯팔`, `시봘`), QWERTY typos (`tlqkf`), leetspeak (`시8놈`, `a$$hole`), control characters, emojis (`🖕`), and Discord emoji codes (`:middle_finger:`, `<:fuck:123>`).
* **Accuracy & Speed:** `100.00%` passed on 1,564 test cases (`~26,000 ops/sec`, `0` external dependencies).

---

## Test
```bash
npm run build:dict
npm test
```

## License

MIT License