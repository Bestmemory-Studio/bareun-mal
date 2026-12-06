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
  'ㅕ': 'ㅐ', 'ㅝ': 'ㅓ',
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
  ['tlqkf', { category: 'profanity', root: '시발' }],
  ['qudtls', { category: 'profanity', root: '병신' }],
  ['wlfkf', { category: 'profanity', root: '지랄' }],
  ['torl', { category: 'profanity', root: '새끼' }],
  ['emdtls', { category: 'profanity', root: '등신' }],
  ['aksgka', { category: 'hate', root: '한남' }],
  ['zmfk', { category: 'sexual', root: '클리' }],
  ['qhwl', { category: 'sexual', root: '보지' }],
  ['wkwl', { category: 'sexual', root: '자지' }],
  ['whssk', { category: 'profanity', root: '존나' }],
  ['tqtq', { category: 'profanity', root: 'ㅅㅂ' }],
  ['qtqt', { category: 'profanity', root: 'ㅂㅅ' }],
  ['wf', { category: 'profanity', root: 'ㅈㄹ' }],
  ['tr', { category: 'profanity', root: 'ㅅㄲ' }]
]);

const EMOJI_AND_SYMBOL_SEEDS = [
  { pattern: /🖕|凸|:middle_finger(?=_tone\d)?:|:fu:/gi, category: 'profanity', root: '뻐큐' },
  { pattern: /👉\s*👌|👉\s*🕳️?|:ok_hand:\s*:point_right:|:point_right:\s*:ok_hand:/gi, category: 'sexual', root: '섹스' },
  { pattern: /🍆|:eggplant:/gi, category: 'sexual', root: '자지' },
  { pattern: /🍑|:peach:/gi, category: 'sexual', root: '보지' },
  { pattern: /💦|:sweat_drops:/gi, category: 'sexual', root: '정액' },
  { pattern: /卐|卍/g, category: 'hate', root: '나치' },
  { pattern: /<a?:[a-zA-Z0-9_]*(?:fuck|shit|bitch|dick|cock|pussy|cunt|sex|porn|nazi|sibal|byungsin)[a-zA-Z0-9_]*:\d+>/gi, category: 'profanity', root: '커스텀이모지' },
  { pattern: /:[a-zA-Z0-9_+-]*(?:fuck|shit|bitch|dick|cock|pussy|cunt|sex|porn|nazi|middle_finger)[a-zA-Z0-9_+-]*:/gi, category: 'profanity', root: '이모지코드' },
  { pattern: /(?:https?:\/\/\S+\/|\/)?[a-zA-Z0-9_.-]*(?:fuck|shit|bitch|dick|cock|pussy|cunt|middle[_-]?finger|sibal|sex|porn)[a-zA-Z0-9_.-]*\.(?:png|jpe?g|gif|webp|mp4|mov)(?:\?\S*)?/gi, category: 'profanity', root: '첨부파일/이미지' }
];

