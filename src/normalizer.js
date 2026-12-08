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
  ['tqkf', { category: 'profanity', root: '시발' }],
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
  [/(?<![A-Za-z])L[Il1|]\s*OH(?![A-Za-z])\s*(?=[가-힣])/gi, '니애'],
  [/(?<![A-Za-z])L[Il1|](?=[애에])/g, '니'],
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
  'ѕ': 's', 'Ѕ': 's', 'ј': 'j', 'Ј': 'j', 'һ': 'h', 'Һ': 'h', 'к': 'k', 'К': 'k',
  'м': 'm', 'М': 'm', 'н': 'h', 'Н': 'h', 'т': 't', 'Т': 't', 'в': 'b', 'В': 'b',
  'ё': 'e', 'Ё': 'e', 'ԁ': 'd', 'ԛ': 'q', 'ԝ': 'w', 'ѵ': 'v', 'ӏ': 'i', 'Ӏ': 'i', 'ѡ': 'w',
  // 그리스 문자 (Σ는 E처럼 보여서 e로 읽는다)
  'Α': 'a', 'Β': 'b', 'Ε': 'e', 'Ζ': 'z', 'Η': 'h', 'Ι': 'i', 'Κ': 'k', 'Μ': 'm',
  'Ν': 'n', 'Ο': 'o', 'Ρ': 'p', 'Τ': 't', 'Υ': 'y', 'Χ': 'x', 'Σ': 'e', 'σ': 'e',
  'α': 'a', 'β': 'b', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ο': 'o', 'ρ': 'p', 'τ': 't',
  'υ': 'u', 'χ': 'x', 'ν': 'v', 'ϲ': 'c', 'Ϲ': 'c', 'ƒ': 'f', 'Ϝ': 'f', 'ı': 'i',
  'є': 'e', 'Є': 'e', 'Ԁ': 'd', 'ɡ': 'g', 'ɩ': 'i', 'Ɩ': 'i', 'İ': 'i', 'ℓ': 'l', 'ℐ': 'i', 'ℒ': 'l'
};

// 악센트가 붙은 라틴 글자(fúck, shít), 윗첨자·아랫첨자 글자, 영문처럼 보이는 일부 글자를 기본 글자로 접는다.
// 한 글자를 한 글자로만 바꾸므로 마스킹 위치가 변하지 않는다.
(function extendLatinLookalikes(map) {
  for (const [lo, hi] of [[0xc0, 0x24f], [0x1e00, 0x1eff]]) {
    for (let cp = lo; cp <= hi; cp++) {
      const ch = String.fromCharCode(cp);
      if (map[ch]) continue;
      const nfd = ch.normalize('NFD');
      if (/^[A-Za-z][\u0300-\u036f]+$/.test(nfd)) map[ch] = nfd[0].toLowerCase();
    }
  }
  const extra = {
    'ø': 'o', 'Ø': 'o', 'đ': 'd', 'Đ': 'd', 'ð': 'd', 'ħ': 'h', 'Ħ': 'h', 'ł': 'l', 'Ł': 'l',
    'ß': 'b', 'ƿ': 'p', 'ŋ': 'n', 'ɑ': 'a',
    'ц': 'u', 'Ц': 'u', 'ш': 'w', 'Ш': 'w', 'я': 'r', 'Я': 'r', 'п': 'n', 'П': 'n',
    'ω': 'w', 'Ω': 'w', 'η': 'n'
  };
  const sup = 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖ\u0000ʳˢᵗᵘᵛʷˣʸᶻ';
  for (let i = 0; i < sup.length; i++) if (sup[i] !== '\u0000') extra[sup[i]] = String.fromCharCode(97 + i);
  const sub = { 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't' };
  Object.assign(extra, sub);
  for (const k of Object.keys(extra)) if (!map[k]) map[k] = extra[k];
})(CYRILLIC_LOOKALIKE_MAP);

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
  '0': 'ㅇ', 'O': 'ㅇ', 'o': 'ㅇ', '囗': 'ㅇ', '◯': 'ㅇ', '○': 'ㅇ', '●': 'ㅇ', '◎': 'ㅇ', '⭕': 'ㅇ'
};

