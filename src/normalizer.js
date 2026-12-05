const CHOSUNG = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNGSUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const JONGSUNG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

const COMPLEX_JONG = {
  'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ',
  'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ'
};

const PHONETIC_JAMO_MAP = {
  'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ',
  'ㄸ': 'ㄷ', 'ㅌ': 'ㄷ',
  'ㅃ': 'ㅂ', 'ㅍ': 'ㅂ',
  'ㅆ': 'ㅅ',
  'ㅉ': 'ㅈ', 'ㅊ': 'ㅈ',
  'ㅔ': 'ㅐ', 'ㅒ': 'ㅐ', 'ㅖ': 'ㅐ',
  'ㅑ': 'ㅏ', 'ㅘ': 'ㅏ',
  'ㅕ': 'ㅓ', 'ㅝ': 'ㅓ',
  'ㅛ': 'ㅗ', 'ㅜ': 'ㅗ', 'ㅠ': 'ㅗ',
  'ㅟ': 'ㅣ', 'ㅢ': 'ㅣ', 'ㅡ': 'ㅣ',
  'ㅙ': 'ㅐ', 'ㅚ': 'ㅐ', 'ㅞ': 'ㅐ'
};

const CHOSUNG_SET = new Set(CHOSUNG);
const JUNGSUNG_SET = new Set(JUNGSUNG);

const CHOSEONG_TO_COMPAT = {
  '\u1100': 'ㄱ', '\u1101': 'ㄲ', '\u1102': 'ㄴ', '\u1103': 'ㄷ', '\u1104': 'ㄸ',
  '\u1105': 'ㄹ', '\u1106': 'ㅁ', '\u1107': 'ㅂ', '\u1108': 'ㅃ', '\u1109': 'ㅅ',
  '\u110A': 'ㅆ', '\u110B': 'ㅇ', '\u110C': 'ㅈ', '\u110D': 'ㅉ', '\u110E': 'ㅊ',
  '\u110F': 'ㅋ', '\u1110': 'ㅌ', '\u1111': 'ㅍ', '\u1112': 'ㅎ'
};

const JUNGSEONG_TO_COMPAT = {
  '\u1161': 'ㅏ', '\u1162': 'ㅐ', '\u1163': 'ㅑ', '\u1164': 'ㅒ', '\u1165': 'ㅓ',
  '\u1166': 'ㅔ', '\u1167': 'ㅕ', '\u1168': 'ㅖ', '\u1169': 'ㅗ', '\u116A': 'ㅘ',
  '\u116B': 'ㅙ', '\u116C': 'ㅚ', '\u116D': 'ㅛ', '\u116E': 'ㅜ', '\u116F': 'ㅝ',
  '\u1170': 'ㅞ', '\u1171': 'ㅟ', '\u1172': 'ㅠ', '\u1173': 'ㅡ', '\u1174': 'ㅢ',
  '\u1175': 'ㅣ'
};

const JONGSEONG_TO_COMPAT = {
  '\u11A8': 'ㄱ', '\u11A9': 'ㄲ', '\u11AA': 'ㄱㅅ', '\u11AB': 'ㄴ', '\u11AC': 'ㄴㅈ',
  '\u11AD': 'ㄴㅎ', '\u11AE': 'ㄷ', '\u11AF': 'ㄹ', '\u11B0': 'ㄹㄱ', '\u11B1': 'ㄹㅁ',
  '\u11B2': 'ㄹㅂ', '\u11B3': 'ㄹㅅ', '\u11B4': 'ㄹㅌ', '\u11B5': 'ㄹㅍ', '\u11B6': 'ㄹㅎ',
  '\u11B7': 'ㅁ', '\u11B8': 'ㅂ', '\u11B9': 'ㅂㅅ', '\u11BA': 'ㅅ', '\u11BB': 'ㅆ',
  '\u11BC': 'ㅇ', '\u11BD': 'ㅈ', '\u11BE': 'ㅊ', '\u11BF': 'ㅋ', '\u11C0': 'ㅌ',
  '\u11C1': 'ㅍ', '\u11C2': 'ㅎ'
};

const QWERTY_TO_KR = {
  q: 'ㅂ', Q: 'ㅃ', w: 'ㅈ', W: 'ㅉ', e: 'ㄷ', E: 'ㄸ', r: 'ㄱ', R: 'ㄲ', t: 'ㅅ', T: 'ㅆ',
  y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', O: 'ㅒ', p: 'ㅔ', P: 'ㅖ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ'
};

