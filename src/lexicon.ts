import type { FilterCategory } from './types';

const words = (s: string): string[] => s.trim().split(/\s+/);
const wordSet = (s: string): ReadonlySet<string> => new Set(words(s));

export const CATEGORY_WEIGHTS: Readonly<Record<FilterCategory, number>> = {
  profanity: 0.92, hate: 0.94, sexual: 0.9, slang: 0.74, english: 0.88, japanese: 0.88, chinese: 0.88,
  russian: 0.88, spanish: 0.88, french: 0.88, german: 0.88, portuguese: 0.88
};

export const ALL_CATEGORIES: readonly FilterCategory[] = [
  'profanity', 'slang', 'sexual', 'hate', 'english', 'japanese', 'chinese', 'russian', 'spanish', 'french', 'german', 'portuguese'
];
export const PRIORITY: Readonly<Record<FilterCategory, number>> = {
  profanity: 1, sexual: 2, hate: 3, slang: 4, english: 5, japanese: 6, chinese: 7, russian: 8, spanish: 9, french: 10, german: 11, portuguese: 12
};

/**
 * 평범한 글에도 나오는 단어. 점수를 깎아서 차단은 안 되게 한다. (strict면 차단)
 */
export const AMBIGUOUS_WORDS = wordSet(`
  대가리 대갈
  쫄보 개드립 꼴통 폐급 기레기 렉카충 찌질이 싸가지 깝죽 개소리 엿먹어
  삼엽충 버팔로 똥꼬 똥구멍 ゴミ
  게이 레즈 레즈비언 니가 내가 너가 네가 우리가 고추
  지루 쓰레기 조선족 노인네 잼민 잼민이 지체장애 장님 벙어리 귀머거리 절름발이 애자 고자 튀기 나치 간나 홍어 통구이 감자국 워마드 메갈리아 왜놈 양키
  오랑캐 망나니 매국노 얼간이 여편네 주둥이 똥개 쪼다 추남 추녀 맹추 호구 불한당 떨거지 뒤지 병맛 재기해
  성관계 콘돔 유두 꼭지 음경 음부 조루 사정하 나체 알몸 가슴만 노브라 거유 정액 로리 변태 걸레 발기 음란 성교 강간 윤간 매춘 윤락 근친
  성노예 페니스 바기나 클리토리스 오르가즘 바이브레이터 커닐링구스 펠라치오 원나잇 조건만남 환향녀 화냥년 양공주 자위행위 남창 후장 스와핑
  bbc af pos sob mf smh nsfw bdsm tramp nipple nipples erection erections orgasm orgasms cum rape rapes raped rapist nazi nazis pedo pedophile
  passy fack motherless fatherless kys spic spics
  bite pica mongol idiot rola viol penner depp macaco cono paja polla pinga con pd idiota marica bastardo tapette veado
  司马 孤儿 垃圾 棒子 阿三 废物
`);

/** 사전에 있지만 오탐이 많아 안 쓰는 단어 */
export const IGNORED_WORDS = wordSet(`
  시바 씨바 시방 비치 개상 개불 노체 누체 고무통 모링 도요타 새부 물소 포도 석녀 야리다 어저미 엔장 두루애 상판대기 사카시 등신대 니가 내가 너가 네가 우리가
`);

const cross = (a: string, b: string): string[] => words(a).flatMap((x) => words(b).map((y) => x + y));

export interface CoreFamily {
  root: string;
  category: FilterCategory;
  forms: string[];
}

