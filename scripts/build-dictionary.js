const fs = require('fs');
const path = require('path');

// 변형을 만들다 보면 나오는 정상 단어 (조카, 새기, 배치)
const VARIANT_COLLISIONS = new Set(require('./variant-collisions.json'));

const CHOSUNG = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNGSUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const JONGSUNG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

const CONSONANT_SHIFTS = {
  'ㄱ': ['ㄲ', 'ㅋ'],
  'ㄲ': ['ㄱ', 'ㅋ'],
  'ㄷ': ['ㄸ', 'ㅌ'],
  'ㄸ': ['ㄷ', 'ㅌ'],
  'ㅂ': ['ㅃ', 'ㅍ'],
  'ㅃ': ['ㅂ', 'ㅍ'],
  'ㅅ': ['ㅆ', 'ㄸ'],
  'ㅆ': ['ㅅ', 'ㄸ'],
  'ㅈ': ['ㅉ', 'ㅊ'],
  'ㅉ': ['ㅈ', 'ㅊ']
};

const VOWEL_SHIFTS = {
  'ㅏ': ['ㅑ', 'ㅓ', 'ㅐ', 'ㅘ'],
  'ㅐ': ['ㅔ', 'ㅒ', 'ㅖ', 'ㅟ', 'ㅣ'],
  'ㅓ': ['ㅕ', 'ㅏ'],
  'ㅔ': ['ㅐ', 'ㅖ', 'ㅟ'],
  'ㅗ': ['ㅛ', 'ㅜ'],
  'ㅜ': ['ㅠ', 'ㅗ'],
  'ㅡ': ['ㅜ', 'ㅣ'],
  'ㅣ': ['ㅢ', 'ㅟ', 'ㅚ', 'ㅐ']
};

const EN_TO_KR_TRANSLITERATIONS = [
  '도그베이비', '도그벱', '선오브비치', '썬오브비치', '썬오브어비치', '마더파커', '마더퍼커',
  '왓더퍽', '왓더뻑', '홀리쉿', '홀리쉣', '불쉿', '불쉣', '애스홀', '에스홀', '덤애스', '덤에스',
  '딕헤드', '칵서커', '피스오브쉿', '셧더퍽업', '퍽유', '뻑유', '퍼킹', '뻐킹', '비치', '빗치'
];

const EN_PREFIXES = [
  '', 'mother', 'bull', 'dumb', 'jack', 'dip', 'dick', 'cock', 'shit', 'fuck', 'ass', 'goddamn', 'bat', 'horse', 'dog'
];

const EN_SUFFIXES = [
  '', 's', 'es', 'ed', 'ing', 'er', 'ers', 'y', 'ie', 'head', 'face', 'hole', 'bag',
  'wad', 'tard', 'wit', 'stain', 'stick', 'fuck', 'shit', 'ass', 'wipe', 'sucker', 'licker'
];