const QWERTY_DIRECT_PROFANITY = new Map([
  ['tlqkf', { category: 'profanity', root: '시발(한영타)' }],
  ['qudtls', { category: 'profanity', root: '병신(한영타)' }],
  ['wlfkf', { category: 'profanity', root: '지랄(한영타)' }],
  ['torl', { category: 'profanity', root: '새끼(한영타)' }],
  ['emdtls', { category: 'profanity', root: '등신(한영타)' }],
  ['aksgka', { category: 'hate', root: '한남(한영타)' }],
  ['zmfk', { category: 'sexual', root: '클리(한영타)' }],
  ['qhwl', { category: 'sexual', root: '보지(한영타)' }],
  ['wkwl', { category: 'sexual', root: '자지(한영타)' }],
  ['whssk', { category: 'profanity', root: '존나(한영타)' }],
  ['tqtq', { category: 'profanity', root: 'ㅅㅂ(한영타)' }],
  ['qtqt', { category: 'profanity', root: 'ㅂㅅ(한영타)' }],
  ['wf', { category: 'profanity', root: 'ㅈㄹ(한영타)' }],
  ['tr', { category: 'profanity', root: 'ㅅㄲ(한영타)' }]
]);

const EMOJI_AND_SYMBOL_SEEDS = [
  { pattern: /🖕|凸/g, category: 'profanity', root: '뻐큐(이모지/기호)' },
  { pattern: /👉\s*👌|👉\s*🕳️?/g, category: 'sexual', root: '섹스(이모지)' },
  { pattern: /🍆/g, category: 'sexual', root: '자지(이모지)' },
  { pattern: /🍑/g, category: 'sexual', root: '보지(이모지)' },
  { pattern: /💦/g, category: 'sexual', root: '정액(이모지)' },
  { pattern: /卐|卍/g, category: 'hate', root: '나치(심볼)' }
];

const MULTI_CHAR_REPLACEMENTS = [
  [/_\s*[ㅣ|1!Il/\\]\s*_/g, '뻐큐'],
  [/[\/／][\\＼]/g, '시'],
  [/[\^＾]{2}\s*[ㅣ|1!Il｜¦]/g, '씨'],
  [/[\^＾]{2}\s*\/?\s*발/g, '씨발'],
  [/[\^＾]{2}\/?/g, 'ㅆ'],
  [/77/g, 'ㄲ'],
  [/ㅇl=스|ㅇㅣ=스/gi, '섹스'],
  [/ㅇㅣ-ㅣ|ㅇl-l/gi, '애'],
  [/lㅣ|1ㅣ|\|ㅣ/gi, '니'],
  [/ㅁㅣ/g, '미'],
  [/([가-힣ㄱ-ㅎㅏ-ㅣ])[!@#$%^&*_+\-=~?.,:;]{2,}([가-힣ㄱ-ㅎㅏ-ㅣ])/g, '$1$2'],
  [/([가-힣])[0-79]+([가-힣])/g, '$1$2']
];

const UNICODE_STYLIZED_MAP = {
  '🅰': 'a', '🅱': 'b', '🅲': 'c', '🅳': 'd', '🅴': 'e', '🅵': 'f', '🅶': 'g',
  '🅷': 'h', '🅸': 'i', '🅹': 'j', '🅺': 'k', '🅻': 'l', '🅼': 'm', '🅽': 'n',
  '🅾': 'o', '🅿': 'p', '🆀': 'q', '🆁': 'r', '🆂': 's', '🆃': 't', '🆄': 'u',
  '🆅': 'v', '🆆': 'w', '🆇': 'x', '🆈': 'y', '🆉': 'z',
  '🇦': 'a', '🇧': 'b', '🇨': 'c', '🇩': 'd', '🇪': 'e', '🇫': 'f', '🇬': 'g',
  '🇭': 'h', '🇮': 'i', '🇯': 'j', '🇰': 'k', '🇱': 'l', '🇲': 'm', '🇳': 'n',
  '🇴': 'o', '🇵': 'p', '🇶': 'q', '🇷': 'r', '🇸': 's', '🇹': 't', '🇺': 'u',
  '🇻': 'v', '🇼': 'w', '🇽': 'x', '🇾': 'y', '🇿': 'z',
  'ℹ': 'i', '🔞': '18',
  'ᶠ': 'f', 'ᵘ': 'u', 'ᶜ': 'c', 'ᵏ': 'k', 'ˢ': 's', 'ʰ': 'h', 'ⁱ': 'i', 'ᵗ': 't',
  'ᵇ': 'b', 'ᵃ': 'a', 'ᵒ': 'o', 'ˡ': 'l', 'ᵉ': 'e', 'ⁿ': 'n', 'ᵍ': 'g', 'ʳ': 'r',
  'υ': 'u', 'і': 'i', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x',
  '①': '1', '②': '2', '③': '3', '④': '4', '⑤': '5', '⑥': '6', '⑦': '7', '⑧': '8', '⑨': '9', '⑩': '10'
};

const KR_VISUAL_MAP = {
  '8': '발',
  '^': 'ㅅ', '＾': 'ㅅ', '人': 'ㅅ', '∧': 'ㅅ', 'Λ': 'ㅅ',
  'ㅗ': '오', '┻': '오', '┴': '오', '⊥': '오', '†': '오',
  '甘': 'ㅂ', '廿': 'ㅂ', '田': 'ㅂ', '口': 'ㅂ', '日': 'ㅂ', '目': 'ㅂ',
  '己': 'ㄹ', '乙': 'ㄹ', '已': 'ㄹ', '巳': 'ㄹ',
  '匚': 'ㄷ',
  '卜': 'ㅏ', '丨': 'ㅏ', '⼁': 'ㅏ',
  '|': 'ㅣ', '!': 'ㅣ', 'I': 'ㅣ', 'l': 'ㅣ', '¦': 'ㅣ', '｜': 'ㅣ',
  '0': 'ㅇ', 'O': 'ㅇ', 'o': 'ㅇ', '◯': 'ㅇ', '○': 'ㅇ', '●': 'ㅇ', '◎': 'ㅇ', '⭕': 'ㅇ'
};

const EN_LEET_MAP = {
  '@': 'a', '4': 'a', 'α': 'a',
  '8': 'b',
  '(': 'c', '<': 'c', '¢': 'c', '©': 'c',
  '3': 'e', '€': 'e', 'є': 'e',
  '6': 'g', '9': 'g',
  '#': 'h',
  '1': 'i', '!': 'i', '|': 'i', 'l': 'i',
  '0': 'o', '◯': 'o', '○': 'o',
  '$': 's', '5': 's', '§': 's',
  '7': 't', '+': 't',
  'v': 'u', 'µ': 'u',
  '2': 'z'
};

function stripInvisibleAndMarks(str) {
  return str
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u180E\uFE0E\uFE0F\u20E3\u034F]/g, '')
    .replace(/[\u0300-\u036F]/g, '');
}

