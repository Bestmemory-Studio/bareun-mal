const { decomposeHangul, createTextViews, foldLookalikes } = require('./normalizer');

const CATEGORY_WEIGHTS = {
  profanity: 0.92,
  hate: 0.94,
  sexual: 0.90,
  slang: 0.74,
  english: 0.88,
  japanese: 0.88,
  chinese: 0.88,
  russian: 0.88,
  spanish: 0.88,
  french: 0.88,
  german: 0.88,
  portuguese: 0.88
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

const SAFE_STANDALONE_CHOSUNG = new Set([
  'ㅅㅅ', 'ㄱㄱ', 'ㄴㄴ', 'ㄷㄷ', 'ㄹㅇ', 'ㅁㅊ', 'ㅂㅂ', 'ㅇㅇ', 'ㅈㅈ', 'ㅊㅊ', 'ㅋㅋ', 'ㅌㅌ', 'ㅍㅍ', 'ㅎㅎ'
]);

// 한글이나 다른 자음에 붙어 있어도 욕설로 보는 초성. (아ㅅㅂ, ㅅㅂㅋㅋ, ㅂㅅ같네, ㅋㅋㅅㅂ)
const STRONG_CHOSUNG = new Set([
  'ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', 'ㅅㄲ', 'ㅆㄲ', 'ㅈㄹ', 'ㅈㄴ', 'ㅈㄲ', 'ㅇㅈㄹ', 'ㄲㅈ', 'ㅆㅍ',
  'ㅇㅁㅊ', 'ㄴㄱㅁ', 'ㄴㅇㅁ', 'ㄴㄱㅃ', 'ㄴㅇㅂ', 'ㅆㄱㅈ', 'ㅉㅂㄹ'
]);

const BOUNDARY_STRICT_ROOTS = new Set([
  '클리', '나치', '장님', '애자', '간나', '호구', '쪼다', '병맛',
  '오랄', '음부', '자지', '보지', '년', '놈', '딸', '호로', '후레', '쌍도', '홍어', '응디',
  '틀', '두창', '냄비', '노괴', '다운이', '변태', '양반', '충', '폐급', '호모', '젖', '아다', '걸레', '씹', '좆'
]);

const SAFE_PREFIX_BEFORE_STRICT = new Set([
  '에라이', '아이고', '어이구', '이런', '저런', '그놈의', '개', '왕', '핵', '존나', '졸라', '씹', '미친'
]);

const EXCLUDED_FALSE_POSITIVE_WORDS = new Set([
  '개상', '개상놈', '개상년', '개상것', '개불', '노체', '누체', '고무통', '모링', '도요타', '새부', '물소', '포도', '석녀', '야리다', '어저미', '언년이', '엔장', '장뚜룸', '두루애', '뭉근놈', '몽근놈', '새쓰개', '빠돼상', '상판대기',
  '시발점', '시발역', '시발택시', '시발자동차', '병신년', '등신대', '등신불', '지랄탄', '보지마', '보지말', '자지마', '자지말', '고추장', '고춧가루', '청양고추', '풋고추', '오이고추', '피망고추',
  '시바', '씨바', '시바견', '시바이누', '시바놈', '시바년', '시바새끼', '시바야', '시바아', '시바들', '시방',
  '자지러', '보자기', '애미레이트', '야동면', '개발자', '관리자', '사용자', '자지원', '보지원', '초보지원', '후보지원'
]);

const SAFE_ENGLISH_EMBEDDED_WORDS = new Set([
  'assassin', 'assassins', 'assassinate', 'assassination',
  'cockpit', 'cocktail', 'cocktails', 'peacock', 'hancock', 'hitchcock', 'shuttlecock', 'weathercock',
  'dickens', 'dickinson', 'benedict',
  'therapist', 'therapists', 'rapeseed', 'raper', 'draper', 'scraper', 'trapeze', 'grape', 'grapes', 'scrape', 'scrap',
  'analyst', 'analysts', 'analysis', 'analytic', 'analytics', 'analog', 'analogy', 'canal', 'banal',
  'cucumber', 'cucumbers', 'cumulus', 'accumulate', 'accumulated', 'accumulation', 'document', 'documents', 'documentary', 'succumb', 'incumbent', 'circumstance', 'circumstances',
  'scunthorpe', 'shiitake', 'shitake', 'fagotto', 'fagot', 'sextant', 'sextet', 'sexton', 'unisex', 'sussex', 'essex', 'middlesex',
  'class', 'classic', 'classify', 'pass', 'passage', 'passenger', 'password', 'grass', 'glass', 'mass', 'bass', 'brass', 'sass', 'asset', 'assist', 'assistant', 'associate', 'assume', 'assure',
  'hello', 'shell', 'shello', 'hellish', 'michelle', 'othello', 'title', 'titles', 'subtitle', 'entitle'
]);

const ALWAYS_DETECT_SUBSTRINGS = [
  { category: 'profanity', root: '년아', pattern: /(?<!\d)(?:^|[가-힣\s])년(?:아|야|놈|들)(?:$|[\s.,!?]|$)/g },
  { category: 'sexual', root: '딸치', pattern: /(?:\d+\s*)?딸(?:치|질|딸이)|(?:^|[^가-힣])(?:폭|광|연)딸(?:$|[^가-힣])/g },
  { category: 'sexual', root: '섹스', pattern: /섹스|섻스|섹쓰/g },
  { category: 'profanity', root: '좆같', pattern: /[좆좃졷죶](?:같|가튼|까|밥|만이|물|대가리|심|집|빨)/g },
  { category: 'profanity', root: '병신', pattern: /(?:병|빙|븅|등)\s*시\s*나|병신|병싄|엠창|존나|호로샊/g },
  { category: 'profanity', root: '시발', pattern: /개시발|씨발|시8놈|싯팔|씨팔|시팔|십팔|씹할|쓋발|싀발|싀팔|씌팔|쉬팔|슈팔|시봘|씨봘|시발(?!점|역|택시|자동차|음|유)/g },
  { category: 'profanity', root: '지랄', pattern: /지랄|지뢀|지럴|즤랄/g },
  { category: 'hate', root: '고인비하', pattern: /mc\s*(?:무현|정희)|노무현\s*자살/gi },
  { category: 'sexual', root: '성적표현', pattern: /(?:따먹|떡치|발기|매춘|윤락|성교)(?:자|어|었|하|되|된다|할|부|녀|남)?/g },
  { category: 'slang', root: '비속어', pattern: /(?:깝치|깝죽|엿같|개같|씹같)(?:지마|대지마|네|다|은|아|어)?/g }
];

const BUILTIN_ENGLISH_CORE = [
  'fuck', 'fuk', 'fck', 'fack', 'fucker', 'fuckers', 'fucking', 'motherfucker', 'motherfuckers',
  'sex', 'sexy',
  'shit', 'bitch', 'biatch', 'beotch', 'ass', 'asshole', 'dumbass', 'jackass', 'bastard',
  'dick', 'cock', 'pussy', 'passy', 'cunt', 'slut', 'whore', 'retard', 'faggot',
  'nigger', 'nigga', 'chink', 'gook', 'spic', 'kike', 'wetback',
  'bullshit', 'dipshit', 'cocksucker', 'twat', 'wanker', 'bollocks', 'prick',
  'douchebag', 'scumbag', 'skank', 'cum', 'cumshot', 'blowjob', 'handjob', 'rimjob', 'dildo',
  'porn', 'hentai', 'rape', 'rapist', 'pedophile', 'nazi', 'stfu', 'gtfo', 'kys',
  'motherless', 'fatherless'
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

const MIDDLE_FINGER_PATTERN = /(?:^|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])(ㅗ+)(?:$|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])/g;

