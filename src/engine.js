const { decomposeHangul, createTextViews } = require('./normalizer');

const CATEGORY_WEIGHTS = {
  profanity: 0.95,
  hate: 0.95,
  sexual: 0.92,
  slang: 0.85,
  english: 0.9,
  japanese: 0.9,
  chinese: 0.9,
  russian: 0.9,
  spanish: 0.9,
  french: 0.9,
  german: 0.9,
  portuguese: 0.9
};

const PRIORITY_ORDER = {
  profanity: 1,
  sexual: 2,
  hate: 3,
  slang: 4,
  english: 5,
  japanese: 6,
  chinese: 7,
  russian: 8,
  spanish: 9,
  french: 10,
  german: 11,
  portuguese: 12
};

const AMBIGUOUS_LOW_CONFIDENCE_WORDS = new Set([
  '게이', '레즈', '레즈비언', '니가', '내가', '너가', '네가', '우리가', '고추'
]);

const BOUNDARY_STRICT_ROOTS = new Set([
  '클리', '나치', '장님', '애자', '간나', '호구', '쪼다', '병맛',
  '오랄', '음부', '자지', '보지', '년', '놈', '딸', '호로', '후레', '쌍도', '홍어', '응디',
  '틀', '두창', '냄비', '노괴', '다운이', '변태', '양반', '충', '폐급', '호모', '젖', '아다', '걸레', '씹', '좆'
]);

const EXCLUDED_FALSE_POSITIVE_WORDS = new Set([
  '개상', '개상놈', '개상년', '개상것', '개불', '노체', '누체', '고무통', '모링', '도요타', '새부', '물소', '포도', '석녀', '야리다', '어저미', '언년이', '엔장', '장뚜룸', '두루애', '뭉근놈', '몽근놈', '새쓰개', '빠돼상', '상판대기'
]);

const ALWAYS_DETECT_SUBSTRINGS = [
  { category: 'profanity', root: '년아', pattern: /(?:^|[가-힣\s])년(?:아|야|놈|들)(?:$|[\s.,!?]|$)/ },
  { category: 'sexual', root: '딸치', pattern: /(?:\d+\s*)?딸(?:치|질|딸이)|(?:^|[^가-힣])(?:폭|광|연)딸(?:$|[^가-힣])/ },
  { category: 'sexual', root: '섹스', pattern: /섹스/ },
  { category: 'profanity', root: '좆같', pattern: /[좆좃졷죶](?:같|가튼|까|밥|만이|물|대가리|심|집|빨)/ },
  { category: 'profanity', root: '병신(연음/복합)', pattern: /(?:병|빙|븅|등)\s*시\s*나|병신|엠창|존나|호로샊/ },
  { category: 'profanity', root: '개시발', pattern: /개시발|씨발|시8놈|시발(?!점|역|택시|자동차|음|유)/ },
  { category: 'hate', root: '고인비하', pattern: /mc\s*(?:무현|정희)|노무현\s*자살/i },
  { category: 'sexual', root: '따먹/떡치', pattern: /(?:따먹|떡치|발기|매춘|윤락|성교)(?:자|어|었|하|되|된다|할|부|녀|남)?/ },
  { category: 'slang', root: '깝치/엿같', pattern: /(?:깝치|깝죽|엿같|개같|씹같)(?:지마|대지마|네|다|은|아|어)?/ }
];

const BUILTIN_ENGLISH_CORE = [
  'fuck', 'fuk', 'fack', 'shit', 'bitch', 'asshole', 'dumbass', 'jackass', 'bastard',
  'dick', 'cock', 'pussy', 'passy', 'cunt', 'slut', 'whore', 'retard', 'faggot',
  'nigger', 'nigga', 'chink', 'gook', 'spic', 'kike', 'wetback', 'motherfucker',
  'bullshit', 'dipshit', 'cocksucker', 'twat', 'wanker', 'bollocks', 'prick',
  'douchebag', 'scumbag', 'skank', 'cum', 'cumshot', 'blowjob', 'handjob', 'rimjob', 'dildo',
  'porn', 'hentai', 'rape', 'rapist', 'pedophile', 'nazi'
];