const MULTI_CHAR_REPLACEMENTS = [
  [/([ㄱ-ㅎ])H(?![a-zA-Z])/g, '$1ㅐ'],
  [/([ㄲㄸㅃㅆㅉ])[\\|](?![\\|])/g, '$1ㅣ'],
  [/_\s*[ㅣ|1!Il/\\]\s*_/g, '뻐큐'],
  [/[\/／][\\＼]/g, '시'],
  [/[\^＾]{2}\s*[ㅣ|1!Il｜¦]/g, '씨'],
  [/[\^＾]{2}\s*\/?\s*발/g, '씨발'],
  [/[\^＾]{2}\/?/g, 'ㅆ'],
  [/77/g, 'ㄲ'],
  [/[ㅣ|1!Il｜¦]\s*ㅓ/g, 'ㅐ'],
  [/[ㅣ|1!Il｜¦]\s*ㅏ/g, 'ㅐ'],
  [/ㅇl=스|ㅇㅣ=스/gi, '섹스'],
  [/ㅇㅣ-ㅣ|ㅇl-l/gi, '애'],
  [/lㅣ|1ㅣ|\|ㅣ/gi, '니'],
  [/ㅁㅣ/g, '미'],
  [/([가-힣ㄱ-ㅎㅏ-ㅣ])[!@#$%^&*_+\-=~?.,:;()[\]{}<>"'·•ㆍ]{1,}([가-힣ㄱ-ㅎㅏ-ㅣ])/g, '$1$2'],
  [/([가-힣])[0-9]+([가-힣])/g, '$1$2']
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
  'υ': 'u',
  '①': '1', '②': '2', '③': '3', '④': '4', '⑤': '5', '⑥': '6', '⑦': '7', '⑧': '8', '⑨': '9', '⑩': '10'
};

const CYRILLIC_LOOKALIKE_MAP = {
  'і': 'i', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x',
  'І': 'i', 'А': 'a', 'Е': 'e', 'О': 'o', 'Р': 'p', 'С': 'c', 'У': 'y', 'Х': 'x',
  'Σ': 'e', 'σ': 'e', 'ε': 'e', 'Ε': 'e', 'α': 'a', 'Α': 'a', 'ο': 'o', 'Ο': 'o',
  'ι': 'i', 'Ι': 'i', 'υ': 'u', 'Υ': 'u', 'κ': 'k', 'Κ': 'k', 'ν': 'v', 'Ν': 'n',
  'τ': 't', 'Τ': 't', 'ρ': 'p', 'Ρ': 'p', 'χ': 'x', 'Χ': 'x',
  'є': 'e', 'Є': 'e', 'ѕ': 's', 'Ѕ': 's', 'ј': 'j', 'Ј': 'j', 'ԁ': 'd', 'Ԁ': 'd',
  'ɡ': 'g', 'ɩ': 'i', 'Ɩ': 'i', 'ı': 'i', 'İ': 'i', 'ℓ': 'l', 'ℐ': 'i', 'ℒ': 'l'
};

const KR_VISUAL_MAP = {
  '8': '발',
  '^': 'ㅅ', '＾': 'ㅅ', '人': 'ㅅ', '入': 'ㅅ', '∧': 'ㅅ', 'Λ': 'ㅅ',
  'ㅗ': '오', '┻': '오', '┴': '오', '⊥': '오', '†': '오',
  '甘': 'ㅂ', '廿': 'ㅂ', '艹': 'ㅂ', '田': 'ㅂ', '口': 'ㅂ', '日': 'ㅂ', '目': 'ㅂ',
  '丕': 'ㅍ', '工': 'ㅍ',
  '刀': 'ㄷ', '匚': 'ㄷ', '二': 'ㄷ',
  '己': 'ㄹ', '乙': 'ㄹ', '已': 'ㄹ', '巳': 'ㄹ',
  '丁': 'ㄱ', '七': 'ㄱ', '力': 'ㄱ',
  '之': 'ㅈ', '大': 'ㅊ',
  '卜': 'ㅏ',
  '丨': 'ㅣ', '⼁': 'ㅣ', '|': 'ㅣ', '!': 'ㅣ', 'I': 'ㅣ', 'l': 'ㅣ', '¦': 'ㅣ', '｜': 'ㅣ',
  '0': 'ㅇ', 'O': 'ㅇ', 'o': 'ㅇ', '囗': 'ㅇ', '◯': 'ㅇ', '○': 'ㅇ', '●': 'ㅇ', '◎': 'ㅇ', '⭕': 'ㅇ',
  'L': 'ㄴ', 'H': 'ㅐ', 'E': 'ㅌ', 'A': 'ㅂ', 'M': 'ㅁ', 'U': 'ㅂ', 'V': 'ㅅ', 'T': 'ㅜ', 'Y': 'ㅛ', 'Z': 'ㄹ', 'S': 'ㄹ'
};

const EN_LEET_MAP = {
  '@': 'a', '4': 'a', 'α': 'a',
  '8': 'b',
  '(': 'c', '<': 'c', '¢': 'c', '©': 'c',
  '3': 'e', '€': 'e', 'є': 'e', 'Σ': 'e', 'σ': 'e',
  '6': 'g', '9': 'g',
  '#': 'h',
  '1': 'i', '!': 'i', '|': 'i', 'l': 'i',
  '0': 'o', '◯': 'o', '○': 'o',
  '$': 's', '5': 's', '§': 's',
  '7': 't', '+': 't',
  'v': 'u', 'µ': 'u',
  '2': 'z'
};

const COMBINED_VOWEL_MAP = {
  'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ',
  'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ',
  'ㅡㅣ': 'ㅢ', 'ㅣㅓ': 'ㅐ', 'ㅣㅏ': 'ㅐ', 'ㅣㅔ': 'ㅖ', 'ㅣㅐ': 'ㅒ'
};

const ASCII_FAST_REGEX = /^[\x20-\x7E\s]+$/;

function stripInvisibleAndMarks(str) {
  return str
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u180E\uFE0E\uFE0F\u20E3\u034F]/g, '')
    .replace(/[\u0300-\u036F]/g, '');
}