const DIRECT_BYPASS_PATTERNS = [
  { category: 'profanity', root: '뻐큐', pattern: /🖕|凸/g },
  { category: 'hate', root: '나치', pattern: /卐|卍/g },
  { category: 'english', root: 'dumbass', pattern: /dumb\s*ass/gi },
  { category: 'english', root: 'bitch', pattern: /b[\x00-\x1F\s]*i[\x00-\x1F\s]*t[\x00-\x1F\s]*r?[\x00-\x1F\s]*c[\x00-\x1F\s]*h/gi },
  { category: 'english', root: 'asshole', pattern: /a\s*[$s5§]\s*[$s5§]\s*h\s*o\s*l\s*e/gi },
  { category: 'english', root: 'fuck', pattern: /f+[\s*._-]*[u*._-]+[\s*._-]*c+[\s*._-]*k+(?:[\s*._-]*e+[\s*._-]*r+s?)?/gi },
  { category: 'english', root: 'motherfucker', pattern: /m+[\s*._-]*o+[\s*._-]*t+[\s*._-]*h+[\s*._-]*e+[\s*._-]*r+[\s*._-]*f+[\s*._-]*[u*._-]+[\s*._-]*c+[\s*._-]*k+(?:[\s*._-]*e+[\s*._-]*r+s?)?/gi },
  { category: 'english', root: 'bitch', pattern: /\bb[\s*._-]*[i!1*._-]+[\s*._-]*t[\s*._-]*c[\s*._-]*h\b/gi },
  { category: 'english', root: 'shit', pattern: /(?<![a-zA-Z0-9])[$s5§][\s*._-]*h[\s*._-]*[i!1*._-]+[\s*._-]*t\b/gi },
  { category: 'english', root: 'pussy', pattern: /\bp[\s*._-]*[u*._-]+[\s*._-]*[$s5§][\s*._-]*[$s5§][\s*._-]*y\b/gi },
  { category: 'english', root: 'cunt', pattern: /\bc[\s*._-]*[u*._-]+[\s*._-]*n[\s*._-]*t\b/gi },
  { category: 'sexual', root: 'sex', pattern: /(?<![a-zA-Z0-9_])[$s5§]+[\s*._-]*[e3€є*._\-σΣ]+[\s*._-]*x+(?:y)?(?![a-zA-Z0-9_])/gi },
  { category: 'profanity', root: '시발', pattern: /人\s*[丨|lI]?\s*[廿艹ㅂ]?\s*[卜ㅏㅓ]?\s*[己ㄹㅂ]/g },
  { category: 'profanity', root: '초성비속어', pattern: /丕?\s*刀\s*[卜ㅏㅓ]?\s*[己ㄹㅂ]?\s*[卜ㅏㅓ]?\s*人\s*[丨|lI]?\s*[廿艹ㅂ]?\s*[卜ㅏㅓ]?\s*[己ㄹㅂ]?\s*[卜ㅏㅓ]?\s*口\s*[卜ㅏㅓ]?/g },
  { category: 'profanity', root: '애미', pattern: /(?<![a-zA-Z0-9가-힣])(?:L\s*[I1!|lㅣ]\s*[O0ㅇ]\s*H|[ㄴL]\s*[ㅣI1!|l]\s*[애O0ㅇH]+)\s*(?:미|ㅁ\s*ㅣ|ㅁ)(?![a-zA-Z0-9가-힣])/gi },
  { category: 'profanity', root: '18놈', pattern: /(?<!\d)(?:18|①⑧|10|⑩)(?:\s*(?:놈|새끼|새키|련)|년(?=아|들))/g },
  { category: 'profanity', root: '시발', pattern: /(?:^|[^가-힣])(?:(?:ㅅ|ㅆ|人)[^가-힣\s]{0,2}(?:이|ㅣ|1|!|\|)?(?:발|빨|팔|봘)|시(?:ㅂ|1|8)(?:$|[^가-힣0-9]))/g },
  { category: 'profanity', root: '시발', pattern: /(?:시|씨)\s*[|!1IlㅣaA*._-]\s*(?:발|빨|팔)|\bsi\s*bal\b|시\s*bal\b/gi },
  { category: 'profanity', root: '초성비속어', pattern: /(?<![^\s,.!?])(?:(?:개|미친|이|저|그)\s*)?(?:ㅅㅂ|ㅆㅂ|ㅂㅅ|ㅄ|ㅅㄲ|ㅆㄲ|ㅈㄹ)\s*(?:놈|년|롬|새끼|새키|하네|하냐|같|들)?(?=$|[\s,.!?])/g },
  { category: 'profanity', root: '초성비속어', pattern: /(?<![ㄱ-ㅎㅏ-ㅣ가-힣])ㅁㅊ\s*(?:놈|년|ㄴ(?![ㄱ-ㅎ])|새끼|새키)/g },
  { category: 'profanity', root: '병신', pattern: /(?:^|[^가-힣])(?:ㅂ[^가-힣\s]{0,2}(?:신|싄)|병(?:ㅅ|1)(?:$|[^가-힣0-9]))/g },
  { category: 'profanity', root: '지랄', pattern: /(?:^|[^가-힣])(?:지(?:ㄹr|랄|뢀)|ㅈ[^가-힣\s]{0,2}(?:랄|뢀))/gi },
  { category: 'profanity', root: '좆까', pattern: /(?:^|[^가-힣])(?:ㅈ|ㅊ)\s*까(?:$|[^가-힣])/g },
  { category: 'profanity', root: '좆같', pattern: /(?:^|[^가-힣])(?:ㅈ|ㅊ)\s*같/g },
  { category: 'slang', root: '닥쳐', pattern: /(?:^|[^가-힣])ㄷ(?:r|ㅏ)쳐/gi },
  { category: 'profanity', root: '느그마', pattern: /(?:느|늑)(?:그|금|근|rm|ㄱㅡ|ㅇㅁ)마?/gi },
  { category: 'profanity', root: '애미', pattern: /(?:^|[^가-힣])애(?:미|ㅁㅣ|ㅁ)(?:$|[^가-힣])/g },
  { category: 'profanity', root: '시발점', pattern: /(?:야이|이|저|그|개|씹)\s*시발점|시발점\s*(?:년|놈|새끼|새키|련)/g },
  { category: 'profanity', root: '개새끼', pattern: /(?:^|[^가-힣])[개게걔계][싯싓씟쒸쒻시씨][빨발팔벌]/g },
  { category: 'profanity', root: '개새끼', pattern: /(?:^|[^가-힣])[개게걔계][새쌔세쎄][끼키퀴쾨끠]/g },
  { category: 'hate', root: '일베기호', pattern: /\^슨\^|\^노\^/g }
];