// 영문 대문자를 한글 자모 모양으로 읽는 규칙. 한글/자모/한자 모양 글자에 붙어 있을 때만 적용한다.
// (AV, UV, NAVER, HAVE 같은 영어 대문자 단어가 오탐되지 않도록)
const KR_VISUAL_UPPER_MAP = {
  'L': 'ㄴ', 'H': 'ㅐ', 'E': 'ㅌ', 'A': 'ㅂ', 'M': 'ㅁ', 'U': 'ㅂ', 'V': 'ㅅ', 'T': 'ㅜ', 'Y': 'ㅛ', 'Z': 'ㄹ', 'S': 'ㄹ'
};
const KR_VISUAL_UPPER_CONTEXT_RE = /(?<=[가-힣ㄱ-ㅎㅏ-ㅣ丨卜人入廿甘艹己乙口刀丕工][ \t]{0,2})[A-Z]+|[A-Z]+(?=[ \t]{0,2}[가-힣ㄱ-ㅎㅏ-ㅣ丨卜人入廿甘艹己乙口刀丕工])/g;

function applyKrVisualMap(str) {
  const base = applyCharMap(str, KR_VISUAL_MAP);
  if (!/[A-Z]/.test(base)) return base;
  return base.replace(KR_VISUAL_UPPER_CONTEXT_RE, (m) => applyCharMap(m, KR_VISUAL_UPPER_MAP));
}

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
    .replace(/[\u0300-\u036F\u0483-\u0489\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20F0\uFE20-\uFE2F]/g, '');
}

// 글자 사이에 기호·이모지를 끼워 넣어 쪼갠 단어(f,uck f~uck f🔥uck)를 다시 붙여 본다.
// 붙인 결과가 사전 단어와 정확히 같을 때만 쓰므로 일반 문장은 영향이 거의 없다. 공백은 건너지 않는다.
function collectFillerJoined(text, chunkRe, runRe, out) {
  runRe.lastIndex = 0;
  let m;
  while ((m = runRe.exec(text)) !== null) {
    const base = m.index;
    const chunks = [];
    chunkRe.lastIndex = 0;
    let c;
    while ((c = chunkRe.exec(m[0])) !== null) chunks.push({ s: base + c.index, e: base + c.index + c[0].length, t: c[0] });
    for (let i = 0; i < chunks.length; i++) {
      let joined = chunks[i].t;
      for (let j = i + 1; j < chunks.length && j - i < 8; j++) {
        joined += chunks[j].t;
        if (joined.length > 20) break;
        // 세 글자 이하 사전 단어(cck, pss, tts 등)는 코드·기호에서 우연히 만들어지기 쉬워서 제외한다.
        if (joined.length >= 4) out.push({ token: joined, start: chunks[i].s, end: chunks[j].e });
      }
    }
  }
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

function composeCompatibilityJamo(str, trace) {
  if (!/[ㄱ-ㅎ]/.test(str)) return str;
  const chars = [...str];
  let out = '';
  let i = 0;
  let unitPos = 0;
  const unitLen = (a, b) => { let n = 0; for (let k = a; k < b; k++) n += chars[k].length; return n; };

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
        if (trace) { const ul = unitLen(i, i + step); trace.push([unitPos, ul]); unitPos += ul; }
        i += step;
        continue;
      }
    }

    out += c1;
    if (trace) { for (let k = 0; k < c1.length; k++) trace.push([unitPos + k, 1]); }
    unitPos += c1.length;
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


// ---- 위치 추적: 정규화 단계마다 "변환 후 글자 -> 원문 위치"를 기록해 마스킹이 어긋나지 않게 한다 ----
function trkNew(text) {
  const n = text.length;
  const s = new Array(n);
  const e = new Array(n);
  for (let i = 0; i < n; i++) { s[i] = i; e[i] = i + 1; }
  return { text, s, e, ok: true };
}

function trkExpand(repl, m, groups) {
  return repl.replace(/\$(\$|\d)/g, (_, d) => (d === '$' ? '$' : (groups[Number(d) - 1] || '')));
}