const BUILTIN_INTL_CORE = [
  { category: 'spanish', root: 'maricon' },
  { category: 'spanish', root: 'maricón' },
  { category: 'french', root: 'connard' },
  { category: 'french', root: 'connasse' },
  { category: 'french', root: 'enculé' },
  { category: 'french', root: 'encule' },
  { category: 'portuguese', root: 'cuzão' },
  { category: 'portuguese', root: 'cuzao' },
  { category: 'portuguese', root: 'cu' }
];

const CJK_LANGS = new Set(['japanese', 'chinese']);
const SPACE_DELIMITED_INTL_LANGS = new Set(['russian', 'spanish', 'french', 'german', 'portuguese']);

const MIDDLE_FINGER_PATTERN = /(?:^|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])ㅗ+(?:$|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])/;

const DIRECT_BYPASS_PATTERNS = [
  { category: 'profanity', root: '뻐큐(기호)', pattern: /🖕|凸/ },
  { category: 'hate', root: '나치(심볼)', pattern: /卐|卍/ },
  { category: 'english', root: 'dumbass', pattern: /dumb\s*ass/i },
  { category: 'english', root: 'bitch(control-bypass)', pattern: /b[\s\r\n\t]+i[\s\r\n\t]+t[\s\r\n\t]+(?:r[\s\r\n\t]+)?c[\s\r\n\t]+h/i },
  { category: 'english', root: 'asshole', pattern: /a\s*[$s5§]\s*[$s5§]\s*h\s*o\s*l\s*e/i },
  { category: 'profanity', root: '18놈/10새끼(숫자우회)', pattern: /(?:18|①⑧|10|⑩)\s*(?:놈|새끼|새키|팔|년|련)/ },
  { category: 'profanity', root: '반초성-시발', pattern: /(?:^|[^가-힣])(?:ㅅ|ㅆ|人)[^가-힣\s]{0,2}(?:이|ㅣ|1|!|\|)?발|시(?:ㅂ|1)(?:$|[^가-힣])/ },
  { category: 'profanity', root: '반초성-병신', pattern: /(?:^|[^가-힣])ㅂ[^가-힣\s]{0,2}신|병(?:ㅅ|1)(?:$|[^가-힣])/ },
  { category: 'profanity', root: '반초성-지랄', pattern: /(?:^|[^가-힣])지(?:ㄹr|랄)|ㅈ[^가-힣\s]{0,2}랄/i },
  { category: 'profanity', root: '반초성-좆까', pattern: /(?:^|[^가-힣])(?:ㅈ|ㅊ)\s*까(?:$|[^가-힣])/ },
  { category: 'profanity', root: '반초성-좆같', pattern: /(?:^|[^가-힣])(?:ㅈ|ㅊ)\s*같/ },
  { category: 'slang', root: '반초성-닥쳐', pattern: /(?:^|[^가-힣])ㄷ(?:r|ㅏ)쳐/i },
  { category: 'profanity', root: '느그마(변형)', pattern: /(?:느|늑)(?:그|금|근|rm|ㄱㅡ)마/i },
  { category: 'profanity', root: '애미(패드립)', pattern: /(?:^|[^가-힣])애(?:미|ㅁㅣ)(?:$|[^가-힣])/ },
  { category: 'profanity', root: '시발점-욕설악용', pattern: /(?:야이|이|저|그|개|씹)\s*시발점|시발점\s*(?:년|놈|새끼|새키|련)/ },
  { category: 'profanity', root: '개새끼(축약변형)', pattern: /(?:^|[^가-힣])[개게걔계][싯싓씟쒸쒻시씨][빨발팔벌]/ },
  { category: 'profanity', root: '개새끼(모음변형)', pattern: /(?:^|[^가-힣])[개게걔계][새쌔세쎄][끼키퀴쾨]/ },
  { category: 'hate', root: '일베기호', pattern: /\^슨\^|\^노\^/ }
];