function stripEmojiCodes(str) {
  return str
    .replace(/<a?:[a-zA-Z0-9_]+:\d+>/g, '')
    .replace(/:[a-zA-Z0-9_+-]{1,32}:/g, '');
}

function mapMathAndEnclosedCodePoint(cp) {
  if (cp >= 0x249c && cp <= 0x24b5) return String.fromCharCode(cp - 0x249c + 97);
  if (cp >= 0x24b6 && cp <= 0x24cf) return String.fromCharCode(cp - 0x24b6 + 65);
  if (cp >= 0x24d0 && cp <= 0x24e9) return String.fromCharCode(cp - 0x24d0 + 97);
  if (cp >= 0xff01 && cp <= 0xff5e) return String.fromCharCode(cp - 0xfee0);

  const mathRanges = [
    [0x1d400, 0x1d419, 65], [0x1d41a, 0x1d433, 97],
    [0x1d434, 0x1d44d, 65], [0x1d44e, 0x1d467, 97],
    [0x1d468, 0x1d481, 65], [0x1d482, 0x1d49b, 97],
    [0x1d49c, 0x1d4b5, 65], [0x1d4b6, 0x1d4cf, 97],
    [0x1d4d0, 0x1d4e9, 65], [0x1d4ea, 0x1d503, 97],
    [0x1d504, 0x1d51d, 65], [0x1d51e, 0x1d537, 97],
    [0x1d538, 0x1d551, 65], [0x1d552, 0x1d56b, 97],
    [0x1d56c, 0x1d585, 65], [0x1d586, 0x1d59f, 97],
    [0x1d5a0, 0x1d5b9, 65], [0x1d5ba, 0x1d5d3, 97],
    [0x1d5d4, 0x1d5ed, 65], [0x1d5ee, 0x1d607, 97],
    [0x1d608, 0x1d621, 65], [0x1d622, 0x1d63b, 97],
    [0x1d63c, 0x1d655, 65], [0x1d656, 0x1d66f, 97],
    [0x1d670, 0x1d689, 65], [0x1d68a, 0x1d6a3, 97]
  ];
  for (const [start, end, base] of mathRanges) {
    if (cp >= start && cp <= end) {
      return String.fromCharCode(cp - start + base);
    }
  }
  const mathExceptions = {
    0x212c: 'B', 0x2130: 'E', 0x2131: 'F', 0x210b: 'H', 0x2110: 'I',
    0x2112: 'L', 0x2133: 'M', 0x211b: 'R', 0x212f: 'e', 0x210a: 'g',
    0x2134: 'o', 0x2102: 'C', 0x210d: 'H', 0x2115: 'N', 0x2119: 'P',
    0x211a: 'Q', 0x211d: 'R', 0x2124: 'Z', 0x212d: 'C', 0x210c: 'H',
    0x2111: 'I', 0x211c: 'R', 0x2128: 'Z'
  };
  return mathExceptions[cp] || null;
}