function trkReplace(t, regex, repl) {
  const src = t.text;
  let text = '';
  const s2 = [];
  const e2 = [];
  let last = 0;
  const copy = (from, to) => {
    for (let i = from; i < to; i++) { text += src[i]; s2.push(t.s[i]); e2.push(t.e[i]); }
  };
  src.replace(regex, (...args) => {
    const m = args[0];
    const hasGroups = typeof args[args.length - 1] === 'object';
    const offset = args[args.length - (hasGroups ? 3 : 2)];
    const groups = args.slice(1, args.length - (hasGroups ? 3 : 2));
    const r = typeof repl === 'function' ? repl(...args) : trkExpand(repl, m, groups);
    if (m.length === 0) return m;
    copy(last, offset);
    let pre = 0;
    while (pre < m.length && pre < r.length && m[pre] === r[pre]) pre++;
    let suf = 0;
    while (suf < m.length - pre && suf < r.length - pre && m[m.length - 1 - suf] === r[r.length - 1 - suf]) suf++;
    for (let k = 0; k < pre; k++) { text += r[k]; s2.push(t.s[offset + k]); e2.push(t.e[offset + k]); }
    const midR = r.length - pre - suf;
    const midMStart = offset + pre;
    const midMEnd = offset + m.length - suf;
    if (midR > 0) {
      const ss = midMEnd > midMStart ? t.s[midMStart] : (pre > 0 ? t.e[offset + pre - 1] : t.s[offset]);
      const ee = midMEnd > midMStart ? t.e[midMEnd - 1] : ss;
      if (midR === midMEnd - midMStart) {
        for (let k = 0; k < midR; k++) { text += r[pre + k]; s2.push(t.s[midMStart + k]); e2.push(t.e[midMStart + k]); }
      } else {
        for (let k = 0; k < midR; k++) { text += r[pre + k]; s2.push(ss); e2.push(ee); }
      }
    }
    for (let k = 0; k < suf; k++) {
      text += r[r.length - suf + k];
      s2.push(t.s[offset + m.length - suf + k]);
      e2.push(t.e[offset + m.length - suf + k]);
    }
    last = offset + m.length;
    return m;
  });
  copy(last, src.length);
  return { text, s: s2, e: e2, ok: t.ok };
}

function trkSame(t, newText) {
  if (newText.length !== t.text.length) return { text: newText, s: t.s, e: t.e, ok: false };
  return { text: newText, s: t.s, e: t.e, ok: t.ok };
}

function trkEach(t, fn) {
  let text = '';
  const s2 = [];
  const e2 = [];
  let i = 0;
  const src = t.text;
  while (i < src.length) {
    const cp = src.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const out = fn(ch);
    const ss = t.s[i];
    const ee = t.e[i + ch.length - 1];
    for (let k = 0; k < out.length; k++) { text += out[k]; s2.push(ss); e2.push(ee); }
    i += ch.length;
  }
  return { text, s: s2, e: e2, ok: t.ok };
}

function trkCompose(t) {
  const trace = [];
  const text = composeCompatibilityJamo(t.text, trace);
  if (text === t.text && trace.length === 0) return t;
  const s2 = [];
  const e2 = [];
  for (let k = 0; k < trace.length; k++) {
    const [u, l] = trace[k];
    s2.push(t.s[u]);
    e2.push(t.e[u + l - 1]);
  }
  return { text, s: s2, e: e2, ok: t.ok && trace.length === text.length };
}

function trkMapSpan(t, start, end) {
  if (!t || !t.ok || start < 0 || start >= t.s.length || end <= start) return null;
  const last = Math.min(end, t.e.length) - 1;
  const a = t.s[start];
  const b = t.e[last];
  return b > a ? { start: a, end: b } : { start: a, end: a + 1 };
}