const SPACED_BYPASS_ROOTS = [
  { category: 'profanity', root: '시발', pattern: /(?:^|[\s.,!?])((?:시|씨|슈|쉬|쒸|시ㅂ)\s+(?:발|빨|팔|벌|봘|부랄|불알)(?:놈|년|새|야|아|것|거)?)(?:$|[\s.,!?])/g },
  { category: 'profanity', root: '병신', pattern: /(?:^|[\s.,!?])((?:병|븅|빙|뼝)\s+(?:신|쉰|씬|싄)(?:놈|년|새|야|아|같|짓)?)(?:$|[\s.,!?])/g },
  { category: 'profanity', root: '지랄', pattern: /(?:^|[\s.,!?])((?:지|찌|쥐)\s+(?:랄|럴|롤|뢀)(?:하|맞|염|병|이|을)?)(?:$|[\s.,!?])/g },
  { category: 'profanity', root: '새끼', pattern: /(?:^|[\s.,!?])((?:새|쌔|세|쉐|색)\s+(?:끼|키|기|히|끠)(?:들|야|아|가|는|를)?)(?:$|[\s.,!?])/g },
  { category: 'profanity', root: '존나', pattern: /(?:^|[\s.,!?])((?:존|졸|쪼)\s+(?:나|라|니|내))(?:$|[\s.,!?])/g },
  { category: 'sexual', root: '섹스', pattern: /(?:^|[\s.,!?])(섹\s+스(?:하|할|파)?)(?:$|[\s.,!?])/g }
];