export const CORE_FAMILIES: readonly CoreFamily[] = [
  { root: '시발', category: 'profanity', forms: [...cross('시 씨 쉬 쒸 슈 쓔 싀 씌 쒜 씹 쓋 싯 씻', '발 빨 팔 벌 뻘 펄 봘 팍'), ...cross('쓰 스', '벌 발 펄'), '씹할', '씨바알', '십알', '씹알'].filter((w) => !'시뻘 스팔 스발 스펄 씨팍 씹벌 씻발 씻벌 싯벌 쉬벌 시팍 쓰펄'.includes(w)) },
  { root: '십팔', category: 'profanity', forms: ['십팔'] },
  { root: '병신', category: 'profanity', forms: cross('병 븅 빙 뼝 븽 븡', '신 싄 쉰 씬 슨').filter((w) => !'빙슨 빙쉰'.includes(w)) },
  { root: '지랄', category: 'profanity', forms: cross('지 찌 즤 쥐', '랄 럴 뢀') },
  { root: '새끼', category: 'profanity', forms: words('새끼 쌔끼 쌔키 새키 샛끼 섀끼 셰끼 쉐끼 쉐키 쉑끼 색끼 색키 색히 쌕끼 썌끼 색희 새꺄 쌔꺄 쉐꺄 새퀴 새낀 새기들 시끼들 시키들 이시끼 이시키 저시끼 저시키') },
  { root: '존나', category: 'profanity', forms: words('존나 졸라 존내 조낸 쫀나 졸나 쫄라') },
  { root: '좆', category: 'profanity', forms: words('좆 좃 죶 졷') },
  { root: '썅', category: 'profanity', forms: words('썅') },
  { root: '엠창', category: 'profanity', forms: words('엠창 앰창') },
  { root: '섹스', category: 'sexual', forms: words('섹스 섻스 섹쓰 쎅스 쎅쓰') }
];

/** 2글자지만 다른 단어와 안 겹쳐서 중간에 있어도 잡는다. (틀딱놀이터, 짱깨배달) */
export const DISTINCT_WORDS = wordSet('틀딱 짱깨 짱개 찐따 맘충 씹새 씹창 씹덕 씹년 개씹 보빨 질싸 느금 병딱 썅년 썅놈 좆까 좆같 좆밥 좆물 섹파 폰섹');

/** 동사 어간 (떡치고, 깝치네) */
export const VERB_STEMS = wordSet('떡치 딸치 깝치 뒈지 씨부리 지껄이 싸지르');
export const VERB_TAIL_RE = /^(?:고|는|다|지|면|네|냐|노|던|자|기|길|며|려|겠|거|곤|던지)/;

/** 이세끼, 저색기는 욕, 세끼(식사)와 색기(色氣)는 아님 */
export const NEEDS_PREFIX = wordSet('세끼 색기 샊기');

/** 띄어 쓰면 욕이 아닌 말 (개 소리, 돼지 새끼) */
export const NO_SPACE_JOIN = wordSet(`
  개소리 개돼지 돼지새끼 쥐새끼 거지새끼 흑돼지 십장생 닭대가리 새대가리 돌대가리 씹 개년 개놈 개색 개새 거유 빈유 조까 졸라 존내
  정신병자 조건만남 원나잇 도구년 된장녀 전라민국 구멍 자위 애자 고자 보지 자지 클리 로리 야스 야동 후장 갈보 정액 유두 발기 근친 강간
  니미 니엄마 니아빠 니애미 니애비 니부모 느금 후빨 별창 달창 남창 창남 운지 간나 튀기 먹사 한녀 한남 나치 윤통 응디 항틀 호로 후레 쪼다 호구 뒤지 뒤져 이기야 야기분좋다
  쌍도 쇼타 보추 색마 음란 능욕 추녀 추남 쩌리 쓰레기 사정하 가슴만 미친 염병 등신 애비없 엄마없 아빠없 애미없 대국절 개쌍 잡년 잡놈 쌍놈 쌍년 아가리 아갈 꼭지 불알 부랄 유두 조루 지루 변태 걸레
`);

/** 안 잡는 초성 */
export const SAFE_CHOSUNG = wordSet('ㄱㄱ ㄴㄴ ㄷㄷ ㄹㅇ ㅁㅊ ㅂㅂ ㅇㅇ ㅈㅈ ㅊㅊ ㅋㅋ ㅌㅌ ㅍㅍ ㅎㅎ');

/** 다른 글자에 붙어 있어도 잡는 초성 (아ㅅㅂ, ㅅㅂㅋㅋ, ㅂㅅ같네) */
export const STRONG_CHOSUNG = wordSet('ㅅㅂ ㅆㅂ ㅂㅅ ㅄ ㅅㄲ ㅆㄲ ㅈㄹ ㅈㄴ ㅈㄲ ㅇㅈㄹ ㄲㅈ ㅆㅍ ㅇㅁㅊ ㄴㄱㅁ ㄴㅇㅁ ㄴㄱㅃ ㄴㅇㅂ ㅆㄱㅈ ㅉㅂㄹ');