const SEEDS = {
  profanity: {
    roots: [
      '시발', '씨발', '시팔', '씨팔', '십팔', '슈발', '시벌', '씨벌', '시바', '씨바', '시방', '싯팔', '씹할', '쓋발', '싀발', '싀팔', '씌팔', '쉬팔', '슈팔', '시봘', '씨봘',
      '시부랄', '씨부랄', '쉬발', '쒸발', '씨불', '씌발', '야발', '씨파', '시파', '씨랼', '씨바알', '씨댕',
      '병신', '븅신', '빙신', '비응신', '뷰웅신', '병딱', '븅딱', '등신', '따까리', '빌어먹을', '염병', '엠병', '옘병', '뼝신', '븽신',
      '새끼', '쌔끼', '썌끼', '세끼', '쉐끼', '색끼', '십새', '씹새', '땍끼', '쉐꺄', '색희', '새키', '십새끼', '씹새끼', '샊이', '썎이', '색기', '샊기', '썎기', '쒻', '싓', '썌쾨',
      '지랄', '찌랄', '지럴', '지롤', '쥐랄', '이지랄', '지랄맞', '지랄하', '짓랄', '짇랄', '제기랄', '육시랄', '육갑떨', '육갑하',
      '좆', '좃', '졷', '죶', '존나', '졸라', '존니', '조까', '좆까', '좃까', '졳까', '죶까', '좆같', '좃같', '조까튼', '좆가튼', '좆밥', '좃밥',
      '좆만이', '좆물', '좆대가리', '좆심', '좆집', '좆빨러',
      '썅', '씨앙', '씨양', '썅년', '썅놈', '개쌍',
      '뻐큐', '뻑유', '뻐킹', '퍼큐', '퍽유', '빠큐', '뻑킹',
      '호로', '후레', '잡놈', '잡년', '쌍놈', '쌍년', '개새', '개색', '개자식', '개놈', '개년', '개씹',
      '느금마', '느근마', '느그엄마', '느그애미', '느그애비', '니애미', '니애비', '니미럴', '니미씹', '니미', '니기미', '니미뽕', '지기미', '지끼미',
      '엠창', '엄창', '애미뒤', '애비뒤', '애미없', '애비없', '엄마없', '아빠없', '애미디진', '애비디진',
      '느그부모', '니부모', '느그어미', '느그아비', '니엄마', '니아빠', '니할미', '니할애비', '고아새끼', '고아년', '고아놈',
      '느금', '느금빠', '늑금마', '느개비', '너검엄빠', '줫까', '줫이나까', '좆이나까',
      '씹', '씹구멍', '씹년', '씹덕', '씨방새', '씹쓰레기', '씹지랄', '씹창', '씹치남', '십장생',
      '씨부려', '씨부리', '조카튼', '샛끼', '색히', '색키', '쌕끼', '섀끼', '셰끼', '좆소', '좆됐', '좆되', '좆됨', '좃망', '좆망', '존만', '족같', '쓰벌', '쓰발', '스벌', '시펄', '씨펄', '쒸벌', '씨뻘', '쒸펄', '니애미', '느금마', '앰창', '개새끼', '개색기', '개섹기', '개세끼', '개쉐이', '개쉐리', '미친놈', '미친년', '썅것', '쌍놈', '병쉰', '븅쉰', '빙쉰', '병싄', '지뢀', '쥐럴', '존내', '조낸', '쫀나', '졸나',
      ...EN_TO_KR_TRANSLITERATIONS
    ],
    chosung: [
      'ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', 'ㅅㄲ', 'ㅆㄲ', 'ㅈㄹ', 'ㅇㅈㄹ', 'ㅈㄲ', 'ㅈㄴ',
      'ㄴㄱㅁ', 'ㄴㅇㅁ', 'ㄴㄱㅃ', 'ㄴㅇㅂ', 'ㅇㅁㅊ', 'ㄲㅈ', 'ㄷㅊ', 'ㅁㅊ', 'ㅆㅍ', 'ㅅㅍ', 'ㅇㅁㄷ', 'ㅇㅂㄷ', 'ㄷㅅ', 'ㄴㄱㅂ'
    ],
    expandPhonetics: true
  },
  slang: {
    roots: [
      '닥쳐', '닭쳐', '아가리', '주둥이', '주댕이', '아갈', '주둥아리',
      '꺼져', '뒤져', '뒈져', '디져라', '디진다', '뒤질래', '뒈질', '뒤지', '뒈지',
      '미친', '또라이', '돌아이', '머저리', '모지리', '빡대가리', '병맛', '쪼다', '호구', '찐따', '미친년', '미친놈', '버러지', '쓰레기',
      '엿먹어', '엿같', '개같', '씹같', '쿠소', '개소리', '개드립', '개돼지', '깝치', '깝죽', '싸가지', '지껄이', '까불지마',
      '개쓰레기', '개자식', '개지랄', '개차반', '거지새끼', '거렁뱅이', '경을칠놈', '그지깽깽이', '꼬붕', '꼴통',
      '당나귀사촌', '닭대가리', '새대가리', '돌대가리', '돼지새끼', '되놈', '떙중', '땡추', '떨거지', '똘마니', '똘추', '똥개', '띨빵', '띨띨이', '딸피',
      '렉카충', '맹추', '말하는가축', '망나니', '망할놈', '매국노', '반푼이', '밴댕이소갈딱지', '불한당', '비틱', '빠가', '빡추', '삐꾸',
      '상폐녀', '얼간이', '여편네', '오랑캐', '쥐새끼', '짜져있어', '째져있어', '쩌리', '쫄보', '찌질이', '찌랭이', '찐찌버거', '처먹다', '추남', '추녀',
      '폐급', '폐녀자', '허세충', '허접쓰레기', '호랑말코',
      '쓰레기새끼', '쓰레기같은', '인간쓰레기', '미친새끼', '떡치', '싸지르', '머가리', '대가리', '대갈', '대갈통', '기레기', '개독', '개빡', '개역겹', '꼬라지', '병맛'
    ],
    chosung: ['ㄷㅊ', 'ㅁㅊ', 'ㄲㅈ', 'ㅆㄱㅈ'],
    expandPhonetics: false
  },
  sexual: {
    roots: [
      '보지', '자지', '좌지', '꼬추', '곧휴', '정액', '섹스', '야스', '야동', '자위', '딸딸이', '불알', '부랄',
      '똥구멍', '똥꼬', '오나홀', '딸치', '잠지', '칭코', '보짓', '자짓', '보짓물', '자짓물', '잦이', '쟈지', '섹파', '폰섹',
      '따먹', '떡치', '보빨', '좆빨', '걸레', '창년', '창녀', '갈보', '매춘', '윤락',
      '유두', '꼭지', '클리', '클리토리스', '애널', '후장', '질싸', '질내사정', '강간', '윤간', '근친', '로리', '쇼타',
      '음경', '음부', '성교', '성관계', '오르가즘', '페니스', '바기나', '딜도', '바이브레이터', '콘돔',
      '가슴만', '젖꼭지', '젖통', '왕젖', '거유', '빈유', '노브라', '팬티벗', '속옷벗', '알몸', '나체',
      '사정하', '발기', '풀발', '조루', '지루', '능욕', '성노예', '변태새끼', '색마', '음란', '오랄',
      '사카시', '오나니', '펠라', '펠라치오', '커닐링구스', '핸드잡', '블로잡', '풋잡', '파이즈리',
      '스와핑', '원나잇', '조건만남', '몸캠', '영통섹', '자위행위', '야설', 'hentai',
      '남창', '창남', '별창', '보슬아치', '보전깨', '보추', '보빨러', '빠구리', '빨통', '로리콘', '페도', '쇼타콘',
      '육변기', '화냥년', '환향녀', '후빨', '양공주', '논다니'
    ],
    chosung: ['ㅅㅅ', 'ㅇㄷ', 'ㅈㅇ', 'ㅂㅈ', 'ㅈㅈ', 'ㄲㅊ', 'ㅇㄴㅎ', 'ㅈㄲ', 'ㅍㅅ', 'ㅅㅋㅅ'],
    expandPhonetics: false
  },
  hate: {
    roots: [
      '한남', '한남충', '김치남', '한녀', '한녀충', '김치녀', '페미나치', '꼴페미', '피싸개', '도구년', '설거지론', '보슬아치', '자슬아치', '된장녀', '맘충', '냄져', '버팔로', '메갈리아', '메퇘지',
      '틀딱', '틀딱충', '틀튜브', '항틀', '급식충', '노인네', '노슬아치', '잼민', '잼민이', '애새끼', '애비충', '꼴통', '설명충', '진지충', '삼엽충',
      '장애년', '장애놈', '정신병자', '지체장애', '벙어리', '애자', '귀머거리', '절름발이', '장님', '문둥이', '병신새끼', '장애인새끼', '저능아', '정박아', '고자',
      '깜둥이', '흑형', '짱깨', '짱개', '짱꼴라', '장궤', '쪽바리', '쪽발이', '왜놈', '조센징', '니그로', '칭총', '빨갱이', '동남아충', '조선족', '그지새끼', '니거', '간나', '쌍간나',
      '양놈', '양키', '코쟁이', '외퀴', '토착왜구', '토착짤깨', '토착빨갱이', '튀기', '화짱조', '먹사', '앱등이', '오유충', '촛불좀비', '파쇼',
      '홍어', '전라디언', '전라인민공화국', '전라민국', '쌍도', '개쌍도', '통구이', '통구이드립', '감자국', '개백정', '나치', '멍청도', '네다홍',
      '운지', '노알라', '문재앙', '닭근혜', '대깨문', '달창', '일베충', '메갈', '워마드', '윤통', '응디', '응딩이', '문죄인', '윤깨문', '찢재명', '이죄명', '윤두창', 'mc무현', '부엉이바위', '이기딱',
      '게이', '레즈비언', '레즈', '트젠', '똥꼬충', '호모새끼', '중력절', '야 기분 좋다', '우흥', '재기해',
      '런승만', '관통절', '탕탕절', '발터절', '건방절', '대국절', 'mc정희', '발정희', '반중력절', '역중력절', '땅크절', '엔젤두환', '똥탱크', '똥땅크',
      '북딱북딱', '이기야', '이기이기', '노모티콘', '노무콘', '노무현자살', '무쿵현따', '노운지', '노탄절', '뇌물현', '운지절',
      '샹거스', '샹구스', '다이쥬', '레이디가카', '원조가카', '베츙이', '베충이', '슨상', '슨상그라드', '슨탄절', '슨삭절', '암베', '일게이', '일밍아웃',
      '정게할배', '파오후', '쿰척쿰척', '폭동절', '혁명절', '호떡절', '압력절', '나거한', '혼모노', '훔바훔바'
    ],
    chosung: ['ㅎㄴ', 'ㅌㄸ', 'ㄱㅅㅊ', 'ㅉㄲ', 'ㅉㅂㄹ', 'ㅇㅂㅊ', 'ㄴㄷㅎ', 'ㅁㅈㅎ', 'ㄴㄷㅆ'],
    expandPhonetics: false
  },
  english: {
    roots: [
      'fuck', 'fuk', 'fack', 'shit', 'bitch', 'asshole', 'bastard', 'dick', 'cock', 'pussy', 'passy', 'cunt', 'slut', 'whore',
      'retard', 'faggot', 'fag', 'nigger', 'nigga', 'chink', 'gook', 'spic', 'kike', 'wetback',
      'motherfucker', 'bullshit', 'dumbass', 'jackass', 'dipshit', 'cocksucker', 'twat', 'wanker', 'bollocks',
      'prick', 'douche', 'douchebag', 'scumbag', 'skank', 'tramp', 'cum', 'jizz', 'blowjob', 'handjob',
      'rimjob', 'dildo', 'porn', 'hentai', 'rape', 'rapist', 'pedo', 'pedophile', 'nazi', 'kys',
      'shutup', 'piss', 'pissed', 'slutty', 'whorish', 'asswipe', 'dickhead', 'cockhead', 'shithead', 'fuckface',
      'boobs', 'tits', 'titties', 'nipple', 'orgasm', 'masturbate', 'erection', 'horny', 'cumshot', 'deepthroat'
    ],
    shortCodes: ['wtf', 'stfu', 'gtfo', 'lmfao', 'omfg', 'af', 'mf', 'sob', 'pos', 'kys', 'milf', 'dilf', 'bbc', 'bdsm', 'smh', 'nsfw']
  },
  japanese: {
    roots: [
      'くそ', 'クソ', 'くそったれ', 'クソッタレ', 'くそがき', 'クソガキ', 'くそじじい', 'クソジジイ', 'くそばばあ', 'クソババア',
      '死ね', 'しね', 'シネ', '殺す', 'ころす', 'コロス', 'ぶっ殺す', 'ぶっころす', 'くたばれ', 'クタバレ',
      'ばか', 'バカ', '馬鹿', 'ばかやろう', 'バカヤロウ', '馬鹿野郎', 'あほ', 'アホ', '阿呆', 'ぼけ', 'ボケ', 'かす', 'カス', 'ごみ', 'ゴミ',
      'きもい', 'キモイ', '気持ち悪い', 'うざい', 'ウザイ', '黙れ', 'だまれ', 'ダマレ', '消えろ', 'きえろ', 'キエロ',
      'ちんこ', 'チンコ', 'ちんぽ', 'チンポ', 'ちんちん', 'チンチン', 'まんこ', 'マンコ', 'おまんこ', 'オマンコ',
      'セックス', 'せっくす', 'オナニー', 'おなにー', 'フェラ', 'ふぇら', 'やりまん', 'ヤリマン', 'やりちん', 'ヤリチン',
      '売春', '強姦', 'レイプ', 'れいぷ', '変態', 'へんたい', 'ヘンタイ', '痴漢', 'ちかん', 'ロリコン', 'ショタコン',
      'きめえ', 'キメエ', 'てめえ', 'テメエ', 'このやろう', 'コノヤロウ', 'ふざけるな', 'ブス', 'ぶす', 'デブ', 'でぶ',
      '池沼', 'ちしょう', 'ガイジ', 'がいじ', '基地外', 'きちがい', 'キチガイ', 'チョン', 'ちょん', '在日', 'シナ', '支那', '土人'
    ]
  },
  chinese: {
    roots: [
      '操你妈', '草你妈', '肏你妈', '操你娘', '草泥马', '艹你妈', '我操', '卧槽', '我草', '你妈逼', '尼玛逼', '妈逼', '傻逼', '煞笔', '沙比',
      '牛逼', '装逼', '逼样', '贱人', '贱货', '婊子', '妓女', '荡妇', '破鞋', '臭婊子', '狗娘养', '王八蛋', '混蛋', '混账',
      '去死', '死全家', '全家死光', '死妈', '司马', '死爹', '孤儿', '脑残', '智障', '弱智', '白痴', '蠢货', '蠢猪', '废物', '垃圾',
      '滚蛋', '滚开', '闭嘴', '放屁', '狗屁', '吃屎', '吃大便', '畜生', '禽兽', '杂种', '杂碎', '野种', '私生子',
      '鸡巴', '几把', '屌', '吊毛', '阴茎', '阴道', '淫荡', '强奸', '轮奸', '自慰', '打飞机', '口交', '肛交', '做爱', '色情', '黄片',
      '台巴子', '支那', '鬼子', '小日本', '棒子', '高丽棒子', '黑鬼', '尼哥', '阿三', '红卫兵', '汉奸', '卖国贼'
    ]
  },
  russian: {
    roots: [
      'сука', 'блять', 'блядь', 'бля', 'хуй', 'хуйня', 'хуесос', 'нахуй', 'похуй', 'охуеть', 'пизда', 'пиздец', 'пиздеть',
      'ебать', 'ебаный', 'еблан', 'ебало', 'уебок', 'уёбок', 'заебал', 'долбоеб', 'долбоёб', 'мудак', 'мудила',
      'пидор', 'пидорас', 'педик', 'гандон', 'гондон', 'шлюха', 'проститутка', 'шалава', 'мразь', 'тварь', 'ублюдок',
      'дебил', 'идиот', 'даун', 'кретин', 'тупой', 'дурак', 'дура', 'сукинсын', 'сдохни', 'убью', 'заткнись', 'пошелнахуй',
      'чурка', 'хач', 'хохол', 'москаль', 'жид', 'ниггер', 'нигер', 'черножопый', 'писька', 'член', 'вагина', 'трахать', 'дрочить'
    ]
  },
  spanish: {
    roots: [
      'puta', 'puto', 'putamadre', 'hijodeputa', 'hijodeperra', 'mierda', 'cabron', 'cabrón', 'pendejo', 'pendeja',
      'gilipollas', 'joder', 'coño', 'cono', 'verga', 'pinga', 'polla', 'chocho', 'panocha', 'culero', 'culo',
      'maricon', 'maricón', 'marica', 'joto', 'puñal', 'punal', 'zorra', 'perra', 'ramera', 'prostituta',
      'idiota', 'imbecil', 'imbécil', 'estupido', 'estúpido', 'retrasado', 'subnormal', 'bastardo', 'malparido',
      'gonorrea', 'carechimba', 'chupapollas', 'mamaguevo', 'mamahuevo', 'chingar', 'chingatumadre', 'vetealamierda',
      'muérete', 'muerete', 'suicidate', 'suicídate', 'negrodemierda', 'sudaca', 'follar', 'paja', 'pajero'
    ]
  },
  french: {
    roots: [
      'putain', 'pute', 'filsdepute', 'fdp', 'merde', 'connard', 'connasse', 'con', 'conne', 'encule', 'enculé',
      'salope', 'salaud', 'batard', 'bâtard', 'nique', 'niquetamere', 'niquetamère', 'ntm', 'ta gueule', 'tagueule',
      'fermetagueule', 'ftg', 'pd', 'pede', 'pédé', 'tapette', 'gouine', 'negre', 'nègre', 'bougnoule', 'youpin',
      'bite', 'couille', 'couilles', 'chatte', 'nichons', 'branleur', 'branleuse', 'branler', 'baise', 'baiser',
      'suce', 'sucer', 'viol', 'violer', 'cretin', 'crétin', 'debile', 'débile', 'attarde', 'attardé', 'creve', 'crève', 'va te faire'
    ]
  },
  german: {
    roots: [
      'scheisse', 'scheiße', 'fick', 'ficken', 'fickdich', 'hurensohn', 'hure', 'nutte', 'schlampe', 'fotze',
      'arschloch', 'arsch', 'wichser', 'wixer', 'bastard', 'missgeburt', 'spast', 'spasti', 'behindert', 'behinderter',
      'vollidiot', 'idiot', 'trottel', 'depp', 'penner', 'drecksau', 'miststück', 'miststueck', 'verpissdich', 'haltdiefresse',
      'schwuchtel', 'schwul', 'kanake', 'neger', 'nigger', 'nazi', 'siegheil', 'schwanz', 'schwanzlutscher', 'titten',
      'muschi', 'vergewaltigung', 'stirb', 'bringdichum', 'kack', 'kacke', 'pisser', 'pisse'
    ]
  },
  portuguese: {
    roots: [
      'puta', 'puto', 'filhodaputa', 'fdp', 'merda', 'caralho', 'porra', 'buceta', 'boceta', 'xota', 'xoxota',
      'pau', 'piroca', 'rola', 'pica', 'cu', 'cuzão', 'cuzao', 'arrombado', 'arrombada', 'foder', 'foda', 'fodase',
      'vai se foder', 'vaisefoder', 'vaitomarnocu', 'vtnc', 'viado', 'veado', 'bicha', 'sapatão', 'sapatao',
      'vagabunda', 'vagabundo', 'piranha', 'vadia', 'prostituta', 'corno', 'corna', 'otario', 'otário', 'babaca',
      'imbecil', 'idiota', 'retardado', 'mongol', 'desgraçado', 'desgracado', 'macaco', 'crioulo', 'pretoimundo',
      'morre', 'semata', 'estupro', 'estuprar', 'punheta', 'punheteiro', 'boquete'
    ]
  }
};