function normalizeCompatJamoAndWidth(str) {
  let out = '';
  for (const ch of str) {
    if (UNICODE_STYLIZED_MAP[ch]) {
      out += UNICODE_STYLIZED_MAP[ch];
      continue;
    }
    if (CHOSEONG_TO_COMPAT[ch]) {
      out += CHOSEONG_TO_COMPAT[ch];
      continue;
    }
    if (JUNGSEONG_TO_COMPAT[ch]) {
      out += JUNGSEONG_TO_COMPAT[ch];
      continue;
    }
    if (JONGSEONG_TO_COMPAT[ch]) {
      out += JONGSEONG_TO_COMPAT[ch];
      continue;
    }
    const cp = ch.codePointAt(0);
    const mapped = mapMathAndEnclosedCodePoint(cp);
    if (mapped) {
      out += mapped;
      continue;
    }
    out += ch;
  }
  return out;
}

function extractEmojiHits(str) {
  const found = [];
  for (const item of EMOJI_AND_SYMBOL_SEEDS) {
    if (item.pattern.test(str)) {
      found.push({ category: item.category, root: item.root });
    }
  }
  return found;
}

function applyMultiCharRules(str) {
  let out = str;
  for (const [regex, replacement] of MULTI_CHAR_REPLACEMENTS) {
    out = out.replace(regex, replacement);
  }
  return out;
}

function applyCharMap(str, map) {
  let out = '';
  for (const ch of str) {
    out += map[ch] || ch;
  }
  return out;
}

function qwertyToJamo(text) {
  let out = '';
  for (const ch of text) {
    out += QWERTY_TO_KR[ch] || ch;
  }
  return out;
}

function toPhoneticJamo(jamoStr) {
  let out = '';
  for (const ch of jamoStr) {
    out += PHONETIC_JAMO_MAP[ch] || ch;
  }
  return out;
}

function decomposeHangul(text) {
  let jamo = '';
  let standaloneConsonants = '';

  for (const ch of text) {
    const code = ch.charCodeAt(0) - 0xac00;
    if (code >= 0 && code <= 11171) {
      const cho = Math.floor(code / 588);
      const jung = Math.floor((code % 588) / 28);
      const jong = code % 28;

      const c = CHOSUNG[cho];
      jamo += c + JUNGSUNG[jung];

      if (jong > 0) {
        const j = JONGSUNG[jong];
        jamo += COMPLEX_JONG[j] || j;
      }
    } else if (COMPLEX_JONG[ch]) {
      const expanded = COMPLEX_JONG[ch];
      jamo += expanded;
      standaloneConsonants += expanded;
    } else if (CHOSUNG_SET.has(ch)) {
      jamo += ch;
      standaloneConsonants += ch;
    } else if (JUNGSUNG_SET.has(ch)) {
      jamo += ch;
    } else {
      jamo += ch;
    }
  }

  return { jamo, standaloneConsonants, phoneticJamo: toPhoneticJamo(jamo) };
}

function collapseStretchedVowels(jamoStr) {
  return jamoStr
    .replace(/([ㅏ-ㅣ])(?:ㅇ\1)+/g, '$1')
    .replace(/([ㅏ-ㅣ])ㅇ(?:ㅇ[ㅏ-ㅣ])+/g, '$1');
}