const PREFIX_WORDS = '개|게|씹|개씹|왕|핵|존나|졸라|개존나|좆|좃|쫄라|조낸|존내|니미|느그|미친|돌은|병신|게이|레즈|폭|에라이|아이고|어이구|이런|저런|그놈의|시발|씨발|[ㄱ-ㅎㅏ-ㅣ]+';
/** 2글자 단어 앞에 올 수 있는 말 */
export const PREFIX_RE = new RegExp(`^(?:${PREFIX_WORDS})$`);
/** 감탄사, 지시어 */
export const INTERJECTION_RE = new RegExp(`^(?:${PREFIX_WORDS}|\\d+|아+|야+|어+|와+|하+|휴+|에+|오+|우+|으+|이|그|저|요|이이|야이|아이|에이|아오|어우|이야|아니|진짜|정말|완전|그냥|너|니|네|넌|난|내|쟤|걔|얘|뭔|뭐|왜|또|참|걍|이게|저게|그게|이건|저건|에이씨|아씨)$`);
/** 문장 끝에 붙여 쓴 욕 (뭐하냐시발, 했네시발) */
export const SENTENCE_TAIL_RE = /[가-힣](?:냐|네|데|고|는|은|야|노|요|다|까|자|군|걸|래|라|게|지)$/;

const TAIL_NOUN = '들|것|늠|넘|놈|년|련|뇬|새끼|새키|색끼|쉐리|자식|충|질|짓|거리|티비|tv|롬|럼|빨|토|물|살|구멍|같은|같|스런|스러운';
const PARTICLE = '아|야|이|가|은|는|을|를|의|에|도|만|랑|로|와|과|요|네|냐|노|누|다|지|으로|에서|에게|한테|이랑|이나|처럼|보다|까지|부터|이라[가-힣]*|라고|라는|라서|라니|이다|입니다|이야|이네|이냐|이노|이고|이지|이었[가-힣]*|였[가-힣]*|인[가-힣]?|임|님|네요|이에요|이아|아이가|스럽[가-힣]*|스러[가-힣]*|하[가-힣]*|해[가-힣]*|했[가-힣]*|한|할|함|된|됨|되[가-힣]*|아서|이네요|네다|이군|군|마|라|셈|이여|대지[가-힣]*|버려[가-힣]*';
/** 접미사 + 조사 */
export const SUFFIX_RE = new RegExp(`^(?:${TAIL_NOUN})*(?:${PARTICLE}){0,2}[ㄱ-ㅎㅏ-ㅣ]*$`);
export const VARIANT_SUFFIX_RE = /^(?:들|놈|년|련|새끼|같은|같)*(?:아|야|이|은|는|을|를|네)?[ㅋㅎㅠㅜ]*$/;
/** '시 발' 뒤에 붙는 말. 조사를 넣으면 '두 시 발을'이 걸린다 */
export const SPACED_SUFFIX_RE = /^(?:놈|년|련|롬|새끼|새키|것|거|들|같은|같)*(?:아|야|네|임|이네|이야|아들아)?[ㄱ-ㅎㅏ-ㅣ]*$/;
/** 욕일 때만 붙는 뒷말 */
export const INSULT_TAIL_RE = /^(?:놈|년(?!도)|련|새끼|새키|롬|럼|아$|같은|것들|[ㅋㅎㅠㅜㄴㄹㅇ])/;

/** 뒤에 뭐가 붙어도 strict에서만 잡는다. '이건 멸치 대가리야' */
export const STRICT_ONLY_WORDS = wordSet('대가리 대갈');

/** AMBIGUOUS_WORDS라도 뒤에 이게 붙으면 욕 (쓰레기새끼, 홍어야) */
export const INSULTING_SUFFIX_RE = /^(?:야$|야[ㅋㅎ]|들아|놈|년(?!도|간)|새끼|새키|같은\s?(?:놈|년|새끼)|충$|충들)/;

/** 단어 첫머리에서만 잡는다. (어금니아빠, 사재기해서) */
export const LEFT_BOUNDED = wordSet('니엄마 니아빠 니애미 니애비 니부모 니할미 니할애비 니미럴 재기해 사정하 가슴만');

