const { decomposeHangul, createTextViews } = require('./normalizer');

const CATEGORY_WEIGHTS = {
  profanity: 0.95,
  hate: 0.95,
  sexual: 0.92,
  slang: 0.85,
  english: 0.9
};

const PRIORITY_ORDER = {
  profanity: 1,
  sexual: 2,
  hate: 3,
  slang: 4,
  english: 5
};

const AMBIGUOUS_LOW_CONFIDENCE_WORDS = new Set([
  '게이', '레즈', '레즈비언', '니가', '내가', '너가', '우리가', '운지', '고추'
]);

const BOUNDARY_STRICT_ROOTS = new Set([
  '클리', '나치', '장님', '애자', '간나', '호구', '쪼다', '병맛',
  '오랄', '음부', '자지', '보지', '년', '놈', '딸', '호로', '후레', '쌍도', '홍어', '응디'
]);

const EXCLUDED_FALSE_POSITIVE_WORDS = new Set([
  '개상', '개상놈', '개상년', '개상것'
]);

const ALWAYS_DETECT_SUBSTRINGS = [
  { category: 'profanity', root: '년아', pattern: /(?:^|[가-힣\s])년(?:아|야|놈|들)(?:$|[\s.,!?]|$)/ },
  { category: 'sexual', root: '딸치', pattern: /(?:\d+\s*)?딸(?:치|질|딸이)/ }
];

const BUILTIN_ENGLISH_CORE = [
  'fuck', 'fuk', 'fack', 'shit', 'bitch', 'asshole', 'dumbass', 'jackass', 'bastard',
  'dick', 'cock', 'pussy', 'passy', 'cunt', 'slut', 'whore', 'retard', 'faggot',
  'nigger', 'nigga', 'chink', 'gook', 'spic', 'kike', 'wetback', 'motherfucker',
  'bullshit', 'dipshit', 'cocksucker', 'twat', 'wanker', 'bollocks', 'prick',
  'douchebag', 'scumbag', 'skank', 'blowjob', 'handjob', 'rimjob', 'dildo',
  'porn', 'hentai', 'rape', 'rapist', 'pedophile', 'nazi', 'cumshot'
];

const MIDDLE_FINGER_PATTERN = /(?:^|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])ㅗ+(?:$|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])/;

const DIRECT_BYPASS_PATTERNS = [
  { category: 'profanity', root: '뻐큐(기호)', pattern: /🖕|凸/ },
  { category: 'hate', root: '나치(심볼)', pattern: /卐|卍/ },
  { category: 'english', root: 'dumbass', pattern: /dumb\s*ass/i },
  { category: 'english', root: 'asshole', pattern: /a\s*[$s5§]\s*[$s5§]\s*h\s*o\s*l\s*e/i },
  { category: 'profanity', root: '18놈/10새끼(숫자우회)', pattern: /(?:18|①⑧|10|⑩)\s*(?:놈|새끼|새키|팔|년|련)/ },
  { category: 'profanity', root: '반초성-시발', pattern: /(?:^|[^가-힣])(?:ㅅ|人)발|시(?:ㅂ|1)(?:$|[^가-힣])/ },
  { category: 'profanity', root: '반초성-병신', pattern: /(?:^|[^가-힣])ㅂ신|병(?:ㅅ|1)(?:$|[^가-힣])/ },
  { category: 'profanity', root: '반초성-지랄', pattern: /(?:^|[^가-힣])지(?:ㄹr|랄)|ㅈ랄/i },
  { category: 'profanity', root: '반초성-좆까', pattern: /(?:^|[^가-힣])(?:ㅈ|ㅊ)\s*까(?:$|[^가-힣])/ },
  { category: 'profanity', root: '반초성-좆같', pattern: /(?:^|[^가-힣])(?:ㅈ|ㅊ)\s*같/ },
  { category: 'slang', root: '반초성-닥쳐', pattern: /(?:^|[^가-힣])ㄷ(?:r|ㅏ)쳐/i },
  { category: 'profanity', root: '느그마(변형)', pattern: /(?:느|늑)(?:그|금|근|rm|ㄱㅡ)마/i },
  { category: 'profanity', root: '애미(패드립)', pattern: /(?:^|[^가-힣])애(?:미|ㅁㅣ)(?:$|[^가-힣])/ },
  { category: 'profanity', root: '시발점-욕설악용', pattern: /(?:야이|이|저|그|개|씹)\s*시발점|시발점\s*(?:년|놈|새끼|새키|련)/ },
  { category: 'profanity', root: '개새끼(축약변형)', pattern: /(?:^|[^가-힣])[개게걔계][싯싓씟쒸쒻시씨][빨발팔벌]/ }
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
    pattern: /(엄마|어머니|애미|아빠|아버지|애비|부모)(?:가|는|를|도|의|한테|에게|\s)+.{0,10}(하늘나라|뒤졌|죽었|없냐|없네|없는|가셨|창녀|창년|걸레|보지|자지)/
  },
  {
    category: 'profanity',
    root: '패드립-가족모욕',
    pattern: /(?:니|너|느그|너희)\s*(?:엄마|어머니|애미|아빠|아버지|애비|할미|할애비|누나|여동생)/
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

function createTrie() {
  return { children: Object.create(null), items: [] };
}

function insertTrie(root, pattern, item) {
  let node = root;
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (!node.children[ch]) {
      node.children[ch] = createTrie();
    }
    node = node.children[ch];
  }
  node.items.push(item);
}