const STANDALONE_REVERSED_WORDS = new Map([
  ['발시', { category: 'profanity', root: '시발' }],
  ['신병', { category: 'profanity', root: '병신' }],
  ['랄지', { category: 'profanity', root: '지랄' }],
  ['끼새', { category: 'profanity', root: '새끼' }],
  ['나존', { category: 'profanity', root: '존나' }]
]);

const CONTEXTUAL_RULES = [
  {
    category: 'profanity',
    root: '패드립',
    weight: 0.96,
    pattern: /(엄마|어머니|애미|아빠|아버지|애비|부모|부모님)(?:가|는|을|를|도|의|이|한테|에게|\s)+.{0,12}(하늘나라|뒤졌|죽었|없냐|없네|없는|없으신가|없으시냐|없나|안계시|가셨|창녀|창년|걸레|보지|자지|홀수)/g
  },
  {
    category: 'profanity',
    root: '패드립',
    weight: 0.94,
    pattern: /(?:니|너|느그|너희)\s*(?:엄마|어머니|애미|아빠|아버지|애비|할미|할애비|누나|여동생)/g
  },
  {
    category: 'english',
    root: 'your mother',
    weight: 0.92,
    pattern: /\b(?:your|ur)\s+(?:mother|mom|mum|mama)\b/gi
  },
  {
    category: 'sexual',
    root: '성희롱',
    weight: 0.95,
    pattern: /(?:가슴|엉덩이|몸매|팬티|속옷|다리를|다리).{0,10}(만져|만지|보여|벗어|벌려|핥아|빨아)/g
  },
  {
    category: 'sexual',
    root: '성희롱',
    weight: 0.94,
    pattern: /(?:나랑|같이|오늘밤|둘이|단둘이).{0,10}(자자|할래|따먹|박자)/g
  },
  {
    category: 'sexual',
    root: '성희롱',
    weight: 0.94,
    pattern: /(?:모텔|호텔|러브호텔|무인텔|자취방|원룸|침대)(?:에|으로|에서|을|를|\s)*.{0,8}(가자|갈래|오자|올래|들어갈래|자자|할래|하자|먹자|따먹|박자)/g
  },
  {
    category: 'slang',
    root: '자해유도',
    weight: 0.98,
    pattern: /(나가|그냥|빨리|어서|go).{0,8}(뒤져|죽어|뒈져|자살|kill yourself)/gi
  },
  {
    category: 'english',
    root: 'insult',
    weight: 0.93,
    pattern: /\b(eat my ass|suck my dick|shut the fuck up|piece of shit|dumb ass)\b/gi
  },
  {
    category: 'profanity',
    root: '좆까',
    weight: 0.93,
    pattern: /(?:좆|줫|좃|ㅈ)\s*(?:이나\s*)?까(?:잡숴|잡수|먹|드|라|세|지|고|는|면)/g
  }
];

const EXTRA_SAFE_EXCEPTIONS = [
  '시발점', '시발역', '병신년', '8등신', '등신대', '등신불', '출발기차', '지랄탄',
  '새끼개', '새끼손가락', '새끼발가락', '새끼고양이', '새끼강아지', '새끼호랑이',
  '보지마', '보지말', '보지않', '보지못', '해보지', '가보지', '알아보지', '물어보지', '찾아보지', '써보지', '들어보지', '만나보지',
  '발기인', '시바견', '시바이누', '보지도않', '일찍 자지', '잠자지', '늦게 자지',
  '오랄비', '오랄테스트', '호모사피엔스', '운지버섯', '에라이',
  '자지러지다', '자지러지게', '자지러짐', '보자기', '애미레이트', '야동면', '보지원', '자지원'
];

const SKIP_EXACT_MASKING = new Set(['개시발', '노무현', 'cu']);