export interface GuardContext {
  /** 같은 토큰 안의 앞/뒤 글자 */
  prefix: string;
  suffix: string;
  /** 원문에서 앞 16자 / 뒤 16자 */
  before: string;
  after: string;
  form: string;
  /** 시 발 = space, 시1발 = symbol */
  gap: 'none' | 'symbol' | 'space';
}

const ANIMALS = '강아지|고양이|개|소|말|곰|범|사자|호랑이|늑대|여우|돼지|멧돼지|토끼|쥐|생쥐|새|닭|오리|거위|펭귄|독수리|매|올빼미|부엉이|백조|황새|두루미|거북|거북이|자라|악어|뱀|개구리|상어|고래|돌고래|범고래|물개|물범|바다표범|바다사자|판다|코끼리|기린|하마|코뿔소|원숭이|침팬지|고릴라|사슴|노루|고라니|염소|양|캥거루|코알라|너구리|수달|족제비|담비|다람쥐|박쥐|고슴도치|두더지|치타|표범|재규어|퓨마|하이에나|낙타|말벌|거미|전갈|연어|조개|굴|게|짐승|동물|포유류|조류|어미';
const ANIMAL_BEFORE_RE = new RegExp(`(?:${ANIMALS})(?:의|들의|이|가)?\\s*$`);
const ANIMAL_AFTER_RE = new RegExp(`^\\s*(?:${ANIMALS}|손가락|발가락|줄|치|발톱|꼬리)(?!같|놈|년|야)`);
const BREEDING_RE = /낳|부화|어미|수컷|암컷|둥지|번식|태어|젖을|젖먹|포육|몸길이|서식|양육|기르|키우|돌보|품고|보호색|무리/;