function stripEmojiCodes(str) {
  if (!str.includes(':')) return str;
  return str
    .replace(/<a?:[a-zA-Z0-9_]+:\d+>/g, (m) => ' '.repeat(m.length))
    .replace(/:[a-zA-Z0-9_+-]{1,32}:/g, (m) => ' '.repeat(m.length));
}

const SMALL_CAPS_MAP = {
  'ᴀ': 'a', 'ʙ': 'b', 'ᴄ': 'c', 'ᴅ': 'd', 'ᴇ': 'e', 'ꜰ': 'f', 'ɢ': 'g', 'ʜ': 'h',
  'ɪ': 'i', 'ᴊ': 'j', 'ᴋ': 'k', 'ʟ': 'l', 'ᴍ': 'm', 'ɴ': 'n', 'ᴏ': 'o', 'ᴘ': 'p',
  'ʀ': 'r', 'ꜱ': 's', 'ᴛ': 't', 'ᴜ': 'u', 'ᴠ': 'v', 'ᴡ': 'w', 'ʏ': 'y', 'ᴢ': 'z'
};

function mapMathAndEnclosedCodePoint(cp) {
  if (cp >= 0x249c && cp <= 0x24b5) return String.fromCharCode(cp - 0x249c + 97);
  if (cp >= 0x24b6 && cp <= 0x24cf) return String.fromCharCode(cp - 0x24b6 + 65);
  if (cp >= 0x24d0 && cp <= 0x24e9) return String.fromCharCode(cp - 0x24d0 + 97);
  if (cp >= 0xff01 && cp <= 0xff5e) return String.fromCharCode(cp - 0xfee0);
  if (cp >= 0x1f130 && cp <= 0x1f149) return String.fromCharCode(cp - 0x1f130 + 97);
  if (cp >= 0x1f150 && cp <= 0x1f169) return String.fromCharCode(cp - 0x1f150 + 97);
  if (cp >= 0x1f170 && cp <= 0x1f189) return String.fromCharCode(cp - 0x1f170 + 97);

  if (cp >= 0x1d400 && cp <= 0x1d6a3) {
    const offset = cp - 0x1d400;
    const block = Math.floor(offset / 26);
    const letter = offset % 26;
    return String.fromCharCode((block % 2 === 0 ? 65 : 97) + letter);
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
  if (ASCII_FAST_REGEX.test(str)) return str;
  let out = '';
  for (const ch of str) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      out += ch;
      continue;
    }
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
    if (SMALL_CAPS_MAP[ch]) {
      out += SMALL_CAPS_MAP[ch];
      continue;
    }
    if (cp > 0x2000) {
      const mapped = mapMathAndEnclosedCodePoint(cp);
      if (mapped) {
        out += mapped;
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function extractEmojiHits(str) {
  const found = [];
  for (let i = 0; i < EMOJI_AND_SYMBOL_SEEDS.length; i++) {
    const item = EMOJI_AND_SYMBOL_SEEDS[i];
    item.pattern.lastIndex = 0;
    let m;
    while ((m = item.pattern.exec(str)) !== null) {
      found.push({
        category: item.category,
        root: item.root,
        start: m.index,
        end: m.index + m[0].length
      });
    }
  }
  return found;
}

function applyMultiCharRules(str) {
  let out = str;
  for (let i = 0; i < MULTI_CHAR_REPLACEMENTS.length; i++) {
    out = out.replace(MULTI_CHAR_REPLACEMENTS[i][0], MULTI_CHAR_REPLACEMENTS[i][1]);
  }
  return out;
}

function applyCharMap(str, map) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    out += map[ch] || ch;
  }
  return out;
}

function foldDiacritics(str) {
  if (ASCII_FAST_REGEX.test(str)) return str;
  return str
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function qwertyToJamo(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    out += QWERTY_TO_KR[ch] || ch;
  }
  return out;
}

function toPhoneticJamo(jamoStr) {
  let out = '';
  for (let i = 0; i < jamoStr.length; i++) {
    const ch = jamoStr[i];
    out += PHONETIC_JAMO_MAP[ch] || ch;
  }
  return out;
}

function composeCompatibilityJamo(str) {
  if (!/[ㄱ-ㅎ]/.test(str)) return str;
  const chars = [...str];
  let out = '';
  let i = 0;

  while (i < chars.length) {
    const c1 = chars[i];
    const choIdx = CHOSUNG.indexOf(c1);

    if (choIdx !== -1 && i + 1 < chars.length) {
      let jung = chars[i + 1];
      let step = 2;

      if (i + 2 < chars.length) {
        const pair = jung + chars[i + 2];
        if (COMBINED_VOWEL_MAP[pair]) {
          jung = COMBINED_VOWEL_MAP[pair];
          step = 3;
        }
      }

      const jungIdx = JUNGSUNG.indexOf(jung);
      if (jungIdx !== -1) {
        let jongIdx = 0;
        if (i + step < chars.length) {
          const nextCh = chars[i + step];
          const afterNext = i + step + 1 < chars.length ? chars[i + step + 1] : '';
          const canBeJong = JONGSUNG.indexOf(nextCh);
          const afterIsVowel = JUNGSUNG_SET.has(afterNext);
          if (canBeJong > 0 && !afterIsVowel) {
            jongIdx = canBeJong;
            step += 1;
          }
        }
        out += String.fromCharCode(0xac00 + choIdx * 588 + jungIdx * 28 + jongIdx);
        i += step;
        continue;
      }
    }

    out += c1;
    i += 1;
  }

  return out;
}

function decomposeHangul(text) {
  let jamo = '';
  let standaloneConsonants = '';

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const code = ch.charCodeAt(0) - 0xac00;
    if (code >= 0 && code <= 11171) {
      const cho = Math.floor(code / 588);
      const jung = Math.floor((code % 588) / 28);
      const jong = code % 28;

      jamo += CHOSUNG[cho] + JUNGSUNG[jung];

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
  if (!jamoStr.includes('ㅇ')) return jamoStr;
  return jamoStr
    .replace(/([ㅏ-ㅣ])(?:ㅇ\1)+/g, '$1')
    .replace(/([ㅏ-ㅣ])ㅇ(?:ㅇ[ㅏ-ㅣ])+/g, '$1')
    .replace(/([ㅏ-ㅣ])ㅇ([ㅏ-ㅣ])/g, '$1');
}

function convertMixedHangulQwerty(str) {
  if (!/[a-zA-Z0-9]/.test(str) || !/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(str)) return str;
  return str
    .replace(/([가-힣])[a-zA-Z]([가-힣])/g, '$1$2')
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])rI/g, '$1ㅐ')
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])([rR])(?=[가-힣ㄱ-ㅎㅏ-ㅣI|1!l\s]|$)/g, '$1ㅏ')
    .replace(/([가-힣ㄱ-ㅎㅏ-ㅣ])1(?=[가-힣ㄱ-ㅎㅏ-ㅣ\s]|$)/g, '$1ㅣ')
    .replace(/si(?=[ㄱ-ㅎㅏ-ㅣ가-힣])/gi, '시')
    .replace(/\bsi\s*bal\b/gi, '시발')
    .replace(/시\s*bal\b/gi, '시발')
    .replace(/(?<![a-zA-Z])([가-힣ㄱ-ㅎㅏ-ㅣ])([a-zA-Z]{2,4})(?![a-zA-Z])/g, (full, kr, en) => {
      if (/^[I|l]+$/.test(en)) return kr + 'ㅣ'.repeat(en.length);
      if (/^bal$/i.test(en)) return kr + '발';
      return kr + qwertyToJamo(en);
    })
    .replace(/(?<![a-zA-Z])([a-zA-Z]{2,4})([가-힣ㄱ-ㅎㅏ-ㅣ])(?![a-zA-Z])/g, (_, en, kr) => qwertyToJamo(en) + kr);
}