const SPACED_BYPASS_ROOTS = [
  { category: 'profanity', root: '시발', pattern: /(?:^|[\s.,!?])(?:시|씨|슈|쉬|쒸|시ㅂ)\s+(?:발|빨|팔|벌|바|방|부랄|불알)(?:$|[\s.,!?]|놈|년|새|야|아|것|거)/ },
  { category: 'profanity', root: '병신', pattern: /(?:^|[\s.,!?])(?:병|븅|빙|뼝)\s+(?:신|쉰|씬)(?:$|[\s.,!?]|놈|년|새|야|아|같|짓)/ },
  { category: 'profanity', root: '지랄', pattern: /(?:^|[\s.,!?])(?:지|찌|쥐)\s+(?:랄|럴|롤)(?:$|[\s.,!?]|하|맞|염|병|이|을)/ },
  { category: 'profanity', root: '새끼', pattern: /(?:^|[\s.,!?])(?:새|쌔|세|쉐|색)\s+(?:끼|키|기|히)(?:$|[\s.,!?]|들|야|아|가|는|를)/ },
  { category: 'profanity', root: '존나', pattern: /(?:^|[\s.,!?])(?:존|졸|쪼)\s+(?:나|라|니|내)(?:$|[\s.,!?])/ },
  { category: 'sexual', root: '섹스', pattern: /(?:^|[\s.,!?])섹\s+스(?:$|[\s.,!?]|하|할|파)/ }
];

const STANDALONE_REVERSED_WORDS = new Map([
  ['발시', { category: 'profanity', root: '시발(역순)' }],
  ['신병', { category: 'profanity', root: '병신(역순)' }],
  ['랄지', { category: 'profanity', root: '지랄(역순)' }],
  ['끼새', { category: 'profanity', root: '새끼(역순)' }],
  ['나존', { category: 'profanity', root: '존나(역순)' }]
]);

const CONTEXTUAL_RULES = [
  {
    category: 'profanity',
    root: '패드립-부모비하문맥',
    pattern: /(엄마|어머니|애미|아빠|아버지|애비|부모)(?:가|는|를|도|의|한테|에게|\s)+.{0,10}(하늘나라|뒤졌|죽었|없냐|없네|없는|가셨|창녀|창년|걸레|보지|자지|홀수)/
  },
  {
    category: 'profanity',
    root: '패드립-가족모욕',
    pattern: /(?:니|너|느그|너희)\s*(?:엄마|어머니|애미|아빠|아버지|애비|할미|할애비|누나|여동생)/
  },
  {
    category: 'english',
    root: 'english-family-insult',
    pattern: /\b(?:your|ur)\s+(?:mother|mom|mum|mama)\b/i
  },
  {
    category: 'sexual',
    root: '성희롱-신체접촉요구',
    pattern: /(가슴|엉덩이|몸매|팬티|속옷|다리를|다리).{0,10}(만져|만지|보여|벗어|벌려|핥아|빨아)/
  },
  {
    category: 'sexual',
    root: '성희롱-성행위암시',
    pattern: /(나랑|같이|오늘밤|모텔|침대).{0,10}(자자|할래|하자|먹자|따먹|박자|갈래)/
  },
  {
    category: 'slang',
    root: '위협-자해사망유도',
    pattern: /(나가|그냥|빨리|어서|go).{0,8}(뒤져|죽어|뒈져|자살|kill yourself)/i
  },
  {
    category: 'english',
    root: 'english-insult-phrase',
    pattern: /\b(eat my ass|suck my dick|shut the fuck up|piece of shit|dumb ass)\b/i
  },
  {
    category: 'profanity',
    root: '좆까(변형)',
    pattern: /(?:좆|줫|좃|ㅈ)\s*(?:이나\s*)?까(?:잡숴|잡수|먹|드|라|세|지|고|는|면)/
  }
];

const EXTRA_SAFE_EXCEPTIONS = [
  '시발점', '시발역', '병신년', '8등신', '등신대', '등신불', '출발기차', '지랄탄',
  '새끼개', '새끼손가락', '새끼발가락', '새끼고양이', '새끼강아지', '새끼호랑이',
  '보지마', '보지말', '보지않', '보지못', '해보지', '가보지', '알아보지', '물어보지', '찾아보지',
  '오랄비', '오랄테스트', '호모사피엔스', '운지버섯'
];