const DIRECTED_ATTACK_RE = /(?:^|[\s,.!?])(?:너|니|네|느그|너희|니가|네가|이새끼|그새끼|저새끼|이년|그년|저년|이놈|그놈|저놈|당신|니놈|니년|you|u|ur|your)(?:$|[\s,.!?는은이가을를도한테에게])/i;
const AMPLIFIER_PREFIX_RE = /(?:개|씹|존나|졸라|핵|왕|미친|돌은|fucking|motherfucking|goddamn)/i;
const QUOTED_OR_META_RE = /(?:["'「『].{1,25}["'」』]\s*(?:라고|이라고|라는|이라는|란|이란|을|를)|욕설\s*(?:필터|테스트|감지|예시)|쓰지\s*말|하지\s*말|금지어)/;

const CATEGORY_REPLACEMENTS = {
  profanity: '[고운말]',
  slang: '[순화어]',
  sexual: '[부적절한 표현]',
  hate: '[혐오 표현]',
  english: '[censored]',
  japanese: '[不適切な表現]',
  chinese: '[屏蔽词]',
  russian: '[цензура]',
  spanish: '[censurado]',
  french: '[censuré]',
  german: '[zensiert]',
  portuguese: '[censurado]'
};

function computeSeverity(score, hits, categories, contextInfo) {
  if (score <= 0 || hits.length === 0) return 'none';
  const hasCriticalCategory = categories.includes('hate') || categories.includes('sexual');
  const hasSelfHarmOrSlur = hits.some((h) => h.root === '자해유도' || h.root === '패드립' || h.root === '고인비하' || h.root === '성희롱');

  if (hasSelfHarmOrSlur || (score >= 0.96 && ((hasCriticalCategory && contextInfo.directed) || categories.length >= 2))) {
    return 'critical';
  }
  if (score >= 0.88 || (score >= 0.82 && contextInfo.directed)) {
    return 'high';
  }
  if (score >= 0.74) {
    return 'medium';
  }
  return 'low';
}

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
      .join(/^(?:시발|병신|지랄|등신|시바|발기)/.test(clean) ? '[0-9()\\[\\]{}._-]*' : '[\\s0-9()\\[\\]{}._-]*');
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
    if (!Array.isArray(words) || words.length === 0) continue;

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
      if (SAFE_STANDALONE_CHOSUNG.has(compact)) continue;

      const strict = isStrictItem(compact, word);
      const payload = { category, root: word, compact, strict };

      if (/^[ㄱ-ㅎ]+$/.test(compact)) {
        const { standaloneConsonants } = decomposeHangul(compact);
        const normalizedChosung = standaloneConsonants || compact;
        if (!SAFE_STANDALONE_CHOSUNG.has(normalizedChosung)) {
          insertTrie(index.koreanChosungTrie, normalizedChosung, payload);
        }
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
      if (/^새끼/.test(entry.clean) && /개\s*$/.test(fullStr.slice(0, offset))) {
        return match;
      }
      if (entry.clean === '시바견') {
        const after = fullStr.slice(offset + match.length);
        if (!/^(?:$|[^가-힣]|이(?!새)|은|는|을|를|도|의|들|랑|한테|처럼|보다|만|인)/.test(after) || /^\s*같/.test(after)) {
          return match;
        }
      }
      if (entry.clean === '일찍자지' || entry.clean === '잠자지' || entry.clean === '늦게자지') {
        const after = fullStr.slice(offset + match.length);
        if (!/^(?:$|[.,!?~ㅋㅎㅠ]|\s*$|\s*그|\s*[.,!?])/.test(after)) {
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
      return ' '.repeat(match.length);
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
  if (startIdx !== 0) {
    const prefix = wordText.slice(0, startIdx);
    if (!SAFE_PREFIX_BEFORE_STRICT.has(prefix)) return false;
  }
  const rest = wordText.slice(endIdx);
  if (!rest) return true;
  return VALID_SUFFIX_ONE_RE.test(rest) || VALID_SUFFIX_TWO_RE.test(rest);
}

function isChosungMatchValid(sIdx, eIdx, consonants, rawWord) {
  const matched = consonants.slice(sIdx, eIdx);
  if (SAFE_STANDALONE_CHOSUNG.has(consonants) || SAFE_STANDALONE_CHOSUNG.has(matched)) return false;
  if (consonants.length >= 4 && /^ㄱㄴㄷㄹ/.test(consonants)) return false;
  // 토큰 전체가 자음으로만 이뤄졌고 그 전체가 사전 단어와 일치하면 인정한다.
  if (sIdx === 0 && eIdx === consonants.length && /^[ㄱ-ㅎㄲㄸㅃㅆㅉㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ]+$/.test(rawWord)) return true;
  // 그 외(한글에 붙은 경우, 자음이 더 이어진 경우)는 뜻이 분명한 초성 욕설만 인정한다.
  return STRONG_CHOSUNG.has(matched);
}

function collectRegexSpans(text, regex, groupIdx = 0) {
  const spans = [];
  regex.lastIndex = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const target = groupIdx > 0 && m[groupIdx] ? m[groupIdx] : m[0];
    const offset = groupIdx > 0 && m[groupIdx] ? m.index + m[0].indexOf(target) : m.index;
    spans.push({ start: offset, end: offset + target.length, matchedText: target });
    if (m[0].length === 0) regex.lastIndex++;
  }
  return spans;
}

function sliceViewSpans(viewSpans, subStart, subEnd, totalLen) {
  if (!Array.isArray(viewSpans) || viewSpans.length === 0) return [];
  const out = [];
  for (let i = 0; i < viewSpans.length; i++) {
    const sp = viewSpans[i];
    const spanLen = sp.end - sp.start;
    if (spanLen === totalLen && subEnd <= totalLen) {
      out.push({ start: sp.start + subStart, end: sp.start + subEnd });
    } else {
      out.push({ start: sp.start, end: sp.end });
    }
  }
  return out;
}

function evaluateText(rawText, index, enabledCategories) {
  const rawStr = String(rawText || '');
  if (!rawStr.trim()) {
    return {
      score: 0,
      severity: 'none',
      categories: [],
      hits: [],
      spans: [],
      context: { directed: false, amplified: false, quotedOrMeta: false }
    };
  }

  const foldedRaw = foldLookalikes(rawStr);
  const urlStripped = foldedRaw.includes('http') || foldedRaw.includes('www.')
    ? foldedRaw.replace(/(?:https?:\/\/|www\.)(?=[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})[a-zA-Z0-9./?&=_%-]+/gi, (m) => ' '.repeat(m.length))
    : foldedRaw;
  const safeText = maskExceptions(urlStripped, index.exceptionEntries || []);
  const views = createTextViews(safeText, true);
  const hits = [];
  const spans = [];
  const seen = new Set();

  const contextInfo = {
    directed: DIRECTED_ATTACK_RE.test(safeText),
    amplified: AMPLIFIER_PREFIX_RE.test(safeText),
    quotedOrMeta: QUOTED_OR_META_RE.test(safeText)
  };

  const addSpan = (start, end, category, root) => {
    if (typeof start === 'number' && typeof end === 'number' && end > start) {
      spans.push({
        start: Math.max(0, start),
        end: Math.min(rawStr.length, end),
        category,
        root
      });
    }
  };

  const recordHit = (category, root, matchedBy, multiplier, spanList = null) => {
    if (!enabledCategories.has(category)) return;
    let firstMatchedText = null;
    if (Array.isArray(spanList)) {
      for (let i = 0; i < spanList.length; i++) {
        const s = Math.max(0, spanList[i].start);
        const e = Math.min(rawStr.length, spanList[i].end);
        addSpan(s, e, category, root);
        if (!firstMatchedText && e > s) {
          firstMatchedText = rawStr.slice(s, e).trim() || null;
        }
      }
    }
    const key = `${category}:${root}`;
    if (seen.has(key)) return;
    seen.add(key);
    const weight = CATEGORY_WEIGHTS[category] || 0.85;
    const ambiguityPenalty = AMBIGUOUS_LOW_CONFIDENCE_WORDS.has(root) ? 0.55 : 1.0;
    const contextBoost = (contextInfo.directed ? 0.04 : 0) + (contextInfo.amplified ? 0.03 : 0);
    const metaPenalty = contextInfo.quotedOrMeta && !contextInfo.directed ? 0.82 : 1.0;
    const rawScore = (weight * multiplier * ambiguityPenalty + contextBoost) * metaPenalty;

    hits.push({
      category,
      root,
      matchedBy,
      matchedText: firstMatchedText || root,
      score: Number(Math.min(1.0, rawScore).toFixed(2))
    });
  };

  if (rawStr.includes('ㅗ')) {
    const mfSpans = collectRegexSpans(safeText, MIDDLE_FINGER_PATTERN, 1);
    if (mfSpans.length > 0) {
      recordHit('profanity', '뻐큐', 'bypass', 1.0, mfSpans);
    }
  }

  const trimmedRaw = rawStr.trim();
  const revHit = STANDALONE_REVERSED_WORDS.get(trimmedRaw);
  if (revHit) {
    const idx = rawStr.indexOf(trimmedRaw);
    recordHit(revHit.category, revHit.root, 'reversed', 0.95, [{ start: idx, end: idx + trimmedRaw.length }]);
  }

  const dumbSpans = collectRegexSpans(foldedRaw, /dumb\s*ass/gi);
  if (dumbSpans.length > 0) {
    recordHit('english', 'dumbass', 'bypass', 1.0, dumbSpans);
  }

  const bitchBypassSpans = collectRegexSpans(foldedRaw, /b[\x00-\x1F\s]*i[\x00-\x1F\s]*t[\x00-\x1F\s]*r?[\x00-\x1F\s]*c[\x00-\x1F\s]*h/gi);
  if (bitchBypassSpans.length > 0) {
    recordHit('english', 'bitch', 'bypass', 1.0, bitchBypassSpans);
  }

  for (let i = 0; i < ALWAYS_DETECT_SUBSTRINGS.length; i++) {
    const sub = ALWAYS_DETECT_SUBSTRINGS[i];
    const found = collectRegexSpans(safeText, sub.pattern);
    if (found.length > 0) {
      recordHit(sub.category, sub.root, 'pattern', 1.0, found);
    }
  }

  for (let i = 0; i < DIRECT_BYPASS_PATTERNS.length; i++) {
    const bp = DIRECT_BYPASS_PATTERNS[i];
    const found = collectRegexSpans(safeText, bp.pattern);
    if (found.length > 0) {
      recordHit(bp.category, bp.root, 'bypass', 1.0, found);
    }
  }

  for (let i = 0; i < SPACED_BYPASS_ROOTS.length; i++) {
    const sp = SPACED_BYPASS_ROOTS[i];
    const found = collectRegexSpans(safeText, sp.pattern, 1);
    if (found.length > 0) {
      recordHit(sp.category, sp.root, 'spaced', 0.95, found);
    }
  }

  for (let i = 0; i < views.emojiHits.length; i++) {
    const emojiHit = views.emojiHits[i];
    recordHit(emojiHit.category, emojiHit.root, 'emoji', 1.0, [{ start: emojiHit.start, end: emojiHit.end }]);
  }

  for (let i = 0; i < views.qwertyDirectHits.length; i++) {
    const qwHit = views.qwertyDirectHits[i];
    recordHit(qwHit.category, qwHit.root, 'qwerty', 0.95, [{ start: qwHit.start, end: qwHit.end }]);
  }

  for (let i = 0; i < CONTEXTUAL_RULES.length; i++) {
    const rule = CONTEXTUAL_RULES[i];
    const found = collectRegexSpans(safeText, rule.pattern);
    if (found.length > 0) {
      recordHit(rule.category, rule.root, 'context', rule.weight || 1.0, found);
    }
  }

  const findWordSpansInSafeText = (targetWord, subStart, subEnd) => {
    const found = [];
    if (!targetWord) return found;
    let pos = 0;
    const lowerSafe = safeText.toLowerCase();
    while ((pos = lowerSafe.indexOf(targetWord, pos)) !== -1) {
      found.push({ start: pos + subStart, end: pos + subEnd });
      pos += targetWord.length;
    }
    return found;
  };

  for (let i = 0; i < views.krWordViews.length; i++) {
    const wv = views.krWordViews[i];
    searchTrie(index.koreanExactTrie, wv.raw, (item, startIdx, endIdx) => {
      if (!isTokenMatchValid(item, startIdx, endIdx, wv.raw)) return;
      const mappedSpans = sliceViewSpans(wv.spans, startIdx, endIdx, wv.raw.length);
      const wordSpans = mappedSpans.length > 0 ? mappedSpans : findWordSpansInSafeText(wv.raw, startIdx, endIdx);
      recordHit(item.category, item.root, 'exact', 1.0, wordSpans);
    });

    if (wv.clean !== wv.raw) {
      searchTrie(index.koreanExactTrie, wv.clean, (item, startIdx, endIdx) => {
        if (!isTokenMatchValid(item, startIdx, endIdx, wv.clean)) return;
        const wordSpans = wv.spans.length > 0 ? wv.spans : findWordSpansInSafeText(wv.raw, 0, wv.raw.length);
        recordHit(item.category, item.root, 'exact', 1.0, wordSpans);
      });
    }

    if (wv.jamo.length >= 4) {
      searchTrie(index.koreanJamoTrie, wv.jamo, (item) => {
        const wordSpans = wv.spans.length > 0 ? wv.spans : findWordSpansInSafeText(wv.raw, 0, wv.raw.length);
        recordHit(item.category, item.root, 'jamo', 0.95, wordSpans);
      }, true);

      if (wv.phoneticJamo.length >= 6) {
        searchTrie(index.koreanPhoneticTrie, wv.phoneticJamo, (item) => {
          const wordSpans = wv.spans.length > 0 ? wv.spans : findWordSpansInSafeText(wv.raw, 0, wv.raw.length);
          recordHit(item.category, item.root, 'phonetic', 0.9, wordSpans);
        }, true);
      }

      if (wv.stretchedJamo !== wv.jamo) {
        searchTrie(index.koreanJamoTrie, wv.stretchedJamo, (item) => {
          const wordSpans = wv.spans.length > 0 ? wv.spans : findWordSpansInSafeText(wv.raw, 0, wv.raw.length);
          recordHit(item.category, item.root, 'jamo', 0.95, wordSpans);
        }, true);
        if (wv.stretchedPhoneticJamo.length >= 6) {
          searchTrie(index.koreanPhoneticTrie, wv.stretchedPhoneticJamo, (item) => {
            const wordSpans = wv.spans.length > 0 ? wv.spans : findWordSpansInSafeText(wv.raw, 0, wv.raw.length);
            recordHit(item.category, item.root, 'phonetic', 0.9, wordSpans);
          }, true);
        }
      }
    }

    if (wv.consonants) {
      searchTrie(index.koreanChosungTrie, wv.consonants, (item, sIdx, eIdx) => {
        if (!isChosungMatchValid(sIdx, eIdx, wv.consonants, wv.raw)) return;
        let wordSpans;
        if (wv.consonants.length === wv.raw.length) {
          const mappedSpans = sliceViewSpans(wv.spans, sIdx, eIdx, wv.consonants.length);
          wordSpans = mappedSpans.length > 0 ? mappedSpans : findWordSpansInSafeText(wv.raw, sIdx, eIdx);
        } else {
          // 한글에 붙은 초성(아ㅅㅂ)은 자음 순번을 원문 위치로 바꿔 그 부분만 가린다.
          const consRaw = [];
          for (let k = 0; k < wv.raw.length; k++) {
            const c = wv.raw[k];
            if (/[ㄱ-ㅎ]/.test(c)) {
              const n = /[ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ]/.test(c) ? 2 : 1;
              for (let j = 0; j < n; j++) consRaw.push(k);
            }
          }
          wordSpans = consRaw.length >= eIdx
            ? findWordSpansInSafeText(wv.raw, consRaw[sIdx], consRaw[eIdx - 1] + 1)
            : findWordSpansInSafeText(wv.raw, 0, wv.raw.length);
        }
        // 자음 토큰 전체가 아닌 부분 일치는, 원문에 실제 자음 글자가 있을 때만 인정한다.
        // (영문 대문자·코드가 자음 모양으로 바뀐 뷰에서 우연히 생긴 일치를 걸러낸다)
        const wholeToken = sIdx === 0 && eIdx === wv.consonants.length && /^[ㄱ-ㅎ]+$/.test(wv.raw);
        if (!wholeToken) {
          const need = eIdx - sIdx;
          const literal = wordSpans.some((sp) => (safeText.slice(sp.start, sp.end).match(/[ㄱ-ㅎ]/g) || []).length >= need);
          if (!literal) return;
        }
        recordHit(item.category, item.root, 'chosung', 0.85, wordSpans);
      });
    }
  }

  if (views.krNoDigits.length >= 3) {
    searchTrie(index.koreanExactTrie, views.krNoDigits, (item) => {
      if (!item.strict && item.compact.length >= 3) {
        const compactSpans = findWordSpansInSafeText(item.compact, 0, item.compact.length);
        recordHit(item.category, item.root, 'exact', 1.0, compactSpans);
      }
    }, false);
  }

  if (views.intlCompact) {
    searchTrie(index.cjkExactTrie, views.intlCompact, (item) => {
      const cjkSpans = findWordSpansInSafeText(item.root, 0, item.root.length);
      recordHit(item.category, item.root, 'exact', 1.0, cjkSpans);
    }, false);

    searchTrie(index.intlPhraseTrie, views.intlCompact, (item) => {
      const pSpans = findWordSpansInSafeText(item.root, 0, item.root.length);
      recordHit(item.category, item.root, 'phrase', 0.95, pSpans);
    }, false);

    if (views.intlFoldedCompact !== views.intlCompact) {
      searchTrie(index.intlPhraseTrie, views.intlFoldedCompact, (item) => {
        const pSpans = findWordSpansInSafeText(item.root, 0, item.root.length);
        recordHit(item.category, item.root, 'phrase', 0.95, pSpans);
      }, false);
    }
  }

  for (let i = 0; i < views.intlTokens.length; i++) {
    const tok = views.intlTokens[i];
    const matched = index.intlWordSet.get(tok);
    if (matched) {
      const tSpans = findWordSpansInSafeText(tok, 0, tok.length);
      recordHit(matched.category, matched.root, 'word', 1.0, tSpans);
    }
  }

  if (enabledCategories.has('english') && views.enTokenEntries.length > 0) {
    for (let i = 0; i < views.enTokenEntries.length; i++) {
      const entry = views.enTokenEntries[i];
      const token = entry.token;
      if (SAFE_ENGLISH_EMBEDDED_WORDS.has(token)) continue;
      const matched = index.englishSet.get(token);
      if (matched) {
        const eSpans = entry.spans.length > 0 ? entry.spans : findWordSpansInSafeText(token, 0, token.length);
        recordHit('english', matched.root, 'word', 1.0, eSpans);
      }
      if (token.length >= 4) {
        searchTrie(index.englishSubstringTrie, token, (item, sIdx, eIdx) => {
          const mapped = sliceViewSpans(entry.spans, sIdx, eIdx, token.length);
          const eSpans = mapped.length > 0 ? mapped : findWordSpansInSafeText(token, sIdx, eIdx);
          recordHit('english', item.root, 'embedded', 0.9, eSpans);
        }, false);
      }
    }
  }

  if (enabledCategories.has('english') && views.enJoinedEntries && views.enJoinedEntries.length > 0) {
    for (let i = 0; i < views.enJoinedEntries.length; i++) {
      const entry = views.enJoinedEntries[i];
      if (SAFE_ENGLISH_EMBEDDED_WORDS.has(entry.token)) continue;
      const matched = index.englishSet.get(entry.token);
      if (matched) recordHit('english', matched.root, 'word', 1.0, entry.spans);
    }
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (PRIORITY_ORDER[a.category] || 99) - (PRIORITY_ORDER[b.category] || 99);
  });

  const baseMaxScore = hits.reduce((max, h) => Math.max(max, h.score), 0);
  const categories = [...new Set(hits.map((h) => h.category))];
  const multiHitBonus = hits.length >= 2 ? Math.min(0.06, (hits.length - 1) * 0.02) : 0;
  const score = baseMaxScore > 0 ? Number(Math.min(1.0, baseMaxScore + multiHitBonus).toFixed(2)) : 0;
  const severity = computeSeverity(score, hits, categories, contextInfo);

  return {
    score,
    severity,
    categories,
    hits,
    spans,
    context: contextInfo
  };
}

function mergeSpans(spans) {
  if (!spans || spans.length === 0) return [];
  const sorted = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged = [{ ...sorted[0] }];
  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    const last = merged[merged.length - 1];
    if (cur.start <= last.end) {
      if (cur.end > last.end) {
        last.end = cur.end;
      }
    } else {
      merged.push({ ...cur });
    }
  }
  return merged;
}

function sanitizeText(rawText, spans, options = {}) {
  const str = String(rawText || '');
  const merged = mergeSpans(spans);
  if (merged.length === 0) return str;

  const mode = options.mode || 'mask';
  const maskChar = typeof options.maskChar === 'string' && options.maskChar.length > 0 ? options.maskChar[0] : '*';
  const placeholder = typeof options.placeholder === 'string' ? options.placeholder : null;
  const categoryPlaceholders = options.categoryPlaceholders || CATEGORY_REPLACEMENTS;
  const customReplacer = typeof options.replacer === 'function' ? options.replacer : null;

  let out = '';
  let cursor = 0;

  for (let i = 0; i < merged.length; i++) {
    const sp = merged[i];
    out += str.slice(cursor, sp.start);
    const segment = str.slice(sp.start, sp.end);

    if (customReplacer) {
      out += customReplacer({ text: segment, category: sp.category, root: sp.root });
    } else if (mode === 'remove') {
    } else if (mode === 'replace') {
      out += placeholder !== null ? placeholder : (categoryPlaceholders[sp.category] || '[순화어]');
    } else {
      const len = [...segment].length;
      out += maskChar.repeat(Math.max(1, len));
    }

    cursor = sp.end;
  }

  out += str.slice(cursor);
  return mode === 'remove' ? out.replace(/\s{2,}/g, ' ').trim() : out;
}

module.exports = {
  buildIndex,
  evaluateText,
  sanitizeText,
  CATEGORY_REPLACEMENTS
};