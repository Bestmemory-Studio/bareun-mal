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
  <a href="https://www.npmjs.com/package/bareun-mal"><img src="https://img.shields.io/npm/d18m/bareun-mal?color=5aa2ff&labelColor=29292d" alt="npm downloads" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/npm/l/bareun-mal?color=5aa2ff&labelColor=29292d" alt="license" /></a>
  <a href="./src/types.ts"><img src="https://img.shields.io/badge/TypeScript-Ready-3178c6?logo=typescript&logoColor=white&labelColor=29292d" alt="TypeScript" /></a>
  <img src="https://img.shields.io/badge/dependencies-0-5aa2ff?labelColor=29292d" alt="zero dependencies" />
</p>

<p align="center">
  <a href="#-설치--installation">설치</a> ·
  <a href="#-사용법--usage">사용법</a> ·
  <a href="#-특징과-벤치마크--features--benchmark">특징</a> ·
  <a href="#-개발--development">개발</a>
</p>

---

**바른말(Bareun-mal)** 은 자모 분리, 영타 오타, 리트스피크, 특수문자, 이모지, 디스코드 이모지 코드를 이용한 우회를 차단하면서, 정상적인 단어는 오탐하지 않도록 보호합니다.

**Bareun-mal** blocks Jamo splitting, QWERTY typos, leetspeak, symbols, emojis, and Discord emoji codes while protecting normal words from false positives.

---

## 📦 설치 · Installation
```bash
npm install bareun-mal
```
---

## 🚀 사용법 · Usage

### 1. 기본 감지 · Basic Detection (`checkSync`)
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
### 2. 가리기·삭제·치환 · Mask, Remove, Replace (`mask` / `remove` / `replace`)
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
### 3. 옵션과 프리셋 · Options & Presets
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
### 4. 디스코드 봇 예시 · Discord Bot Example (`discord.js`)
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
`text.slice(start, end)`는 `word`와 같습니다.

`text.slice(start, end)` gives `word`.

### 6. 엄격 모드 · Strict Mode
`쓰레기`, `지루하다`, `콘돔`, `나치`, `BBC` 같은 단어는 일반적인 글에도 자주 나오므로, 낮은 점수를 주고 차단하지 않습니다. 이 단어들도 차단하려면 `strict: true`로 설정하세요.

Words like `쓰레기`, `지루하다`, `콘돔`, `나치` and `BBC` show up in ordinary text, so they get a low score and are not blocked. Set `strict: true` to block them too.
```js
new bareunMal().checkSync('영화가 지루하다').isProfane;                 // false (action: 'review')
new bareunMal({ strict: true }).checkSync('영화가 지루하다').isProfane; // true
```
`18`, `ss`, `sb`, `tq`, `wf`, `tr`은 메시지 전체가 그 글자일 때만 차단하므로 `18세`나 `SS501`은 통과합니다. 허용하려면 `exceptions: ['18']`처럼 지정하세요.

`18`, `ss`, `sb`, `tq`, `wf` and `tr` are blocked only when they are the whole message, so `18세` and `SS501` pass. Use `exceptions: ['18']` to allow one.

---

## ✨ 특징과 벤치마크 · Features & Benchmark

* **우회 차단:** 자모 분리(`ㅅ ㅣ ㅂ ㅏ ㄹ`), 발음 변형(`싯팔`, `시봘`), 영타 오타(`tlqkf`), 리트스피크(`시8놈`, `a$$hole`), 폭 없는 문자와 전각 문자, 이모지(`🖕`), 디스코드 이모지 코드(`:middle_finger:`, `<:fuck:123>`)
* **단어 경계:** `시 발`은 차단하고, `수뇌부 모집`과 `다시 발송`은 차단하지 않습니다.

* **Anti-Bypass:** Jamo separation (`ㅅ ㅣ ㅂ ㅏ ㄹ`), phonetic shifts (`싯팔`, `시봘`), QWERTY typos (`tlqkf`), leetspeak (`시8놈`, `a$$hole`), zero-width and full-width characters, emojis (`🖕`), and Discord emoji codes (`:middle_finger:`, `<:fuck:123>`).
* **Word boundaries:** `시 발` is blocked, `수뇌부 모집` and `다시 발송` are not.

Node 22에서 `npm run bench`를 실행한 결과입니다.<br />
`npm run bench` on Node 22:

| 입력 · Input | 1.3.2 | 현재 · current |
|---|---|---|
| 초기화 · Initialization | 505 ms | 22 ms |
| 채팅 메시지 · Chat message | 0.082 ms | 0.015 ms |
| 10,000자 · 10,000 chars | 16.0 ms | 3.2 ms |
| 50,000자 · 50,000 chars | 108 ms | 18.8 ms |

---

## 🛠 개발 · Development
```bash
npm install        # also builds dist/
npm test           # build + type check + vitest
npm run bench -- <path to an older entry file>
```

## 📄 라이선스 · License

MIT License

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:2f7fe6,100:7dbcff&height=110&section=footer" width="100%" alt="" />
</p>