const SKIP_EXACT_MASKING = new Set(['개시발', '노무현', 'cu']);

function createTrieNode() {
  return { c: Object.create(null), v: null };
}

function insertTrie(root, pattern, item) {
  let node = root;
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    let next = node.c[ch];
    if (!next) {
      next = createTrieNode();
      node.c[ch] = next;
    }
    node = next;
  }
  if (!node.v) {
    node.v = [item];
  } else {
    node.v.push(item);
  }
}

function searchTrie(root, text, onMatch, onlyFromStart = false) {
  const len = text.length;
  const maxStart = onlyFromStart ? (len > 0 ? 1 : 0) : len;
  for (let i = 0; i < maxStart; i++) {
    let node = root;
    for (let j = i; j < len; j++) {
      node = node.c[text[j]];
      if (!node) break;
      const items = node.v;
      if (items) {
        for (let k = 0; k < items.length; k++) {
          onMatch(items[k], i, j + 1);
        }
      }
    }
  }
}

function prepareExceptions(exceptions) {
  const merged = [...exceptions, ...EXTRA_SAFE_EXCEPTIONS];
  const sorted = [...new Set(merged)]
    .map((e) => String(e || '').trim())
    .filter((e) => e.length >= 2 && !SKIP_EXACT_MASKING.has(e.toLowerCase()))
    .sort((a, b) => b.length - a.length);

  return sorted.map((ex) => {
    const clean = ex.replace(/\s+/g, '').toLowerCase();
    const chars = [...clean];
    const pattern = chars
      .map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('[\\s0-9()\\[\\]{}._-]*');
    return {
      clean,
      regex: new RegExp(pattern, 'gi')
    };
  });
}

function isStrictItem(compact, root) {
  return BOUNDARY_STRICT_ROOTS.has(compact) || BOUNDARY_STRICT_ROOTS.has(root);
}

function buildIndex(dictionary, exceptions = new Set()) {
  const index = {
    koreanExactTrie: createTrieNode(),
    koreanJamoTrie: createTrieNode(),
    koreanPhoneticTrie: createTrieNode(),
    koreanChosungTrie: createTrieNode(),
    cjkExactTrie: createTrieNode(),
    intlPhraseTrie: createTrieNode(),
    englishSet: new Map(),
    englishSubstringTrie: createTrieNode(),
    intlWordSet: new Map(),
    exceptionEntries: prepareExceptions(exceptions)
  };

  const exceptionLowerSet = new Set(
    [...exceptions].map((e) => String(e || '').trim().toLowerCase())
  );

  for (const coreWord of BUILTIN_ENGLISH_CORE) {
    if (!exceptionLowerSet.has(coreWord)) {
      const payload = { category: 'english', root: coreWord };
      index.englishSet.set(coreWord, payload);
      if (coreWord.length >= 4) {
        insertTrie(index.englishSubstringTrie, coreWord, payload);
      }
    }
  }

  for (const item of BUILTIN_INTL_CORE) {
    if (!exceptionLowerSet.has(item.root) || item.root === 'cu') {
      index.intlWordSet.set(item.root, item);
    }
  }

  for (const [category, words] of Object.entries(dictionary)) {
    if (!Array.isArray(words)) continue;

    for (let i = 0; i < words.length; i++) {
      const word = String(words[i] || '').trim().toLowerCase();
      if (!word || exceptionLowerSet.has(word)) continue;

      if (category === 'english') {
        const cleanEn = word.replace(/[^a-z0-9]/g, '');
        if (!cleanEn) continue;
        const payload = { category: 'english', root: word };
        index.englishSet.set(cleanEn, payload);
        if (cleanEn.length >= 4) {
          insertTrie(index.englishSubstringTrie, cleanEn, payload);
        }
        continue;
      }

      if (CJK_LANGS.has(category)) {
        const compactCjk = word.replace(/\s+/g, '');
        if (!compactCjk) continue;
        insertTrie(index.cjkExactTrie, compactCjk, { category, root: word });
        continue;
      }

      if (SPACE_DELIMITED_INTL_LANGS.has(category)) {
        if (/\s/.test(word)) {
          const compactPhrase = word.replace(/\s+/g, '');
          if (compactPhrase.length >= 4) {
            insertTrie(index.intlPhraseTrie, compactPhrase, { category, root: word });
          }
        } else {
          const cleanToken = word.replace(/[^\p{L}\p{N}]/gu, '');
          if (cleanToken) {
            index.intlWordSet.set(cleanToken, { category, root: word });
          }
        }
        continue;
      }

      const compact = word.replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
      if (!compact) continue;
      if (EXCLUDED_FALSE_POSITIVE_WORDS.has(compact) || EXCLUDED_FALSE_POSITIVE_WORDS.has(word)) continue;

      const strict = isStrictItem(compact, word);
      const payload = { category, root: word, compact, strict };

      if (/^[ㄱ-ㅎ]+$/.test(compact)) {
        const { standaloneConsonants } = decomposeHangul(compact);
        insertTrie(index.koreanChosungTrie, standaloneConsonants || compact, payload);
      } else {
        insertTrie(index.koreanExactTrie, compact, payload);
        if (!strict && compact.length >= 2 && compact.length <= 5) {
          const { jamo, phoneticJamo } = decomposeHangul(compact);
          if (jamo.length >= 4) {
            insertTrie(index.koreanJamoTrie, jamo, payload);
          }
          if (compact.length >= 3 && phoneticJamo.length >= 6) {
            insertTrie(index.koreanPhoneticTrie, phoneticJamo, payload);
          }
        }
      }
    }
  }

  return index;
}