function extractTokenSpans(text, regex) {
  const spans = [];
  regex.lastIndex = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    spans.push({ token: m[0], start: m.index, end: m.index + m[0].length });
  }
  return spans;
}

function collectSeparatedSingleSpans(tokenSpans, isTargetToken, transformFn = null) {
  const results = [];
  let buf = '';
  let start = -1;
  let end = -1;

  for (let i = 0; i < tokenSpans.length; i++) {
    const item = tokenSpans[i];
    if (item.token.length === 1 && isTargetToken(item.token)) {
      if (!buf) start = item.start;
      buf += item.token;
      end = item.end;
    } else {
      if (buf.length >= 2) {
        const word = transformFn ? transformFn(buf) : buf;
        results.push({ word, start, end });
      }
      buf = '';
      start = -1;
      end = -1;
    }
  }
  if (buf.length >= 2) {
    const word = transformFn ? transformFn(buf) : buf;
    results.push({ word, start, end });
  }
  return results;
}

function mapNormalizedSpanToSafeText(safeText, normStart, normEnd) {
  if (/[\ud800-\udbff]/.test(safeText) && stripInvisibleAndMarks(safeText) === safeText) {
    const starts = [];
    const ends = [];
    let rawPos = 0;
    for (const ch of safeText) {
      const len = normalizeCompatJamoAndWidth(ch).length;
      for (let k = 0; k < len; k++) {
        starts.push(rawPos);
        ends.push(rawPos + ch.length);
      }
      rawPos += ch.length;
    }
    if (normStart >= 0 && normStart < starts.length && normEnd > normStart) {
      return { start: starts[normStart], end: ends[Math.min(normEnd, ends.length) - 1] };
    }
  }
  const rawTokens = extractTokenSpans(safeText, /[^\s]+/g);
  if (rawTokens.length === 0) return null;
  let cursor = 0;
  let mappedStart = null;
  let mappedEnd = null;
  for (let i = 0; i < rawTokens.length; i++) {
    const t = rawTokens[i];
    const tStart = cursor;
    const tEnd = cursor + t.token.length;
    if (mappedStart === null && normStart < tEnd) {
      mappedStart = t.start + Math.max(0, normStart - tStart);
    }
    if (normEnd <= tEnd) {
      mappedEnd = t.start + Math.max(1, normEnd - tStart);
      break;
    }
    cursor = tEnd + 1;
  }
  if (mappedStart !== null && mappedEnd !== null && mappedEnd > mappedStart) {
    return { start: mappedStart, end: Math.min(safeText.length, mappedEnd) };
  }
  return null;
}