const SAFE_WHITELIST = new Set([
  '시발점', '시발역', '시발택시', '시발자동차', '시발음', '시발유', '무시발언', '일시불', '피시방', '피씨방',
  '등신대', '0등신', '1등신', '2등신', '3등신', '4등신', '5등신', '6등신', '7등신', '8등신', '9등신',
  '전염병', '감염병', '화염병', '강아지새끼', '고양이새끼', '호랑이새끼', '새끼고양이', '새끼강아지', '새끼개', '새끼손가락', '삼시세끼',
  '지랄탄', '미지근', '보지마', '보지말', '보지않', '안보지', '못보지', '영화보지', '정보', '홍보지', '초보지', '바보지',
  '자지마', '자지말', '자지않', '안자지', '못자지', '남자지', '여자지', '감자지', '개발자', '관리자', '사용자', '자지원', '자기위로',
  '고추장', '고춧가루', '청양고추', '풋고추', '오이고추', '피망고추', '고추밭', '고추잠자리',
  '개나리', '개구리', '개미', '조개', '날개', '안개', '무지개', '소개', '거미', '친구', '동그라미',
  '뒤져보', '뒤져봐', '뒤져본', '뒤져봄', '뒤질뻔', '카카오', '카톡', '카페', '카드', '니가', '내가', '너가', '네가', '우리가',
  '라운지', '운지버섯', '미친듯', '미친듯이', '미친척', '걸레질', '걸레짝', '호모사피엔스', '쓰레기통', '쓰레기봉투', '분리수거',
  '성관계교육', '성교육', '콘돔사용법', '신병교육대', '발시려', '나존재', '다음부터', '다음부턴', '이기자지자',
  '보지못', '해보지', '가보지', '알아보지', '물어보지', '찾아보지',
  '다시발송', '일시발급', '즉시발급', '동시발생', '수시발생',
  '질병신고', '전염병신고', '등신불',
  '새끼발가락', '새끼호랑이',
  '부자지간', '모자지간', '사자지간', '혼자지내', '오랄비', '오랄테스트',
  '게시판', '게시물', '게시글', '게시자', '게시대', '개시일', '개시장', '개시발',
  '국정원', '노무현', '전대통령', '이재명', '지지영상', '민주화', '반일충',
  'class', 'pass', 'grass', 'glass', 'mass', 'bass', 'brass', 'sass', 'classic', 'classify', 'password', 'passage', 'passenger',
  'assassin', 'assassinate', 'asset', 'assist', 'assistant', 'associate', 'assume', 'assure',
  'cockpit', 'cocktail', 'peacock', 'hancock', 'hitchcock',
  'scunthorpe', 'dickens', 'moby dick', 'kumquat', 'document', 'cucumber', 'circumstance',
  'shitake', 'shiitake', 'analyst', 'analysis', 'canal', 'banal',
  'hell', 'hello', 'shell', 'shello', 'therapist', 'grape', 'drape', 'scrape',
  'con', 'cons', 'icon', 'icons', 'second', 'economy', 'contact', 'content', 'control', 'context', 'concept', 'continue',
  'pau', 'saopaulo', 'cu', 'cubic', 'cute', 'cup', 'cut', 'culture', 'current', 'custom', 'customer', 'focus', 'document',
  'pd', 'pdf', 'update', 'usb'
]);