function maskExceptions(text, exceptionEntries) {
  let masked = String(text || '');
  const compactAlnum = masked.replace(/[^a-zA-Z0-9가-힣]/g, '').toLowerCase();
  if (!compactAlnum) return masked;
  const compactAlphaHangul = masked.replace(/[^a-zA-Z가-힣]/g, '').toLowerCase();

  for (let i = 0; i < exceptionEntries.length; i++) {
    const entry = exceptionEntries[i];
    if (!entry.clean) continue;
    if (!compactAlnum.includes(entry.clean) && !compactAlphaHangul.includes(entry.clean)) continue;
    masked = masked.replace(entry.regex, (match, offset, fullStr) => {
      if (/^[a-z]+$/.test(entry.clean) && entry.clean.length <= 4) {
        const prevCh = offset > 0 ? fullStr[offset - 1] : '';
        const nextCh = offset + match.length < fullStr.length ? fullStr[offset + match.length] : '';
        if (/[a-zA-Z\u00C0-\u017F]/.test(prevCh) || /[a-zA-Z\u00C0-\u017F]/.test(nextCh)) {
          return match;
        }
      }
      if (entry.clean === '시발점') {
        const before = fullStr.slice(Math.max(0, offset - 6), offset);
        const after = fullStr.slice(offset + match.length);
        if (/(?:야이|이|저|그|개|씹)\s*$/.test(before) || /^\s*(?:년|놈|새끼|새키|련|아|야|같은)/.test(after)) {
          return match;
        }
      }
      if (entry.clean === '피시방' || entry.clean === '피씨방') {
        const after = fullStr.slice(offset + match.length);
        if (/^(?:에서)?(?:존나|시발|씨발|병신|지랄|개새끼)/.test(after)) {
          return match + ' ';
        }
      }
      if (/새끼$/.test(entry.clean)) {
        const after = fullStr.slice(offset + match.length);
        if (/^\s*(같은|놈|년|야|아|들)/.test(after)) {
          return match.replace(/새끼$/, ' 새끼');
        }
      }
      return ' ';
    });
  }
  return masked;
}

const VALID_SUFFIX_ONE_RE = /^(?:아|야|이|가|은|는|을|를|의|에|도|만|들|놈|년|새|처|같|질|짓|빨|토|물|살|구멍|네|다|자|지|게|나|하|함|됨|인|임|스럽|스러운|스럽다|스럽게|스러워|하네|하다|하자|하지|버려|지마|대지마)$/;
const VALID_SUFFIX_TWO_RE = /^(?:아|야|이|가|은|는|을|를|의|에|도|만|들|놈|년|새|처|같|질|짓|빨|토|물|살|네|자|게|나)(?:아|야|들|이|가|은|는|을|를|네|다|지|마)?$/;