function trkBuild(rawStr, preStrippedUrls) {
  let t = trkNew(rawStr);
  if (t.text.includes(':')) {
    t = trkReplace(t, /<a?:[a-zA-Z0-9_]+:\d+>/g, (m) => ' '.repeat(m.length));
    t = trkReplace(t, /:[a-zA-Z0-9_+-]{1,32}:/g, (m) => ' '.repeat(m.length));
  }
  t = trkReplace(t, /[​-‏‪-‮⁠-⁯﻿­᠎︎️⃣͏]/g, '');
  t = trkReplace(t, /[\u0300-\u036F\u0483-\u0489\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20F0\uFE20-\uFE2F]/g, '');
  t = ASCII_FAST_REGEX.test(t.text) ? t : trkEach(t, (ch) => normalizeCompatJamoAndWidth(ch));
  const norm = t;
  t = trkReplace(t, /([^\s])\1{2,}/g, '$1$1');
  if (!preStrippedUrls) {
    t = trkReplace(t, /(?:https?:\/\/|www\.)(?=[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})[a-zA-Z0-9./?&=_%-]+/gi, (m) => ' '.repeat(m.length));
  }
  for (let i = 0; i < MULTI_CHAR_REPLACEMENTS.length; i++) {
    t = trkReplace(t, MULTI_CHAR_REPLACEMENTS[i][0], MULTI_CHAR_REPLACEMENTS[i][1]);
  }
  const multi = t;
  if (/\d/.test(t.text)) {
    t = trkReplace(t, /(^|[^가-힣0-9])\d{1,2}\s*시(?=\s+(?:출발|발송|발표|시작|종료|도착|예정|부터|까지|\d{1,2}분)|$)/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length));
  }
  if (/[a-zA-Z0-9]/.test(t.text) && /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(t.text)) {
    t = trkReplace(t, /([가-힣])[a-zA-Z]([가-힣])/g, '$1$2');
    t = trkReplace(t, /([가-힣ㄱ-ㅎㅏ-ㅣ])rI/g, '$1ㅐ');
    t = trkReplace(t, /([가-힣ㄱ-ㅎㅏ-ㅣ])([rR])(?=[가-힣ㄱ-ㅎㅏ-ㅣI|1!l\s]|$)/g, '$1ㅏ');
    t = trkReplace(t, /([가-힣ㄱ-ㅎㅏ-ㅣ])1(?=[가-힣ㄱ-ㅎㅏ-ㅣ\s]|$)/g, '$1ㅣ');
    t = trkReplace(t, /si(?=[ㄱ-ㅎㅏ-ㅣ가-힣])/gi, '시');
    t = trkReplace(t, /\bsi\s*bal\b/gi, '시발');
    t = trkReplace(t, /시\s*bal\b/gi, '시발');
    t = trkReplace(t, /(?<![a-zA-Z])([가-힣ㄱ-ㅎㅏ-ㅣ])([a-zA-Z]{2,4})(?![a-zA-Z])/g, (full, kr, en) => {
      if (/^[I|l]+$/.test(en)) return kr + 'ㅣ'.repeat(en.length);
      if (/^bal$/i.test(en)) return kr + '발';
      return kr + qwertyToJamo(en);
    });
    t = trkReplace(t, /(?<![a-zA-Z])([a-zA-Z]{2,4})([가-힣ㄱ-ㅎㅏ-ㅣ])(?![a-zA-Z])/g, (_, en, kr) => qwertyToJamo(en) + kr);
  }
  t = trkSame(t, applyKrVisualMap(t.text));
  t = trkReplace(t, /([가-힣])ㅣ([가-힣])/g, '$1$2');
  t = trkSame(t, t.text.toLowerCase());
  const kr = trkCompose(t);
  return { norm, multi, kr };
}

