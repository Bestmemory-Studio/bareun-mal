import type { FilterCategory, FilterMatchMethod } from './types';

export interface PatternRule {
  category: FilterCategory;
  root: string;
  matchedBy: FilterMatchMethod;
  /** 카테고리 가중치에 곱하는 값 */
  weight: number;
  /** 차단하지 않고 점수만 준다 */
  ambiguous?: boolean;
  pattern: RegExp;
  accept?: (match: string, before: string, after: string) => boolean;
}

const rule = (
  category: FilterCategory, root: string, matchedBy: FilterMatchMethod, pattern: RegExp,
  extra: Partial<Omit<PatternRule, 'category' | 'root' | 'matchedBy' | 'pattern'>> = {}
): PatternRule => ({ category, root, matchedBy, weight: 1, pattern, ...extra });

const letters = (s: string): number => (s.match(/[a-z]/gi) ?? []).length;

/**
 * 사전으로 못 잡는 패턴.
 * 기호 반복에 *나 +를 쓰면 긴 입력에서 멈춘다. {0,3}처럼 상한을 둘 것.
 */
export const PATTERN_RULES: readonly PatternRule[] = [
  // 한글
  rule('profanity', '년아', 'pattern', /(?<=^|[^가-힣])(?:(?:이|그|저|미친|개|씨발|시발|잡|쌍|병신|망할|못된|나쁜|더러운|걸레|화냥|창|씹|똥|또라이|김치|된장|도라이|요|썩을)\s?)?년(?:아|야|놈)(?=$|[\s.,!?ㅋㅎ])/g),
  rule('profanity', '년아', 'pattern', /(?<=^|[^가-힣])(?:이|그|저|미친|개|잡|쌍|걸레|씹|똥|김치|된장)년들?(?=$|[^가-힣]|[이은을의아])/g, {
    // 5개년 계획
    accept: (m, before, after) => !(/^개/.test(m) && /\d\s?$/.test(before)) && (!/^이/.test(m) || !/^\s*(?:동안|만에|뒤|후|전|간)/.test(after))
  }),
  rule('sexual', '딸치', 'pattern', /(?<=^|[^가-힣])(?:폭|광|연)딸(?=$|[^가-힣])|(?<=^|[^가-힣])딸(?:딸이|쳤|친다|칠래)/g),
  rule('profanity', '좆같', 'pattern', /졷같|죶같|줫같|ㅈ같|(?<=^|[^가-힣])족같(?:은|네|다)/g),
  rule('profanity', '병신', 'pattern', /(?<=^|[^가-힣])(?:병|빙|븅|등)\s?시\s?나(?=$|[\s.,!?ㅋㅎ])/g),
  rule('profanity', '시발', 'pattern', /시8(?=놈|년|새끼|롬|ㅋ|$|[^\d가-힣:.시분])/g, { accept: (_m, before) => !/[\d가-힣]\s?$/.test(before) }),
  rule('hate', '고인비하', 'pattern', /mc\s?(?:무현|정희)|노무현\s?자살/gi),
  rule('slang', '뒤지다', 'pattern', /뒤진다|뒤질(?:래|놈|년|듯|줄|때|수)|뒤져라|뒤졌(?:으면|노|냐|네|음|다)|뒤지(?:길|게\s?(?:패|맞))/g, { accept: (_m, before) => !/[을를]\s?(?:샅샅이\s?)?$|[가-힣]$/.test(before) }),
  rule('slang', '비속어', 'pattern', /깝죽대|엿같|개같(?:은|네|다|이)|씹같/g),
  rule('sexual', '성희롱', 'context', /(?:강간|따먹|윤간)\s?(?:하고\s?싶|할까|해\s?버|해줄|당하고\s?싶|각|고\s?싶|을래|어\s?버)/g),
  rule('sexual', '따먹', 'pattern', /따먹(?:자|어|었|을|고|힌|혔)/g, {
    accept: (_m, before) => !/(?:열매|과일|사과|감|포도|딸기|배|점수|땅|구슬|딱지|돈|귤|체리|오디|버찌|꿀|석류|나무|복숭아|서리)[가-힣]{0,2}\s*$/.test(before)
  }),
  rule('sexual', '섹스', 'bypass', /[섹쎅]\s?[ㅅㅆ](?![ㄱ-ㅎ])|(?<![ㄱ-ㅎ])[ㅅㅆ][섹쎅]/g),
  rule('profanity', '뻐큐', 'bypass', /(?<=^|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])ㅗ{1,20}(?=$|[\s"'`.,!?~@#$%^&*()[\]{}<>/\\|_-])/g),
  rule('profanity', '뻐큐', 'bypass', /凸|(?<![\w가-힣])_\s?[ㅣ|]\s?_(?!\w)/g),
  rule('profanity', '시발', 'bypass', /人\s?[丨|lIㅣ1]\s?[廿艹甘ㅂ]\s?[卜ㅏㅓ]?\s?[己ㄹ乙]?/g),
  rule('profanity', '초성비속어', 'bypass', /丕?\s?刀\s?[卜ㅏㅓ]\s?[己ㄹㅂ]?\s?人\s?[丨|lI]?\s?[廿艹ㅂ]?/g),
  rule('profanity', '애미', 'bypass', /(?<![a-zA-Z0-9가-힣])(?:L\s?[I1!|lㅣ]\s?[O0ㅇ]\s?H|[ㄴL]\s?[ㅣI1!|l]\s?(?:애|[ㅇO0]\s?[ㅐH]))\s?(?:미|ㅁ\s?ㅣ|ㅁ)(?![a-zA-Z0-9가-힣])/gi),
  rule('profanity', '18놈', 'bypass', /(?<!\d)(?:18|①⑧|10|⑩)(?:\s?(?:놈|새끼|새키|련(?![가-힣]))|년(?=아|들아|놈))/g),
  rule('profanity', '십팔', 'bypass', /(?<=^|[\s,.!?])(?:아+|야+|에이|아오|이런|저런|아이|야이|에라이|ㅋ+)[\s,.!~]{0,3}18(?=$|[\sㅋㅎㅠ!?~.,])(?!\s?(?:세|살|번|명|개|일|월|년|위|권|회|호|층|시|분|초|원|점|장|차|기|대|인|조|항|금|k|반|평|급|도|퍼|%|m|km|kg|홀|-|~\d|\.\d|:\d|,\d))/gi),
  rule('profanity', '시발', 'bypass', /(?<=^|[^가-힣])(?:[ㅅㅆ人][^가-힣\s]{0,3}[발빨팔봘벌]|[시씨](?:ㅂ|1ㅂ)(?=$|[^가-힣0-9ㅏ-ㅣ]))/g, {
    accept: (m) => !/[,·/、]/.test(m)
  }),
  rule('profanity', '시발', 'bypass', /\bss?i\s?bb?al\b|시\s?bal\b/gi),
  rule('profanity', '초성비속어', 'bypass', /(?<![ㄱ-ㅎㅏ-ㅣ가-힣])ㅁㅊ\s?(?:놈|년|ㄴ(?![ㄱ-ㅎ])|새끼|새키|련)/g),
  rule('profanity', '병신', 'bypass', /(?<=^|[^가-힣])(?:ㅂ[^가-힣\s]{0,3}[신싄]|병(?:ㅅ|1ㅅ)(?=$|[^가-힣0-9]))/g, { accept: (m) => !/[,·/、]/.test(m) }),
  rule('profanity', '지랄', 'bypass', /(?<=^|[^가-힣])(?:지ㄹr|ㅈ[^가-힣\s]{0,3}[랄뢀])/gi, { accept: (m) => !/[,·/、]/.test(m) }),
  rule('profanity', '좆까', 'bypass', /(?<=^|[^가-힣ㄱ-ㅎ])ㅈ\s?까(?=$|[^가-힣]|라|세|고|지)/g),
  rule('profanity', '좆까', 'context', /(?:좆|줫|좃|ㅈ)\s?(?:이나\s?)?까(?:잡숴|잡수|먹|드|라|세|지|고|는|면)/g),
  rule('profanity', 'ㅈ됨', 'bypass', /(?<=^|[^가-힣ㄱ-ㅎ])ㅈ\s?(?:됨|됐|된|되|망|밥|만한|만아)/g),
  rule('profanity', 'ㅅㅂ', 'bypass', /(?<![a-zㄱ-ㅎㅏ-ㅣ가-힣])(?:ㅅ\s?b|s\s?ㅂ)(?![a-zㄱ-ㅎㅏ-ㅣ])/gi),
  rule('sexual', 'ㅅㅅ', 'bypass', /(?<![a-zㄱ-ㅎㅏ-ㅣ가-힣])(?:ㅅ\s?s|s\s?ㅅ)(?![a-zㄱ-ㅎㅏ-ㅣ])/gi),
  rule('profanity', 'ㅅㅂ', 'bypass', /(?<![a-z0-9])sb\s?(?=놈|년(?!도)|새끼|새키|련)/gi),
  rule('sexual', 'ㅅㅅ', 'bypass', /(?<![a-z0-9])ss\s?(?=하자|할래|하고\s?싶|하실)/gi),
  rule('slang', '닥쳐', 'bypass', /(?<=^|[^가-힣])ㄷ(?:r|ㅏ|ㅏㄱ)쳐/gi),
  rule('profanity', '느그마', 'pattern', /(?<=^|[^가-힣])(?:느금마?|늑금마?|늑근마|느근마|느그마|느rm마?|느ㅇㅁ마?|느ㄱㅡ마?)/gi, {
    accept: (m, _b, after) => m.length > 2 || !/^(?:하|한|해)/.test(after)
  }),
  rule('profanity', '애미', 'pattern', /(?<=^|[^가-힣])애(?:미|ㅁㅣ|ㅁ)(?=$|[^가-힣ㄱ-ㅎㅏ-ㅣ])/g),
  rule('profanity', '시발점', 'pattern', /시발점\s?(?:같은\s?)?(?:년(?!도)|놈|새끼|새키|련)/g),
  rule('profanity', '개새끼', 'pattern', /(?<=^|[^가-힣])[개게걔계](?:[싯싓씟쒸쒻씨][빨발팔벌]|[새쌔세쎄섀셰쉐][끼키퀴쾨끠])/g),
  rule('hate', '일베기호', 'bypass', /\^슨\^|\^노\^/g),
  rule('hate', '나치', 'bypass', /卐/g),
  rule('profanity', '패드립', 'context', /(?<=^|[^가-힣])(?:니|네|너|느그|너희|너네)\s?(?:엄마|어머니|애미|아빠|아버지|애비|할미|할애비|누나|여동생)[가-힣]{0,2}\s?.{0,10}?(?:하늘나라|뒤졌|뒈졌|죽었|없냐|없네|없지|없으시냐|안\s?계시|창녀|창년|걸레|보지|자지|홀수|따먹)/g),
  rule('profanity', '패드립', 'context', /(?<=^|[^가-힣])(?:니|느그)\s?(?:엄마|애미|아빠|애비|할미|할애비|누나|여동생|부모|할배|할매)/g, { weight: 0.94 }),
  rule('profanity', '패드립', 'context', /(?<=^|[^가-힣])(?:엄마|어머니|애미|아빠|아버지|애비|부모|부모님)(?:가|는|이|은|도)?\s?(?:뒤졌|뒈졌|창녀|창년|홀수|없냐|없으시냐|없으신가|없나봐|없노)/g, { weight: 0.96 }),
  rule('sexual', '성희롱', 'context', /(?:가슴|엉덩이|팬티|속옷|보지|자지)[가-힣]?\s?.{0,6}?(?:만져줄|만질래|만지고\s?싶|보여줘|보여줄래|벗어봐|벗어\s?줘|핥아|빨아줘|빨고\s?싶)|다리\s?(?:좀\s?)?벌려(?:봐|줘|라)/g, { weight: 0.95 }),
  rule('sexual', '성희롱', 'context', /(?:나랑|오빠랑|둘이서|단둘이)\s?.{0,8}?(?:자자|잘래|할래|박자)(?=$|[\s.,!?ㅋㅎㅠ~])/g, {
    weight: 0.94, accept: (m) => /자자|잘래|박자|오늘\s?밤/.test(m)
  }),
  rule('sexual', '성희롱', 'context', /(?:모텔|호텔|러브호텔|무인텔|자취방)(?:에|로|으로|에서)?\s?.{0,4}?(?:가자|갈래|자자|들어갈래|따먹|박자)(?=$|[\s.,!?ㅋㅎㅠ~])/g, { weight: 0.94 }),
  rule('slang', '자해유도', 'context', /(?<=^|[^가-힣a-z])(?:나가|그냥|빨리|어서|제발|좀|가서|go)\s?(?:나가\s?)?(?:뒤져|뒤지|디져|뒈져|자살해|죽어)(?:라|버려|줘|$|(?=[\s.,!?ㅋㅎ]*$))/gi, { weight: 1.27 }),
  rule('slang', '자해유도', 'context', /\bkill\s?yourself\b/gi, { weight: 1.27 }),
  rule('profanity', '시발', 'filler_bypass', /(?<![가-힣])[시씨][가나다라마바사하이오으][발벌팔빨](?=$|[^가-힣]|놈|년|새끼|아)/g, { weight: 0.95, accept: (m) => !/[시씨]나[발빨]|시가[발]/.test(m) || m === '시가발' }),
  rule('profanity', '병신', 'filler_bypass', /(?<![가-힣])[병븅][가나다라마바사아자차카타파하이오으][신](?=$|[^가-힣]|놈|년|새끼|아|같)|(?<![가-힣])지[가나다라마바사하][랄](?=$|[^가-힣]|하)/g, { weight: 0.95 }),

  // 영문
  rule('english', 'fuck', 'bypass', /(?<![a-z])f+[\s*._-]{0,3}[u*._-]{1,8}[\s*._-]{0,3}c+[\s*._-]{0,3}k+/gi),
  rule('english', 'bitch', 'bypass', /(?<![a-z])b[\s*._-]{0,3}[i!1*]{1,8}[\s*._-]{0,3}t[\s*._-]{0,3}r?[\s*._-]{0,3}c[\s*._-]{0,3}h(?!(?!e[sd]\b)[a-z])/gi),
  rule('english', 'shit', 'bypass', /(?<![a-z0-9])[$s5§][\s*._-]{0,3}h[\s*._-]{0,3}[i!1*]{1,8}[\s*._-]{0,3}t(?![a-z])/gi),
  rule('english', 'asshole', 'bypass', /(?<![a-z])a\s?[$s5§]\s?[$s5§]\s?h\s?[o0]\s?l\s?e/gi),
  rule('english', 'pussy', 'bypass', /(?<![a-z])p[\s*._-]{0,3}[u*]{1,8}[\s*._-]{0,3}[$s5§][\s*._-]{0,3}[$s5§][\s*._-]{0,3}y(?![a-z])/gi),
  rule('english', 'cunt', 'bypass', /(?<![a-z])c[\s*._-]{0,3}[u*]{1,8}[\s*._-]{0,3}n[\s*._-]{0,3}t(?![a-z])/gi),
  rule('english', 'dumbass', 'bypass', /\bdumb\s?ass(?:es)?\b/gi),
  rule('sexual', 'sex', 'bypass', /(?<![a-z0-9_.])[$s5§]{1,8}[\s*._-]{0,2}[e3€]{1,8}[\s*._-]{0,2}x{1,8}y?(?![a-z0-9_])/gi, { accept: (m) => letters(m) >= 2 }),
  rule('sexual', 'sex', 'bypass', /(?<=^|\s)s\*x(?=$|[\s.,!?])/gi),
  rule('english', 'insult', 'context', /\b(?:eat my ass|suck my dick|shut the fuck up|piece of shit|dumb ass)\b/gi, { weight: 0.93 }),
  rule('english', 'your mother', 'context', /\b(?:ur|yo)\s(?:mother|mom|mum|mama)\b/gi, { weight: 0.92 }),
  rule('english', 'your mother', 'context', /\byour\s(?:mother|mom|mum|mama)\b/gi, { weight: 0.92, ambiguous: true })
];

/** 이모지, 디스코드 이모지 코드 */
export const EMOJI_RULES: readonly PatternRule[] = [
  rule('profanity', '뻐큐', 'emoji', /🖕|:middle_finger(?:_tone\d)?:|:fu:/gi),
  rule('sexual', '섹스', 'emoji', /👉\s?👌|👌\s?👈|:ok_hand:\s?:point_right:|:point_right:\s?:ok_hand:|🍆\s?(?:🍑|💦)|🍑\s?(?:🍆|💦)/gi),
  rule('sexual', '자지', 'emoji', /🍆|:eggplant:/gi, { ambiguous: true }),
  rule('sexual', '보지', 'emoji', /🍑|:peach:/gi, { ambiguous: true }),
  rule('sexual', '정액', 'emoji', /💦|:sweat_drops:/gi, { ambiguous: true }),
  rule('profanity', '커스텀이모지', 'emoji', /<?a?:[a-z0-9_+-]{0,32}?(?:fuck|shit|bitch|dick|cock|pussy|cunt|sex|porn|nazi|sibal|byungsin|middle_finger)[a-z0-9_+-]{0,32}:(?:\d{1,24}>)?/gi, {
    accept: (m) => !/cocktail|peacock|cockroach|cockpit|sussex|essex|unisex|shiitake/i.test(m)
  })
];

const ATTACHMENT_EXT = /\.(?:png|jpe?g|gif|webp|mp4|mov)(?=$|[?#)\]>"'])/i;
const ATTACHMENT_WORD = /(?:^|[^a-z])(?:fuck|shit|bitch|dick|cock|pussy|cunt|middle[_-]?finger|sibal|sex|porn)(?:$|[^a-z]|ing|er|s(?![a-z]))/i;

/** fuck_you.png */
export function findProfaneAttachments(text: string): Array<{ start: number; end: number }> {
  const out: Array<{ start: number; end: number }> = [];
  const ext = /\.(?:png|jpe?g|gif|webp|mp4|mov)/gi;
  if (!ext.test(text)) return out;
  const token = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = token.exec(text)) !== null) {
    if (m[0].length <= 2048 && ATTACHMENT_EXT.test(m[0]) && ATTACHMENT_WORD.test(m[0])) out.push({ start: m.index, end: m.index + m[0].length });
  }
  return out;
}

export const DIRECTED_ATTACK_RE = /(?:^|[\s,.!?])(?:너|니|네|느그|너희|니가|네가|이새끼|그새끼|저새끼|이년|그년|저년|이놈|그놈|저놈|당신|니놈|니년|you|u|ur|your)(?:$|[\s,.!?는은이가을를도한테에게])/i;
export const AMPLIFIER_RE = /존나|졸라|미친|돌은|(?:^|[\s,.!?])(?:개|씹|핵|왕)(?=[가-힣])|fucking|motherfucking|goddamn/i;
export const QUOTED_OR_META_RE = /["'「『][^"'「『」』\n]{1,25}["'」』]\s?(?:라고|이라고|라는|이라는|란|이란|을|를)|욕설\s?(?:필터|테스트|감지|예시)|쓰지\s?말|하지\s?말|금지어/;