/** true면 욕이 아님 */
export const GUARDS: Readonly<Record<string, (c: GuardContext) => boolean>> = {
  '시발': ({ prefix, suffix, before, after, form, gap }) => {
    if (prefix === '' && /^(?:점|역|택시|자동차|음|유|지|항|열차)/.test(suffix) && form === '시발') return !/^(?:점|역)(?:년|놈|새끼|새키|련|같은)/.test(suffix);
    if (/^시/.test(form) && !INSULT_TAIL_RE.test(suffix) && gap !== 'symbol' && (/\d\s*$/.test(before + prefix) || (gap === 'space' && /(?:^|\s)(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두|몇)\s*$/.test(before)))) return true;
    if (/^\s*(?:열차|기차|비행기|항공|버스|ktx|srt|편)/i.test(after)) return true;
    if (prefix === '' || INTERJECTION_RE.test(prefix)) return false;
    if (/^(?:라|린)/.test(suffix)) return true;
    if (INSULT_TAIL_RE.test(suffix)) return false;
    if (suffix !== '') return true;
    // 김씨 발언, 수박씨 발라 / 브금씨발
    if (/^씨/.test(form)) return /(?:수박|포도|호박|사과|참외|감|해바라기|^[가-힣])$/.test(prefix);
    return !SENTENCE_TAIL_RE.test(prefix);
  },
  '십팔': ({ prefix, suffix, before, after }) => {
    if (/^(?:놈|년(?=[아이놈들]|$)|련|새끼|새키|롬)/.test(suffix) || (suffix === '' && /^\s*(?:놈|새끼|새키|련)/.test(after))) return false;
    if (/^(?:이|삼|사|오|육|칠|팔|구|백|천|만|제)+$/.test(prefix)) return true;
    const alone = suffix === '' && !/^\s*(?:세|살|번|명|개|일|월|년|위|권|회|호|층|시|분|초|원|점|장|차|세기|기|대|인|조|항|금|k|케이|반|평|미터|킬로|센티|급|리|척|마리|만|억|천|도|퍼)/i.test(after);
    if (alone && /^(?:아+|야+|에이|아오|이런|저런|ㅋ+|아이|야이|개)$/.test(prefix)) return false;
    if (alone && prefix === '' && /(?:^|\s)(?:아+|야+|에이|아오|이런|저런|아이|야이|에라이)[\s,.!~]*$/.test(before)) return false;
    return true;
  },
  '병신': ({ prefix, suffix, before, form }) => {
    if (/^(?:고|청|규|체|호|분|속|뢰|상|문|경|약|입)/.test(suffix) && !INTERJECTION_RE.test(prefix)) return true;
    if (form === '병신' && prefix === '' && /^년/.test(suffix)) {
      return !/^년(?:아|들|놈|새끼|같|ㅋ|ㅎ)/.test(suffix) && !/(?:이|저|그|야|이런|저런|미친|개|씨발|시발|니|너)\s*$/.test(before);
    }
    if (form === '병신' && prefix === '' && suffix === '' && /^(?:년|일주|월|일생)/.test(suffix)) return true;
    return false;
  },
  '지랄': ({ suffix }) => /^(?:탄|버섯)/.test(suffix),
  // 엄마없이 자랐다, 아빠없는 아이. 뒤에 욕이 오면 그대로 잡는다
  '엄마없': (c) => parentless(c),
  '아빠없': (c) => parentless(c),
  // 애널 분석, 애널 보고서 (애널리스트 줄임말)
  '애널': ({ suffix, after }) => /^\s*(?:분석|보고서|리포트|리서치|전망)/.test(suffix || after),
  // 5개년 계획
  '개년': ({ prefix, before }) => /\d\s*$/.test(before + prefix),
  '존나': ({ prefix, suffix, before, after, form }) => {
    if (form === '졸라' || form === '쫄라') {
      if (prefix !== '' && !INTERJECTION_RE.test(prefix)) return true;
      if (before.trim() && suffix === '' && /^[\s.,!?]*(?:$|["'”’)])/.test(after)) return true; // "남편이 졸라"
      return /^(?:맨|맸|매|대|댔|서|야|도|줬|주|봤|보)/.test(suffix) || /(?:을|를|에밀|에게|한테|목|허리)\s*$/.test(before);
    }
    return prefix === '기' || /(?:보|현|공|생|의|상|잔|실|자|병|온)$/.test(prefix) || (form === '조낸' && prefix !== '');
  },
  '새끼': ({ prefix, suffix, before, after, form }) => {
    if (form !== '새끼') return form === '새키' && /^(?:우|웠|운|울)/.test(suffix);
    const insult = /^(?:야|들아|같은|놈|년|아$|련|네|냐)/.test(suffix) || /(?:개|씹|씨발|시발|미친|병신|이|저|그|요|니|좆|좃|애|븅신|거지)$/.test(prefix) && !/(?:강아지|고양이|돼지|어미|호랑이|사자|늑대|토끼)$/.test(prefix);
    if (insult) return false;
    if (/(?:우리|오리|예쁜|귀여운)$/.test(prefix) || /(?:^|[^가-힣])(?:우리|내|제|예쁜|귀여운|어린|갓난|[가-힣]+의)\s*$/.test(before + prefix)) return true;
    const animal = ANIMALS.split('|').includes(prefix) && prefix !== '개' && prefix !== '돼지' && prefix !== '쥐' && prefix !== '소' && prefix !== '말';
    if (animal) return true;
    if (prefix === '') {
      const directed = /(?:^|[^가-힣])(?:이|저|그|야|이런|저런|미친|씨발|시발|병신|개|요|니)\s*$/.test(before) && !BREEDING_RE.test(after);
      if (directed) return false;
      if (ANIMAL_AFTER_RE.test(suffix) || ANIMAL_AFTER_RE.test(after)) return true;
      if (ANIMAL_BEFORE_RE.test(before)) return true;
      return BREEDING_RE.test(after) || BREEDING_RE.test(before);
    }
    return false;
  },
  '좆': ({ form, prefix, suffix }) => form !== '좆' && prefix !== '' && suffix !== '' && !INTERJECTION_RE.test(prefix),
  '씹': ({ suffix }) => /^(?:는|어|고|다|던|으|히|지|기|을|은|자|게|었|습|죠|혀|혔|힌|힐|힘|힙|혔|든|거나|던|네|도|음)/.test(suffix),
  '조까': ({ suffix }) => /^지/.test(suffix),
  '미친': ({ suffix, before, after }) =>
    /^(?:듯|척)/.test(suffix) || /^\s*(?:듯|척|영향|효과|파장|파급|피해|존재감|연기|열연|가창력|매력|케미|활약|비주얼|퀄리티|가성비)/.test(after) ||
    /(?:영향|효과|피해|파장|손해|타격|파급|여파)[가-힣]{0,3}\s*(?:[가-힣]+\s+)?$/.test(before) || /(?:까지|에게|에)\s*$/.test(before),
  '꺼져': ({ suffix, before, after }) =>
    /^(?:있|가|간|갔|서|도|버렸|버린)/.test(suffix) || /^\s*(?:있|가는|간|갔|버렸|버린)/.test(after) ||
    /(?:불|빛|등|전원|화면|거품|땅|시동|엔진|조명|폰|컴퓨터|불씨|램프|노트북|pc|tv|에어컨|서버)[가-힣]{0,2}\s*$/i.test(before),
  '뒤져': ({ suffix, before, after }) => /^(?:보|봐|본|봤|서|찾)/.test(suffix) || /^\s*(?:보|봐|본|봤|찾)/.test(after) || /[을를]\s*$/.test(before),
  '뒤지': ({ before }) => /[을를]\s*(?:샅샅이\s*)?$/.test(before),
  '닥쳐': ({ before, suffix }) => /^(?:오|올|온|왔|와|서)/.test(suffix) || /[이가에]\s*$/.test(before),
  '한남': ({ suffix, after }) => /^\s*(?:동|대교|ic|더\s?힐|뉴타운|\d|제|오거리|더힐|역|대학교|대|재개발|나인원)/i.test(suffix || after),
  '보지': (c) => verbEnding(c),
  '자지': (c) => verbEnding(c),
  '등신': ({ prefix, suffix }) => /(?:\d|[이삼사오육칠팔구십])$/.test(prefix) || /^(?:대|불)/.test(suffix),
  '개소리': ({ after, before }) => /^\s*(?:가|를)?\s*(?:들리|들린|들렸|짖)/.test(after) || /(?:멍멍|이웃집)\s*$/.test(before),
  '니미': ({ before }) => /[가-힣]$/.test(before),
  '염병': ({ prefix }) => /[전감화]$/.test(prefix),
  '야스': ({ prefix, suffix, after }) => prefix !== '' || !/^(?:하(?!루|시|라)[가-힣]*|함|할|해|했[가-힣]*|각|를|[ㄱ-ㅎ]+)?$/.test(suffix) || /^\s*[(（]/.test(after),
  '쇼타': ({ suffix }) => /^임/.test(suffix),
  '이기야': ({ suffix, after }) => /^\s*하/.test(suffix || after),
  '뒈질': ({ suffix }) => /^세라/.test(suffix),
  '호로': ({ before, prefix, after }) => /\d\s*$/.test(before + prefix) || /^\s*(?:록|롱|비)/.test(after)
};

function parentless({ suffix, after }: GuardContext): boolean {
  return /^(?:이|는)/.test(suffix) && !/새끼|새키|놈|년(?!도)|련/.test(suffix + after);
}

/** 보다, 자다의 활용형 (보지 않는다, 자지 마) */
function verbEnding({ prefix, suffix, before, after }: GuardContext): boolean {
  if (/^(?:도|는|를|만|조차|마저|까지|들)?$/.test(suffix) && /^\s*(?:않|안|못|마[라세요시]?|말|아니|그래|뭐|요)/.test(after)) return true;
  if (/^(?:도|는|를|만)?(?:않|못|마|말|요|그래|뭐)/.test(suffix)) return true;
  if (prefix === '' && /(?:못|안|잘|더|다시|두고|먼저|직접|한번|번|거의|아직|제대로|자주|일찍|늦게|푹|함께|같이|[가-힣][을를어아해]|나|것|수|건)\s+$/.test(before) && !/(?:니|네|너|내|이년|그년)\s*$/.test(before)) return true;
  return false;
}

/** 단어 중간에 있어도 잡는다 */
export const STRONG_ENGLISH = words(`
  fuck fcuk fukc fuk shit bitch biatch nigger nigga cunt faggot pussy asshole whore blowjob dildo motherf porn slut bastard dumbass jackass wanker cocksuck dickhead
`).filter((w) => w.length >= 4);

export const BUILTIN_ENGLISH = words(`
  fuck fuk fck fack fucker fuckers fucking motherfucker motherfuckers sex sexy shit bitch biatch beotch ass asshole dumbass jackass bastard
  dick cock pussy passy cunt slut whore retard faggot nigger nigga chink gook spic kike wetback bullshit dipshit cocksucker twat wanker bollocks
  prick douchebag scumbag skank cum cumshot blowjob handjob rimjob dildo porn hentai rape rapist pedophile nazi stfu gtfo kys motherless fatherless
`);

/** 욕이 들어 있는 정상 단어 */
export const SAFE_ENGLISH = wordSet(`
  shitake shiitake scunthorpe scunthorpes mishit mishits mishitting cushitic pornic pornichet
  assassin assassins cocktail cocktails peacock peacocks hancock hitchcock shuttlecock weathercock cockpit cockpits
  sussex essex middlesex unisex sextant sextet bastardville dickens
`);

/** 메시지 전체가 이것뿐일 때만 잡는다. 문장 안에서는 나이나 약어와 구분이 안 됨 */
export const SOLO_SHORTHAND: ReadonlyMap<string, { category: FilterCategory; root: string }> = new Map([
  ['ss', { category: 'sexual', root: 'ㅅㅅ' }],
  ['sb', { category: 'profanity', root: 'ㅅㅂ' }],
  ['tq', { category: 'profanity', root: 'ㅅㅂ' }],
  ['18', { category: 'profanity', root: '십팔' }],
  ['1818', { category: 'profanity', root: '십팔' }],
  ['wf', { category: 'profanity', root: 'ㅈㄹ' }],
  ['tr', { category: 'profanity', root: 'ㅅㄲ' }]
] as const);

/** 나이, 번호, 약어로도 흔해서 strict에서만 차단 */
export const STRICT_SOLO = wordSet('18 ss sb');

export const REVERSED_WORDS: ReadonlyMap<string, string> = new Map([
  ['발시', '시발'], ['랄지', '지랄'], ['끼새', '새끼'], ['나존', '존나']
]);

/** 추가 예외 */
export const EXTRA_EXCEPTIONS = `
수뇌부|시발점|시발역|시발택시|시발자동차|출발기차|고자질|수박씨|포도씨|호박씨|박씨|이십팔|개시발점
새끼손가락|새끼발가락|새끼고양이|새끼강아지|새끼호랑이|새끼줄|보지마|보지말|보지않|보지못|해보지|가보지|알아보지|물어보지|찾아보지|써보지|들어보지|만나보지
발기인|발기문|시바견|시바이누|보지도않|잠자지|오랄비|오랄테스트|호모사피엔스|운지버섯|운지법|자지러지|보자기|애미레이트|야동면|보지원|자지원|초보지원|후보지원
음란물유포|정보통신망|사정하에|삼시세끼|깜둥이다|엄창난|개똥벌레|미친존재감|니미츠|자위대|자위권|자위적|병신일주|망할지|창녀석|별창고
페도라|불알친구|부랄친구|불알 친구|부랄 친구
ばかり|バカンス|シナリオ|シナジー|カスタ|カステラ|マスカス|チョンマゲ|ブスケ|しねま|しかしね|かすみ|かすか|あほうどり|ごみばこ|ボケ味|サブス|ゴミムシ|うざいな
司马迁|司马懿|司马光|司马昭|司马相如|司马炎|司马师
`.trim().split(/[|\n]/);

export const QWERTY_DIRECT: ReadonlyMap<string, { category: FilterCategory; root: string }> = new Map([
  ['tqkf', { category: 'profanity', root: '시발' }],
  ['tlqk', { category: 'profanity', root: '시바' }],
  ['tqtq', { category: 'profanity', root: 'ㅅㅂ' }],
  ['qtqt', { category: 'profanity', root: 'ㅂㅅ' }],
  ['aksgka', { category: 'hate', root: '한남' }]
] as const);

export const ROMANIZED: ReadonlyMap<string, { category: FilterCategory; root: string }> = new Map<string, { category: FilterCategory; root: string }>(
  [
    ...words('sibal ssibal shibal siibal ssibbal sibbal ssipal sipal shibbal sibalnom ssibalnom sibalnoma ssibalnoma').map((w) => [w, { category: 'profanity', root: '시발' }] as const),
    ...words('byungsin byeongsin byungshin byeongshin').map((w) => [w, { category: 'profanity', root: '병신' }] as const),
    ...words('gaesaekki gaesaeki gaeseki gaesekki gaesaggi').map((w) => [w, { category: 'profanity', root: '개새끼' }] as const),
    ...words('jiral jiralhane').map((w) => [w, { category: 'profanity', root: '지랄' }] as const)
  ]
);