function isTokenMatchValid(item, startIdx, endIdx, wordText) {
  if (!item.strict && item.compact.length >= 3) {
    return true;
  }
  if (startIdx !== 0) return false;
  const rest = wordText.slice(endIdx);
  if (!rest) return true;
  return VALID_SUFFIX_ONE_RE.test(rest) || VALID_SUFFIX_TWO_RE.test(rest);
}

function evaluateText(rawText, index, enabledCategories) {
  const rawStr = String(rawText || '');
  if (!rawStr.trim()) {
    return { score: 0, categories: [], hits: [] };
  }

  const urlStripped = rawStr.includes('http') || rawStr.includes('www.')
    ? rawStr.replace(/https?:\/\/\S+|www\.\S+/gi, ' ')
    : rawStr;
  const safeText = maskExceptions(urlStripped, index.exceptionEntries || []);
  const views = createTextViews(safeText, true);
  const hits = [];
  const seen = new Set();

  const recordHit = (category, root, matchedBy, multiplier) => {
    if (!enabledCategories.has(category)) return;
    const key = `${category}:${root}`;
    if (seen.has(key)) return;
    seen.add(key);
    const weight = CATEGORY_WEIGHTS[category] || 0.85;
    const ambiguityPenalty = AMBIGUOUS_LOW_CONFIDENCE_WORDS.has(root) ? 0.55 : 1.0;
    hits.push({
      category,
      root,
      matchedBy,
      score: Number((weight * multiplier * ambiguityPenalty).toFixed(2))
    });
  };

  if (rawStr.includes('ㅗ') && (MIDDLE_FINGER_PATTERN.test(rawStr) || MIDDLE_FINGER_PATTERN.test(safeText))) {
    recordHit('profanity', '뻐큐(기호)', 'bypass', 1.0);
  }

  const trimmedRaw = rawStr.trim();
  const revHit = STANDALONE_REVERSED_WORDS.get(trimmedRaw);
  if (revHit) {
    recordHit(revHit.category, revHit.root, 'reversed', 0.95);
  }

  if (/dumb\s*ass/i.test(rawStr)) {
    recordHit('english', 'dumbass', 'bypass', 1.0);
  }

  if (/b[\x00-\x1F\s]*i[\x00-\x1F\s]*t[\x00-\x1F\s]*r?[\x00-\x1F\s]*c[\x00-\x1F\s]*h/i.test(rawStr)) {
    recordHit('english', 'bitch', 'bypass', 1.0);
  }

  for (let i = 0; i < ALWAYS_DETECT_SUBSTRINGS.length; i++) {
    const sub = ALWAYS_DETECT_SUBSTRINGS[i];
    if (sub.pattern.test(safeText)) {
      recordHit(sub.category, sub.root, 'pattern', 0.95);
    }
  }

  for (let i = 0; i < DIRECT_BYPASS_PATTERNS.length; i++) {
    const bp = DIRECT_BYPASS_PATTERNS[i];
    if (bp.pattern.test(safeText)) {
      recordHit(bp.category, bp.root, 'bypass', 1.0);
    }
  }

  for (let i = 0; i < SPACED_BYPASS_ROOTS.length; i++) {
    const sp = SPACED_BYPASS_ROOTS[i];
    if (sp.pattern.test(safeText)) {
      recordHit(sp.category, sp.root, 'spaced', 0.95);
    }
  }

  for (let i = 0; i < views.emojiHits.length; i++) {
    const emojiHit = views.emojiHits[i];
    recordHit(emojiHit.category, emojiHit.root, 'emoji', 1.0);
  }

  for (let i = 0; i < views.qwertyDirectHits.length; i++) {
    const qwHit = views.qwertyDirectHits[i];
    recordHit(qwHit.category, qwHit.root, 'qwerty', 0.95);
  }

  for (let i = 0; i < CONTEXTUAL_RULES.length; i++) {
    const rule = CONTEXTUAL_RULES[i];
    if (rule.pattern.test(safeText) || rule.pattern.test(urlStripped)) {
      recordHit(rule.category, rule.root, 'context', 1.0);
    }
  }

  for (let i = 0; i < views.krWordViews.length; i++) {
    const wv = views.krWordViews[i];
    searchTrie(index.koreanExactTrie, wv.raw, (item, startIdx, endIdx) => {
      if (!isTokenMatchValid(item, startIdx, endIdx, wv.raw)) return;
      recordHit(item.category, item.root, 'exact', 1.0);
    });

    if (wv.clean !== wv.raw) {
      searchTrie(index.koreanExactTrie, wv.clean, (item, startIdx, endIdx) => {
        if (!isTokenMatchValid(item, startIdx, endIdx, wv.clean)) return;
        recordHit(item.category, item.root, 'exact', 1.0);
      });
    }

    if (wv.jamo.length >= 4) {
      searchTrie(index.koreanJamoTrie, wv.jamo, (item) => {
        recordHit(item.category, item.root, 'jamo', 0.95);
      }, true);

      if (wv.phoneticJamo.length >= 6) {
        searchTrie(index.koreanPhoneticTrie, wv.phoneticJamo, (item) => {
          recordHit(item.category, item.root, 'phonetic', 0.9);
        }, true);
      }

      if (wv.stretchedJamo !== wv.jamo) {
        searchTrie(index.koreanJamoTrie, wv.stretchedJamo, (item) => {
          recordHit(item.category, item.root, 'jamo', 0.95);
        }, true);
        if (wv.stretchedPhoneticJamo.length >= 6) {
          searchTrie(index.koreanPhoneticTrie, wv.stretchedPhoneticJamo, (item) => {
            recordHit(item.category, item.root, 'phonetic', 0.9);
          }, true);
        }
      }
    }

    if (wv.consonants) {
      searchTrie(index.koreanChosungTrie, wv.consonants, (item) => {
        recordHit(item.category, item.root, 'chosung', 0.88);
      });
    }
  }

  if (views.krNoDigits.length >= 3) {
    searchTrie(index.koreanExactTrie, views.krNoDigits, (item) => {
      if (!item.strict && item.compact.length >= 3) {
        recordHit(item.category, item.root, 'exact', 1.0);
      }
    }, false);
  }

  if (views.intlCompact) {
    searchTrie(index.cjkExactTrie, views.intlCompact, (item) => {
      recordHit(item.category, item.root, 'exact', 1.0);
    }, false);

    searchTrie(index.intlPhraseTrie, views.intlCompact, (item) => {
      recordHit(item.category, item.root, 'phrase', 0.95);
    }, false);

    if (views.intlFoldedCompact !== views.intlCompact) {
      searchTrie(index.intlPhraseTrie, views.intlFoldedCompact, (item) => {
        recordHit(item.category, item.root, 'phrase', 0.95);
      }, false);
    }
  }

  for (let i = 0; i < views.intlTokens.length; i++) {
    const matched = index.intlWordSet.get(views.intlTokens[i]);
    if (matched) {
      recordHit(matched.category, matched.root, 'word', 1.0);
    }
  }

  if (enabledCategories.has('english') && views.enTokens.length > 0) {
    for (let i = 0; i < views.enTokens.length; i++) {
      const token = views.enTokens[i];
      const matched = index.englishSet.get(token);
      if (matched) {
        recordHit('english', matched.root, 'word', 1.0);
      }
      if (token.length >= 4) {
        searchTrie(index.englishSubstringTrie, token, (item) => {
          recordHit('english', item.root, 'embedded', 0.9);
        }, false);
      }
    }
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (PRIORITY_ORDER[a.category] || 99) - (PRIORITY_ORDER[b.category] || 99);
  });

  const maxScore = hits.reduce((max, h) => Math.max(max, h.score), 0);
  const categories = [...new Set(hits.map((h) => h.category))];

  return {
    score: maxScore,
    categories,
    hits
  };
}

module.exports = {
  buildIndex,
  evaluateText
};