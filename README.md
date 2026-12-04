# bareun-mal
**Bareun-mal Profanity Filter Library**  A lightweight JavaScript and TypeScript library for detecting and filtering Korean and English profanity, slurs, and obfuscated bypass patterns. Built for clean text moderation with zero external dependencies and full TypeScript support.

## Installation
```bash
npm install bareun-mal
```

## Usage
```js
const bareunMal = require('bareun-mal');

const filter = new bareunMal();
const result = filter.checkSync('Sample text');
console.log(result);
```

## Test
```bash
node test.js
```

## License
MIT License