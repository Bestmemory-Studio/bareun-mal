<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:2f7fe6,100:7dbcff&height=200&section=header" width="100%" alt="" />
</p>

<h1 align="center">바른말</h1>

<p align="center">
  <b>한국어·영어 비속어를 빠르게 걸러내는 의존성 없는 JavaScript / TypeScript 라이브러리</b><br />
  A fast, zero-dependency profanity filter for Korean, English and multilingual text.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/bareun-mal"><b>npm</b></a> ·
  <a href="https://github.com/Bestmemory-Studio/bareun-mal/issues"><b>Issues</b></a> ·
  <a href="./CHANGELOG.md"><b>Changelog</b></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/bareun-mal"><img src="https://img.shields.io/npm/v/bareun-mal?color=5aa2ff&logo=npm&labelColor=29292d" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/bareun-mal"><img src="https://img.shields.io/npm/d18m/bareun-mal?color=5aa2ff&labelColor=29292d" alt="npm downloads" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/npm/l/bareun-mal?color=5aa2ff&labelColor=29292d" alt="license" /></a>
  <a href="./src/types.ts"><img src="https://img.shields.io/badge/TypeScript-Ready-3178c6?logo=typescript&logoColor=white&labelColor=29292d" alt="TypeScript" /></a>
  <img src="https://img.shields.io/badge/dependencies-0-5aa2ff?labelColor=29292d" alt="zero dependencies" />
</p>

---

## 목차 · Table of Contents

- [소개 · About](#소개--about)
- [시작하기 · Getting Started](#시작하기--getting-started)
- [사용법 · Usage](#사용법--usage)
- [API](#api)
- [벤치마크 · Benchmark](#벤치마크--benchmark)
- [개발 · Development](#개발--development)
- [기여하기 · Contributing](#기여하기--contributing)
- [라이선스 · License](#라이선스--license)

## 소개 · About

**바른말(Bareun-mal)** 은 자모 분리, 영타 오타, 리트스피크, 특수문자, 이모지, 디스코드 이모지 코드를 이용한 우회를 차단하면서, 정상적인 단어는 오탐하지 않도록 보호합니다.

**Bareun-mal** blocks Jamo splitting, QWERTY typos, leetspeak, symbols, emojis, and Discord emoji codes while protecting normal words from false positives.

### 주요 기능 · Features

* **우회 차단:** 자모 분리(`ㅅ ㅣ ㅂ ㅏ ㄹ`), 발음 변형(`싯팔`, `시봘`), 영타 오타(`tlqkf`), 리트스피크(`시8놈`, `a$$hole`), 폭 없는 문자와 전각 문자, 이모지(`🖕`), 디스코드 이모지 코드(`:middle_finger:`, `<:fuck:123>`)
* **단어 경계:** `시 발`은 차단하고, `수뇌부 모집`과 `다시 발송`은 차단하지 않습니다.

* **Anti-Bypass:** Jamo separation (`ㅅ ㅣ ㅂ ㅏ ㄹ`), phonetic shifts (`싯팔`, `시봘`), QWERTY typos (`tlqkf`), leetspeak (`시8놈`, `a$$hole`), zero-width and full-width characters, emojis (`🖕`), and Discord emoji codes (`:middle_finger:`, `<:fuck:123>`).
* **Word boundaries:** `시 발` is blocked, `수뇌부 모집` and `다시 발송` are not.

## 시작하기 · Getting Started

### 요구 사항 · Prerequisites

- Node.js 14 이상 · Node.js 14 or later

### 설치 · Installation

```bash
npm install bareun-mal
```

### 빠른 시작 · Quick Start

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

## 사용법 · Usage

### 가리기·삭제·치환 · Mask, Remove, Replace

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

### 옵션과 프리셋 · Options & Presets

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

### 엄격 모드 · Strict Mode

`쓰레기`, `지루하다`, `콘돔`, `나치`, `BBC` 같은 단어는 일반적인 글에도 자주 나오므로, 낮은 점수를 주고 차단하지 않습니다. 이 단어들도 차단하려면 `strict: true`로 설정하세요.

Words like `쓰레기`, `지루하다`, `콘돔`, `나치` and `BBC` show up in ordinary text, so they get a low score and are not blocked. Set `strict: true` to block them too.
```js
new bareunMal().checkSync('영화가 지루하다').isProfane;                 // false (action: 'review')
new bareunMal({ strict: true }).checkSync('영화가 지루하다').isProfane; // true
```
`tq`, `wf`, `tr`, `1818`은 메시지 전체가 그 글자일 때만 차단합니다. `18`, `ss`, `sb`는 나이, 번호, 약어로도 흔해서 `strict: true`일 때만 차단합니다. 허용하려면 `exceptions: ['tq']`처럼 지정하세요.

`tq`, `wf`, `tr` and `1818` are blocked only when they are the whole message. `18`, `ss` and `sb` are common as ages, numbers and abbreviations, so they are blocked only with `strict: true`. Use `exceptions: ['tq']` to allow one.

### 디스코드 봇 · Discord Bot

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

### TypeScript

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

## API

| 메서드 · Method | 설명 · Description |
|---|---|
| `checkSync(text)` / `check(text)` | 비속어 검사 (`check`는 Promise 반환)<br />Check a text (`check` returns a Promise) |
| `checkWithContext(userId, text)` | 사용자의 최근 메시지까지 함께 검사<br />Check with the user's recent messages |
| `getUserContext(userId)` / `clearUserContext(userId?)` | 사용자 기록 조회·삭제<br />Read or clear user history |
| `cleanSync(text, options)` / `clean(text, options)` | 검사 결과와 정리된 문장 반환<br />Return the result with the cleaned text |
| `mask(text, maskChar?)` / `remove(text)` / `replace(text, placeholder?)` | 가리기·삭제·치환<br />Mask, remove or replace |
| `addWords(category, words)` / `removeWords(category, words)` | 단어 추가·제거<br />Add or remove words |
| `addExceptions(words)` / `removeExceptions(words)` | 예외 단어 추가·제거<br />Add or remove exceptions |
| `reload(options?)` | 옵션을 적용해 사전 다시 불러오기<br />Reload the dictionary with new options |

## 벤치마크 · Benchmark

Node 22에서 `npm run bench`를 실행한 결과입니다.<br />
`npm run bench` on Node 22:

| 입력 · Input | 1.3.2 | 현재 · current |
|---|---|---|
| 초기화 · Initialization | 505 ms | 22 ms |
| 채팅 메시지 · Chat message | 0.082 ms | 0.015 ms |
| 10,000자 · 10,000 chars | 16.0 ms | 3.2 ms |
| 50,000자 · 50,000 chars | 108 ms | 18.8 ms |

## 개발 · Development

```bash
npm install        # also builds dist/
npm test           # build + type check + vitest
npm run bench -- <path to an older entry file>
```

## 기여하기 · Contributing

버그 제보와 제안은 [Issues](https://github.com/Bestmemory-Studio/bareun-mal/issues)에 남겨 주세요. Pull Request를 보내기 전에는 `npm test`가 통과하는지 확인해 주세요.

Please report bugs and ideas in [Issues](https://github.com/Bestmemory-Studio/bareun-mal/issues). Make sure `npm test` passes before opening a pull request.

## 라이선스 · License

[MIT](./LICENSE) © 2026 Bestmemory Studio

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:2f7fe6,100:7dbcff&height=110&section=footer" width="100%" alt="" />
</p>