function createTextViews(rawText, preStrippedUrls = false) {
  const rawStr = String(rawText || '');
  const emojiHits = extractEmojiHits(rawStr);
  const emojiCodeStripped = stripEmojiCodes(rawStr);
  const stripped = stripInvisibleAndMarks(emojiCodeStripped);
  const normalized = normalizeCompatJamoAndWidth(stripped);
  const collapsed = normalized.replace(/([^\s])\1{2,}/g, '$1$1');
  const withoutUrls = preStrippedUrls
    ? collapsed
    : collapsed.replace(/(?:https?:\/\/|www\.)(?=[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})[a-zA-Z0-9./?&=_%-]+/gi, (m) => ' '.repeat(m.length));
  const multiMapped = applyMultiCharRules(withoutUrls);

  const withoutTimeExpressions = /\d/.test(multiMapped)
    ? multiMapped.replace(/(^|[^가-힣0-9])\d{1,2}\s*시(?=\s+(?:출발|발송|발표|시작|종료|도착|예정|부터|까지|\d{1,2}분)|$)/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length))
    : multiMapped;

  const mixedConverted = convertMixedHangulQwerty(withoutTimeExpressions);
  const visualMapped = applyCharMap(mixedConverted, KR_VISUAL_MAP)
    .replace(/([가-힣])ㅣ([가-힣])/g, '$1$2')
    .toLowerCase();
  const krMapped = composeCompatibilityJamo(visualMapped);

  const rawKrTokenSpans = extractTokenSpans(krMapped, /[a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]+/g);
  const rawKrTokens = rawKrTokenSpans.map((s) => s.token);
  const mergedSingleKrEntries = collectSeparatedSingleSpans(
    rawKrTokenSpans,
    (t) => /^[가-힣ㄱ-ㅎㅏ-ㅣ]$/.test(t),
    (s) => composeCompatibilityJamo(s)
  );

  const wordEntryMap = new Map();
  const pushWordEntry = (word, span) => {
    if (!word) return;
    let entry = wordEntryMap.get(word);
    if (!entry) {
      entry = { word, spans: [] };
      wordEntryMap.set(word, entry);
    }
    if (span) {
      const mapped = mapNormalizedSpanToSafeText(rawStr, span.start, span.end) || span;
      entry.spans.push(mapped);
    }
  };

  for (let i = 0; i < rawKrTokenSpans.length; i++) {
    pushWordEntry(rawKrTokenSpans[i].token, rawKrTokenSpans[i]);
  }
  for (let i = 0; i < mergedSingleKrEntries.length; i++) {
    pushWordEntry(mergedSingleKrEntries[i].word, mergedSingleKrEntries[i]);
  }

  const compactJamoOnly = krMapped.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
  if (compactJamoOnly && /[ㄱ-ㅎ]/.test(compactJamoOnly) && /[ㅏ-ㅣ]/.test(compactJamoOnly)) {
    const fullComposed = composeCompatibilityJamo(compactJamoOnly);
    if (fullComposed && fullComposed !== compactJamoOnly) {
      pushWordEntry(fullComposed, { start: 0, end: rawStr.length });
    }
  }

  const krWords = [...wordEntryMap.keys()];
  const krCompact = rawKrTokens.join('');
  const krNoDigits = krCompact.replace(/[0-9]/g, '');

  const krWordViews = [...wordEntryMap.values()].map(({ word: w, spans }) => {
    const cleanW = w.replace(/[0-9]/g, '');
    const dec = decomposeHangul(cleanW);
    const stretchedJamo = collapseStretchedVowels(dec.jamo);
    return {
      raw: w,
      clean: cleanW,
      spans,
      jamo: dec.jamo,
      phoneticJamo: dec.phoneticJamo,
      stretchedJamo,
      stretchedPhoneticJamo: toPhoneticJamo(stretchedJamo),
      consonants: dec.standaloneConsonants
    };
  });

  const lookalikeNormalized = applyCharMap(multiMapped, CYRILLIC_LOOKALIKE_MAP);
  const enLeetCandidate = applyCharMap(lookalikeNormalized.toLowerCase(), EN_LEET_MAP);
  const hasLatin = /[a-zA-Z]/.test(lookalikeNormalized) || /[a-z]/.test(enLeetCandidate);
  const qwertyDirectHits = [];
  let qwertyJamo = '';
  let shortQwertyConsonants = '';
  let enTokenEntries = [];
  let enTokens = [];
  let enCompact = '';

  if (hasLatin) {
    const qwertySpans = extractTokenSpans(lookalikeNormalized, /[a-zA-Z]{2,}/g);
    const qwertyTokens = qwertySpans.map((s) => s.token);

    for (let i = 0; i < qwertySpans.length; i++) {
      const sp = qwertySpans[i];
      const hit = QWERTY_DIRECT_PROFANITY.get(sp.token.toLowerCase());
      if (hit) {
        const mapped = mapNormalizedSpanToSafeText(rawStr, sp.start, sp.end) || sp;
        qwertyDirectHits.push({ ...hit, start: mapped.start, end: mapped.end });
      }
    }

    const qwertyRaw = qwertyTokens.map(qwertyToJamo).join('');
    qwertyJamo = decomposeHangul(qwertyRaw).jamo;

    const shortQwertyOnlyTokens = qwertyTokens.filter((tok) => tok.length >= 2 && tok.length <= 3 && !/^[A-Z][a-z]+$/.test(tok));
    shortQwertyConsonants = decomposeHangul(shortQwertyOnlyTokens.map(qwertyToJamo).join('')).standaloneConsonants;

    const enLowerDirect = lookalikeNormalized.toLowerCase();
    const enLeetDirect = enLeetCandidate;

    const camelSplit = lookalikeNormalized
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ');
    const enLower = camelSplit.toLowerCase();
    const enLeet = applyCharMap(enLower, EN_LEET_MAP);

    const enEntryMap = new Map();
    const addEnEntry = (tok, span) => {
      if (!tok) return;
      let entry = enEntryMap.get(tok);
      if (!entry) {
        entry = { token: tok, spans: [] };
        enEntryMap.set(tok, entry);
      }
      if (span) {
        const mapped = mapNormalizedSpanToSafeText(rawStr, span.start, span.end) || span;
        entry.spans.push(mapped);
      }
    };

    const directSpans = extractTokenSpans(enLowerDirect, /[a-z0-9]+/g);
    for (const sp of directSpans) addEnEntry(sp.token, sp);

    const directLeetSpans = extractTokenSpans(enLeetDirect, /[a-z]+/g);
    for (const sp of directLeetSpans) addEnEntry(sp.token, sp);

    const baseEnSpans = extractTokenSpans(enLower, /[a-z0-9]+/g);
    for (const sp of baseEnSpans) addEnEntry(sp.token, sp);

    const leetEnSpans = extractTokenSpans(enLeet, /[a-z]+/g);
    for (const sp of leetEnSpans) addEnEntry(sp.token, sp);

    const mergedSingleEn = collectSeparatedSingleSpans(leetEnSpans, (t) => /^[a-z]$/.test(t));
    for (const m of mergedSingleEn) addEnEntry(m.word, m);

    const singleCharCollapsedSpans = extractTokenSpans(enLeet, /(?:^|\s)[a-z](?:\s+[a-z])+(?=\s|$)/g);
    for (const sp of singleCharCollapsedSpans) {
      const collapsedTok = sp.token.replace(/\s+/g, '');
      addEnEntry(collapsedTok, sp);
    }

    const mixedEnJamoReplaced = /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(normalized)
      ? normalized
          .replace(/([a-zA-Z])[ㅓㅔ]([a-zA-Z])/g, '$1u$2')
          .replace(/([a-zA-Z])[ㅣ1]([a-zA-Z])/g, '$1i$2')
          .replace(/([a-zA-Z])[ㅋ]/g, '$1k')
          .toLowerCase()
      : '';

    if (mixedEnJamoReplaced) {
      const mixedSpans = extractTokenSpans(mixedEnJamoReplaced, /[a-z]+/g);
      for (const sp of mixedSpans) addEnEntry(sp.token, sp);
    }

    enTokenEntries = [...enEntryMap.values()];
    enTokens = [...enEntryMap.keys()];
    enCompact = enLeetDirect.replace(/[^a-z]/g, '');
  }

  const intlLower = withoutUrls.toLowerCase();
  const intlFolded = foldDiacritics(intlLower);
  const intlTokens = [
    ...new Set([
      ...intlLower.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean),
      ...intlFolded.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean)
    ])
  ];
  const intlCompact = intlLower.replace(/\s+/g, '');
  const intlFoldedCompact = intlFolded.replace(/\s+/g, '');

  return {
    raw: rawText,
    safeText: rawStr,
    emojiHits,
    qwertyDirectHits,
    krWords,
    krWordViews,
    krCompact,
    krNoDigits,
    qwertyJamo,
    qwertyConsonants: shortQwertyConsonants,
    enTokenEntries,
    enTokens,
    enCompact,
    intlTokens,
    intlCompact,
    intlFoldedCompact
  };
}

module.exports = {
  decomposeHangul,
  toPhoneticJamo,
  createTextViews
};