function convertMixedHangulQwerty(str) {
  return str
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])rI/g, '$1ㅐ')
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])([rR])(?=[가-힣ㄱ-ㅎㅏ-ㅣI|1!l\s]|$)/g, '$1ㅏ')
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])1(?=[가-힣ㄱ-ㅎㅏ-ㅣ\s]|$)/g, '$1ㅣ')
    .replace(/si(?=[ㄱ-ㅎㅏ-ㅣ가-힣])/gi, '시')
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])([a-zA-Z]{2,4})/g, (full, kr, en) => {
      if (/^[I|l]+$/.test(en)) return kr + 'ㅣ'.repeat(en.length);
      return kr + qwertyToJamo(en);
    })
    .replace(/([a-zA-Z]{2,4})([가-힣ㄱ-ㅎㅏ-ㅣ])/g, (_, en, kr) => qwertyToJamo(en) + kr);
}

function createTextViews(rawText, preStrippedUrls = false) {
  const rawStr = String(rawText || '');
  const emojiHits = extractEmojiHits(rawStr);
  const emojiCodeStripped = stripEmojiCodes(rawStr);
  const stripped = stripInvisibleAndMarks(emojiCodeStripped);
  const normalized = normalizeCompatJamoAndWidth(stripped);
  const collapsed = normalized.replace(/([^\s])\1{2,}/g, '$1$1');
  const withoutUrls = preStrippedUrls ? collapsed : collapsed.replace(/https?:\/\/\S+|www\.\S+/gi, ' ');
  const multiMapped = applyMultiCharRules(withoutUrls);

  const withoutTimeExpressions = multiMapped.replace(/(^|[^가-힣0-9])\d{1,2}\s*시(?=\s+(?:출발|발송|발표|시작|종료|도착|예정|부터|까지|\d{1,2}분)|$)/g, '$1 ');

  const mixedConverted = convertMixedHangulQwerty(withoutTimeExpressions);
  const krMapped = applyCharMap(mixedConverted, KR_VISUAL_MAP).toLowerCase();

  const krWords = krMapped
    .replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const krCompact = krWords.join('');
  const krNoDigits = krCompact.replace(/[0-9]/g, '');

  const krWordViews = krWords.map((w) => {
    const cleanW = w.replace(/[0-9]/g, '');
    const dec = decomposeHangul(cleanW);
    return {
      raw: w,
      clean: cleanW,
      jamo: dec.jamo,
      phoneticJamo: dec.phoneticJamo,
      stretchedJamo: collapseStretchedVowels(dec.jamo),
      consonants: dec.standaloneConsonants
    };
  });

  const { jamo, standaloneConsonants, phoneticJamo } = decomposeHangul(krNoDigits);
  const stretchedJamo = collapseStretchedVowels(jamo);

  const qwertyTokens = multiMapped
    .replace(/[^a-zA-Z\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 2);

  const qwertyDirectHits = [];
  for (const tok of qwertyTokens) {
    const hit = QWERTY_DIRECT_PROFANITY.get(tok.toLowerCase());
    if (hit) qwertyDirectHits.push(hit);
  }

  const qwertyRaw = qwertyTokens.map(qwertyToJamo).join('');
  const qwertyDecomposed = decomposeHangul(qwertyRaw);

  const shortQwertyOnlyTokens = qwertyTokens.filter((tok) => tok.length >= 2 && tok.length <= 3 && !/^[A-Z][a-z]+$/.test(tok));
  const shortQwertyConsonants = decomposeHangul(shortQwertyOnlyTokens.map(qwertyToJamo).join('')).standaloneConsonants;

  const camelSplit = multiMapped
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ');
  const enLower = camelSplit.toLowerCase();
  const enLeet = applyCharMap(enLower, EN_LEET_MAP);
  const enTokens = [
    ...new Set([
      ...enLower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean),
      ...enLeet.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean)
    ])
  ];
  const enCompact = enLeet.replace(/[^a-z]/g, '');

  const mixedEnJamoReplaced = normalized
    .replace(/([a-zA-Z])[ㅓㅔ]([a-zA-Z])/g, '$1u$2')
    .replace(/([a-zA-Z])[ㅣ1]([a-zA-Z])/g, '$1i$2')
    .replace(/([a-zA-Z])[ㅋ]/g, '$1k')
    .toLowerCase();
  const mixedEnTokens = mixedEnJamoReplaced.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);

  return {
    raw: rawText,
    emojiHits,
    qwertyDirectHits,
    krWords,
    krWordViews,
    krCompact,
    krNoDigits,
    jamo,
    phoneticJamo,
    stretchedJamo,
    standaloneConsonants,
    qwertyJamo: qwertyDecomposed.jamo,
    qwertyConsonants: shortQwertyConsonants,
    enTokens: [...new Set([...enTokens, ...mixedEnTokens])],
    enCompact
  };
}

module.exports = {
  decomposeHangul,
  toPhoneticJamo,
  createTextViews
};