function searchTrie(root, text, onMatch, onlyFromStart = false) {
  const maxStart = onlyFromStart ? Math.min(1, text.length) : text.length;
  for (let i = 0; i < maxStart; i++) {
    let node = root;
    for (let j = i; j < text.length; j++) {
      node = node.children[text[j]];
      if (!node) break;
      if (node.items.length > 0) {
        for (let k = 0; k < node.items.length; k++) {
          onMatch(node.items[k], i, j + 1);
        }
      }
    }
  }
}

function prepareExceptions(exceptions) {
  const merged = [...exceptions, ...EXTRA_SAFE_EXCEPTIONS];
  const sorted = [...new Set(merged)]
    .map((e) => String(e || '').trim())
    .filter((e) => e.length >= 2)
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
  if (BOUNDARY_STRICT_ROOTS.has(compact) || BOUNDARY_STRICT_ROOTS.has(root)) return true;
  for (const base of BOUNDARY_STRICT_ROOTS) {
    if (base.length >= 2 && (compact.startsWith(base) || root.startsWith(base))) {
      return true;
    }
  }
  return false;
}

function buildIndex(dictionary, exceptions = new Set()) {
  const index = {
    koreanExactTrie: createTrie(),
    koreanJamoTrie: createTrie(),
    koreanPhoneticTrie: createTrie(),
    koreanChosungTrie: createTrie(),
    englishSet: new Map(),
    englishLongRoots: [],
    exceptionEntries: prepareExceptions(exceptions)
  };

  const exceptionLowerSet = new Set(
    [...exceptions].map((e) => String(e || '').trim().toLowerCase())
  );

  for (const coreWord of BUILTIN_ENGLISH_CORE) {
    if (!exceptionLowerSet.has(coreWord)) {
      index.englishSet.set(coreWord, { category: 'english', root: coreWord });
      if (coreWord.length >= 4) {
        index.englishLongRoots.push({ category: 'english', root: coreWord, clean: coreWord });
      }
    }
  }

  for (const [category, words] of Object.entries(dictionary)) {
    if (!Array.isArray(words)) continue;

    for (const rawWord of words) {
      const word = String(rawWord || '').trim().toLowerCase();
      if (!word) continue;

      if (category === 'english') {
        const cleanEn = word.replace(/[^a-z0-9]/g, '');
        if (!cleanEn) continue;
        index.englishSet.set(cleanEn, { category, root: word });
        if (cleanEn.length >= 4 && !index.englishLongRoots.some((x) => x.clean === cleanEn)) {
          index.englishLongRoots.push({ category, root: word, clean: cleanEn });
        }
        continue;
      }

      const compact = word.replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
      if (!compact) continue;
      if (EXCLUDED_FALSE_POSITIVE_WORDS.has(compact) || EXCLUDED_FALSE_POSITIVE_WORDS.has(word)) continue;

      const strict = isStrictItem(compact, word);

      if (/^[ㄱ-ㅎ]+$/.test(compact)) {
        const { standaloneConsonants } = decomposeHangul(compact);
        insertTrie(index.koreanChosungTrie, standaloneConsonants || compact, { category, root: word, compact, strict });
      } else {
        const { jamo, phoneticJamo } = decomposeHangul(compact);
        insertTrie(index.koreanExactTrie, compact, { category, root: word, compact, strict });
        if (!strict && compact.length >= 3 && jamo.length >= 6) {
          insertTrie(index.koreanJamoTrie, jamo, { category, root: word, compact, strict });
          insertTrie(index.koreanPhoneticTrie, phoneticJamo, { category, root: word, compact, strict });
        }
      }
    }
  }

  return index;
}