// 영문처럼 보이는 키릴·그리스 문자, 전각·동그라미 알파벳, 스몰캡을 영문으로 바꾼다.
// 글자 수(UTF-16 길이)가 변하지 않아서 마스킹 위치가 그대로 유지된다.
function foldLookalikes(str) {
  if (ASCII_FAST_REGEX.test(str)) return str;
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const cp = ch.charCodeAt(0);
    let r = CYRILLIC_LOOKALIKE_MAP[ch] || SMALL_CAPS_MAP[ch];
    if (!r) {
      if ((cp >= 0xff21 && cp <= 0xff3a) || (cp >= 0xff41 && cp <= 0xff5a) || (cp >= 0xff10 && cp <= 0xff19)) r = String.fromCharCode(cp - 0xfee0);
      else if (cp >= 0x24b6 && cp <= 0x24cf) r = String.fromCharCode(cp - 0x24b6 + 65);
      else if (cp >= 0x24d0 && cp <= 0x24e9) r = String.fromCharCode(cp - 0x24d0 + 97);
      else if (cp >= 0x249c && cp <= 0x24b5) r = String.fromCharCode(cp - 0x249c + 97);
    }
    out += r || ch;
  }
  return out;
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
  const visualMapped = applyKrVisualMap(mixedConverted)
    .replace(/([가-힣])ㅣ([가-힣])/g, '$1$2')
    .toLowerCase();
  const krMapped = composeCompatibilityJamo(visualMapped);

  const tr = trkBuild(rawStr, preStrippedUrls);
  if (tr.kr.text !== krMapped) tr.kr.ok = false;
  if (tr.multi.text !== multiMapped) tr.multi.ok = false;
  if (tr.norm.text !== normalized) tr.norm.ok = false;
  const mapSp = (T, sp) => trkMapSpan(T, sp.start, sp.end) || mapNormalizedSpanToSafeText(rawStr, sp.start, sp.end) || sp;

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
      const mapped = mapSp(tr.kr, span);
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
  const laT = trkSame(tr.multi, lookalikeNormalized);
  const enLeetCandidate = applyCharMap(lookalikeNormalized.toLowerCase(), EN_LEET_MAP);
  const hasLatin = /[a-zA-Z]/.test(lookalikeNormalized) || /[a-z]/.test(enLeetCandidate);
  const qwertyDirectHits = [];
  let qwertyJamo = '';
  let shortQwertyConsonants = '';
  let enTokenEntries = [];
  let enTokens = [];
  let enCompact = '';
  let enJoinedEntries = [];

  if (hasLatin) {
    const qwertySpans = extractTokenSpans(lookalikeNormalized, /[a-zA-Z]{2,}/g);
    const qwertyTokens = qwertySpans.map((s) => s.token);

    for (let i = 0; i < qwertySpans.length; i++) {
      const sp = qwertySpans[i];
      const hit = QWERTY_DIRECT_PROFANITY.get(sp.token.toLowerCase());
      if (hit) {
        const mapped = mapSp(laT, sp);
        qwertyDirectHits.push({ ...hit, start: mapped.start, end: mapped.end });
      }
    }

    // 한영타 사이에 숫자를 끼운 우회 (예: T1qkf) - 숫자를 제거한 토큰으로 재검사
    const digitSplitSpans = extractTokenSpans(lookalikeNormalized, /[a-zA-Z]+(?:\d{1,2}[a-zA-Z]+)+/g);
    for (const sp of digitSplitSpans) {
      const joined = sp.token.replace(/\d/g, '').toLowerCase();
      const hit = joined.length >= 4 ? QWERTY_DIRECT_PROFANITY.get(joined) : null;
      if (hit) {
        const mapped = mapSp(laT, sp);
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
    let camelT = trkReplace(laT, /([a-z])([A-Z])/g, '$1 $2');
    camelT = trkReplace(camelT, /[_-]+/g, ' ');
    if (camelT.text !== camelSplit) camelT.ok = false;
    const enLower = camelSplit.toLowerCase();
    const enLeet = applyCharMap(enLower, EN_LEET_MAP);

    const enEntryMap = new Map();
    const addEnEntry = (tok, span, T) => {
      if (!tok) return;
      let entry = enEntryMap.get(tok);
      if (!entry) {
        entry = { token: tok, spans: [] };
        enEntryMap.set(tok, entry);
      }
      if (span) {
        const mapped = mapSp(T, span);
        entry.spans.push(mapped);
      }
    };

    const directSpans = extractTokenSpans(enLowerDirect, /[a-z0-9]+/g);
    for (const sp of directSpans) addEnEntry(sp.token, sp, laT);

    const directLeetSpans = extractTokenSpans(enLeetDirect, /[a-z]+/g);
    for (const sp of directLeetSpans) addEnEntry(sp.token, sp, laT);

    const baseEnSpans = extractTokenSpans(enLower, /[a-z0-9]+/g);
    for (const sp of baseEnSpans) addEnEntry(sp.token, sp, camelT);

    const leetEnSpans = extractTokenSpans(enLeet, /[a-z]+/g);
    for (const sp of leetEnSpans) addEnEntry(sp.token, sp, camelT);

    const mergedSingleEn = collectSeparatedSingleSpans(leetEnSpans, (t) => /^[a-z]$/.test(t));
    for (const m of mergedSingleEn) addEnEntry(m.word, m, camelT);

    const singleCharCollapsedSpans = extractTokenSpans(enLeet, /(?:^|\s)[a-z](?:\s+[a-z])+(?=\s|$)/g);
    for (const sp of singleCharCollapsedSpans) {
      const collapsedTok = sp.token.replace(/\s+/g, '');
      addEnEntry(collapsedTok, sp, camelT);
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
      const mixedT = trkSame(tr.norm, mixedEnJamoReplaced);
      for (const sp of mixedSpans) addEnEntry(sp.token, sp, mixedT);
    }

    const joinedRaw = [];
    collectFillerJoined(enLowerDirect, /[a-z0-9]+/g, /[a-z0-9]+(?:[^a-z0-9\s]+[a-z0-9]+)+/g, joinedRaw);
    const joinedMap = new Map();
    for (const j of joinedRaw) {
      const key = j.token + ':' + j.start + ':' + j.end;
      if (joinedMap.has(key)) continue;
      joinedMap.set(key, { token: j.token, spans: [mapSp(laT, { start: j.start, end: j.end })] });
    }
    enJoinedEntries = [...joinedMap.values()];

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
    enJoinedEntries,
    enTokens,
    enCompact,
    intlTokens,
    intlCompact,
    intlFoldedCompact
  };
}

module.exports = {
  foldLookalikes,
  decomposeHangul,
  toPhoneticJamo,
  createTextViews
};