function composeSyllable(choIdx, jungIdx, jongIdx) {
  return String.fromCharCode(0xac00 + choIdx * 588 + jungIdx * 28 + jongIdx);
}

function generateKoreanPhoneticVariants(word) {
  const variants = new Set([word]);
  if (word.length < 2) return [...variants];

  const chars = [...word];

  for (let i = 0; i < chars.length; i++) {
    const code = chars[i].charCodeAt(0) - 0xac00;
    if (code < 0 || code > 11171) continue;

    const choIdx = Math.floor(code / 588);
    const jungIdx = Math.floor((code % 588) / 28);
    const jongIdx = code % 28;

    const cho = CHOSUNG[choIdx];
    const jung = JUNGSUNG[jungIdx];

    const altChos = CONSONANT_SHIFTS[cho] || [];
    for (const ac of altChos) {
      const acIdx = CHOSUNG.indexOf(ac);
      if (acIdx !== -1) {
        const copy = [...chars];
        copy[i] = composeSyllable(acIdx, jungIdx, jongIdx);
        variants.add(copy.join(''));
      }
    }

    const altJungs = VOWEL_SHIFTS[jung] || [];
    for (const aj of altJungs) {
      const ajIdx = JUNGSUNG.indexOf(aj);
      if (ajIdx !== -1) {
        const copy = [...chars];
        copy[i] = composeSyllable(choIdx, ajIdx, jongIdx);
        variants.add(copy.join(''));
      }
    }
  }

  return [...variants];
}