function maskExceptions(text, exceptionEntries) {
  let masked = String(text || '');
  const compactAlnum = masked.replace(/[^a-zA-Z0-9가-힣]/g, '').toLowerCase();
  const compactAlphaHangul = masked.replace(/[^a-zA-Z가-힣]/g, '').toLowerCase();

  for (const entry of exceptionEntries) {
    if (!entry.clean) continue;
    if (!compactAlnum.includes(entry.clean) && !compactAlphaHangul.includes(entry.clean)) continue;
    masked = masked.replace(entry.regex, (match, offset, fullStr) => {
      if (entry.clean === '시발점') {
        const before = fullStr.slice(Math.max(0, offset - 6), offset);
        const after = fullStr.slice(offset + match.length);
        if (/(?:야이|이|저|그|개|씹)\s*$/.test(before) || /^\s*(?:년|놈|새끼|새키|련|아|야)/.test(after)) {
          return match;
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

function isTokenMatchValid(item, startIdx, endIdx, wordText) {
  if (!item.strict && item.compact.length >= 3) {
    return true;
  }
  if (startIdx !== 0) return false;
  const rest = wordText.slice(endIdx);
  if (!rest) return true;
  return /^(?:아|야|이|가|은|는|을|를|의|에|도|만|들|놈|년|새|처|같|질|짓|빨|토)$/.test(rest) ||
    /^(?:아|야|이|가|은|는|을|를|의|에|도|만|들|놈|년|새|처|같|질|짓|빨|토)(?:아|야|들|이|가|은|는|을|를)?$/.test(rest);
}

function evaluateText(rawText, index, enabledCategories) {
  const rawStr = String(rawText || '');
  const urlStripped = rawStr.replace(/https?:\/\/\S+|www\.\S+/gi, ' ');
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

  if (MIDDLE_FINGER_PATTERN.test(rawStr) || MIDDLE_FINGER_PATTERN.test(safeText)) {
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

  for (const sub of ALWAYS_DETECT_SUBSTRINGS) {
    if (sub.pattern.test(safeText)) {
      recordHit(sub.category, sub.root, 'pattern', 0.95);
    }
  }

  for (const bp of DIRECT_BYPASS_PATTERNS) {
    if (bp.pattern.test(safeText)) {
      recordHit(bp.category, bp.root, 'bypass', 1.0);
    }
  }

  for (const sp of SPACED_BYPASS_ROOTS) {
    if (sp.pattern.test(safeText)) {
      recordHit(sp.category, sp.root, 'spaced', 0.95);
    }
  }

  for (const emojiHit of views.emojiHits) {
    recordHit(emojiHit.category, emojiHit.root, 'emoji', 1.0);
  }

  for (const qwHit of views.qwertyDirectHits) {
    recordHit(qwHit.category, qwHit.root, 'qwerty', 0.95);
  }

  for (const rule of CONTEXTUAL_RULES) {
    if (rule.pattern.test(safeText)) {
      recordHit(rule.category, rule.root, 'context', 1.0);
    }
  }

  for (const wv of views.krWordViews) {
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

    searchTrie(index.koreanJamoTrie, wv.jamo, (item) => {
      recordHit(item.category, item.root, 'jamo', 0.95);
    }, true);

    searchTrie(index.koreanPhoneticTrie, wv.phoneticJamo, (item) => {
      recordHit(item.category, item.root, 'phonetic', 0.9);
    }, true);

    if (wv.stretchedJamo !== wv.jamo) {
      searchTrie(index.koreanJamoTrie, wv.stretchedJamo, (item) => {
        recordHit(item.category, item.root, 'jamo', 0.95);
      }, true);
    }

    if (wv.consonants) {
      searchTrie(index.koreanChosungTrie, wv.consonants, (item) => {
        recordHit(item.category, item.root, 'chosung', 0.88);
      });
    }
  }

  if (enabledCategories.has('english')) {
    for (const token of views.enTokens) {
      const matched = index.englishSet.get(token);
      if (matched) {
        recordHit('english', matched.root, 'word', 1.0);
      }
    }

    for (const item of index.englishLongRoots) {
      for (const token of views.enTokens) {
        if (token.includes(item.clean)) {
          recordHit('english', item.root, 'embedded', 0.9);
        }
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