// 접미사를 붙이다 보면 나오는 정상 단어 (spic+y, cock+er)
const ENGLISH_COLLISIONS = new Set([
  'spices', 'spiced', 'spicing', 'spicer', 'spicers', 'spicy', 'spicie',
  'cocky', 'cockie', 'cocked', 'cocking', 'cocker', 'cockers',
  'dicky', 'dickie', 'dicker', 'dickers',
  'tramped', 'tramping', 'tramper', 'trampers', 'trampy', 'trampie',
  'pricked', 'pricking', 'pricker', 'prickers', 'pricky', 'prickie'
]);

function generateEnglishVariants(root) {
  const variants = new Set([root]);

  const noVowels = root[0] + root.slice(1).replace(/[aeiou]/g, '');
  // 3글자는 twt, spc, cnt 같은 약어와 겹쳐서 제외
  if (noVowels.length >= 4) {
    variants.add(noVowels);
  }

  for (const pre of EN_PREFIXES) {
    for (const suf of EN_SUFFIXES) {
      if (pre && suf) continue;
      const combined = `${pre}${root}${suf}`;
      if (combined.length <= 20) {
        variants.add(combined);
      }
    }
  }

  return [...variants];
}

function foldDiacritics(str) {
  return str
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function buildAllDictionaries() {
  const output = {
    profanity: new Set(),
    slang: new Set(),
    sexual: new Set(),
    hate: new Set(),
    english: new Set(),
    japanese: new Set(),
    chinese: new Set(),
    russian: new Set(),
    spanish: new Set(),
    french: new Set(),
    german: new Set(),
    portuguese: new Set(),
    exceptions: [...SAFE_WHITELIST]
  };

  // 개-, -놈, -새끼 등은 lexicon.ts의 PREFIX_RE, SUFFIX_RE에서 처리
  const variants = { profanity: {}, slang: {}, sexual: {}, hate: {} };
  for (const cat of ['profanity', 'slang', 'sexual', 'hate']) {
    const cfg = SEEDS[cat];
    for (const word of [...(cfg.chosung || []), ...cfg.roots]) {
      if (!SAFE_WHITELIST.has(word)) output[cat].add(word);
    }
  }
  const allRoots = new Set(['profanity', 'slang', 'sexual', 'hate'].flatMap((c) => [...output[c]]));
  const seenVariants = new Set();
  for (const cat of ['profanity', 'slang', 'sexual', 'hate']) {
    if (!SEEDS[cat].expandPhonetics) continue;
    for (const root of SEEDS[cat].roots) {
      if (root.length < 2) continue;
      const list = generateKoreanPhoneticVariants(root).filter((v) => {
        if (allRoots.has(v) || seenVariants.has(v) || SAFE_WHITELIST.has(v) || VARIANT_COLLISIONS.has(v)) return false;
        seenVariants.add(v);
        return true;
      });
      if (list.length > 0) variants[cat][root] = list.join(' ');
    }
  }

  for (const code of SEEDS.english.shortCodes || []) {
    if (!SAFE_WHITELIST.has(code)) {
      output.english.add(code);
    }
  }

  for (const root of SEEDS.english.roots) {
    const forms = generateEnglishVariants(root);
    for (const f of forms) {
      if (!SAFE_WHITELIST.has(f) && !ENGLISH_COLLISIONS.has(f)) {
        output.english.add(f);
      }
    }
  }

  for (const lang of ['japanese', 'chinese', 'russian', 'spanish', 'french', 'german', 'portuguese']) {
    for (const root of SEEDS[lang].roots) {
      const lower = root.toLowerCase().trim();
      if (!lower || SAFE_WHITELIST.has(lower)) continue;
      output[lang].add(lower);

      const folded = foldDiacritics(lower);
      if (folded && folded !== lower && !SAFE_WHITELIST.has(folded)) {
        output[lang].add(folded);
      }
    }
  }

  const outDir = path.join(__dirname, '..', 'src', 'generated');
  fs.mkdirSync(outDir, { recursive: true });

  const koData = {
    profanity: [...output.profanity],
    slang: [...output.slang],
    sexual: [...output.sexual],
    hate: [...output.hate],
    variants,
    exceptions: output.exceptions
  };

  const enData = {
    english: [...output.english]
  };

  const intlData = {
    japanese: [...output.japanese],
    chinese: [...output.chinese],
    russian: [...output.russian],
    spanish: [...output.spanish],
    french: [...output.french],
    german: [...output.german],
    portuguese: [...output.portuguese]
  };

  fs.writeFileSync(path.join(outDir, 'dict-ko.json'), JSON.stringify(koData), 'utf8');
  fs.writeFileSync(path.join(outDir, 'dict-en.json'), JSON.stringify(enData), 'utf8');
  fs.writeFileSync(path.join(outDir, 'dict-intl.json'), JSON.stringify(intlData), 'utf8');

  console.log('Dictionary build complete:', {
    profanity: koData.profanity.length,
    slang: koData.slang.length,
    sexual: koData.sexual.length,
    hate: koData.hate.length,
    phoneticVariants: seenVariants.size,
    english: enData.english.length,
    japanese: intlData.japanese.length,
    chinese: intlData.chinese.length,
    russian: intlData.russian.length,
    spanish: intlData.spanish.length,
    french: intlData.french.length,
    german: intlData.german.length,
    portuguese: intlData.portuguese.length,
    exceptions: koData.exceptions.length
  });
}

if (require.main === module) buildAllDictionaries();

module.exports = { SEEDS, generateKoreanPhoneticVariants };
