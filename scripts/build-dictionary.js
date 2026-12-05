const fs = require('fs');
const path = require('path');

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
  'ㅣ': ['ㅢ', 'ㅟ']
};

const KR_PREFIXES = [
  '', '개', '게', '씹', '개씹', '왕', '핵', '존나', '졸라', '개존나', '쫄라', '조낸', '존내',
  '니미', '느그', '미친', '돌은', '병신'
];

const KR_SUFFIXES = [
  '', '놈', '년', '련', '뇬', '새끼', '쉐리', '색끼', '자식', '충', '질', '같', '같은',
  '같은놈', '같은년', '짓', '거리', '티비', 'tv', '야', '아', '들', '놈들', '년들', '롬', '럼', '빨아'
];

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
      '시부랄', '씨부랄', '쉬발', '쒸발', '씨불', '씌발', '야발', '씨파', '시파', '씨랼', '씨바알',
      '병신', '븅신', '빙신', '비응신', '뷰웅신', '병딱', '등신', '따까리', '빌어먹을', '염병', '엠병', '옘병', '뼝신', '븽신',
      '새끼', '쌔끼', '썌끼', '세끼', '쉐끼', '색끼', '십새', '씹새', '땍끼', '쉐꺄', '색희', '새키', '십새끼', '씹새끼', '샊이', '썎이', '색기', '샊기', '썎기', '쒻', '싓', '싯',
      '지랄', '찌랄', '지럴', '지롤', '쥐랄', '이지랄', '지랄맞', '지랄하', '짓랄', '짇랄',
      '좆', '좃', '졷', '죶', '존나', '졸라', '존니', '조까', '좆까', '좃까', '졳까', '죶까', '좆같', '좃같', '조까튼', '좆가튼', '좆밥', '좃밥',
      '썅', '씨앙', '씨양', '썅년', '썅놈', '개쌍',
      '뻐큐', '뻑유', '뻐킹', '퍼큐', '퍽유', '빠큐', '뻑킹',
      '호로', '후레', '잡놈', '잡년', '쌍놈', '쌍년', '개새', '개색', '개자식', '개놈', '개년', '개씹',
      '느금마', '느근마', '느그엄마', '느그애미', '느그애비', '니애미', '니애비', '니미럴', '니미씹', '니미',
      '엠창', '엄창', '애미뒤', '애비뒤', '애미없', '애비없', '엄마없', '아빠없', '애미디진', '애비디진',
      '느그부모', '니부모', '느그어미', '느그아비', '니엄마', '니아빠', '니할미', '니할애비', '고아새끼', '고아년', '고아놈',
      '느금', '느금빠', '늑금마', '줫까', '줫이나까', '좆이나까',
      ...EN_TO_KR_TRANSLITERATIONS
    ],
    chosung: [
      'ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', 'ㅅㄲ', 'ㅆㄲ', 'ㅈㄹ', 'ㅇㅈㄹ', 'ㅈㄲ', 'ㅈㄴ',
      'ㄴㄱㅁ', 'ㄴㅇㅁ', 'ㄴㄱㅃ', 'ㄴㅇㅂ', 'ㅇㅁㅊ', 'ㄲㅈ', 'ㄷㅊ', 'ㅁㅊ', 'ㅆㅍ', 'ㅅㅍ', 'ㅇㅁㄷ', 'ㅇㅂㄷ', 'ㄷㅅ', 'ㄴㄱㅂ'
    ],
    expandAffixes: true,
    expandPhonetics: true
  },
  slang: {
    roots: [
      '닥쳐', '닭쳐', '아가리', '주둥이', '주댕이', '아갈', '주둥아리',
      '꺼져', '뒤져', '뒈져', '디져라', '디진다', '뒤질래', '뒈질', '뒤지', '뒈지',
      '미친', '또라이', '돌아이', '머저리', '빡대가리', '병맛', '쪼다', '호구', '찐따', '미친년', '미친놈', '버러지', '쓰레기',
      '엿먹어', '엿같', '개같', '씹같', '쿠소', '개소리', '개드립', '개돼지', '깝치', '깝죽', '싸가지', '지껄이', '까불지마'
    ],
    chosung: ['ㄷㅊ', 'ㅁㅊ', 'ㄲㅈ', 'ㅆㄱㅈ'],
    expandAffixes: true,
    expandPhonetics: false
  },
  sexual: {
    roots: [
      '보지', '자지', '좌지', '꼬추', '곧휴', '정액', '섹스', '야스', '야동', '자위', '딸딸이', '불알', '부랄',
      '똥구멍', '오나홀', '딸치', '잠지', '칭코', '보짓', '자짓', '잦이', '쟈지', '섹파', '폰섹',
      '따먹', '떡치', '보빨', '좆빨', '걸레', '창년', '창녀', '갈보', '매춘', '윤락',
      '유두', '꼭지', '클리', '클리토리스', '애널', '후장', '질싸', '질내사정', '강간', '윤간', '근친', '로리', '쇼타',
      '음경', '음부', '성교', '성관계', '오르가즘', '페니스', '바기나', '딜도', '바이브레이터', '콘돔',
      '가슴만', '젖꼭지', '젖통', '왕젖', '거유', '빈유', '노브라', '팬티벗', '속옷벗', '알몸', '나체',
      '사정하', '발기', '풀발', '조루', '지루', '능욕', '성노예', '변태새끼', '색마', '음란', '오랄',
      '사카시', '오나니', '펠라', '펠라치오', '커닐링구스', '핸드잡', '블로잡', '풋잡', '파이즈리',
      '스와핑', '원나잇', '조건만남', '몸캠', '영통섹', '자위행위', '야설', 'hentai'
    ],
    chosung: ['ㅅㅅ', 'ㅇㄷ', 'ㅈㅇ', 'ㅂㅈ', 'ㅈㅈ', 'ㄲㅊ', 'ㅇㄴㅎ', 'ㅈㄲ', 'ㅍㅅ', 'ㅅㅋㅅ'],
    expandAffixes: true,
    expandPhonetics: false
  },
  hate: {
    roots: [
      '한남', '한남충', '김치남', '한녀', '김치녀', '페미나치', '꼴페미', '피싸개', '도구년', '설거지론', '보슬아치', '자슬아치', '된장녀', '맘충',
      '틀딱', '틀딱충', '급식충', '노인네', '노슬아치', '잼민', '잼민이', '애새끼', '꼴통', '설명충', '진지충',
      '장애년', '장애놈', '정신병자', '지체장애', '벙어리', '애자', '귀머거리', '절름발이', '장님', '문둥이', '병신새끼', '장애인새끼',
      '깜둥이', '흑형', '짱깨', '짱개', '쪽바리', '왜놈', '조센징', '니그로', '칭총', '빨갱이', '동남아충', '조선족', '그지새끼', '니거', '간나', '쌍간나',
      '홍어', '전라디언', '쌍도', '개쌍도', '통구이', '감자국', '개백정', '나치',
      '운지', '노알라', '문재앙', '닭근혜', '대깨문', '달창', '일베충', '메갈', '워마드', '윤통', '응디', '문죄인', '윤깨문', '찢재명', '이죄명', '윤두창', 'mc무현', '부엉이바위', '이기딱',
      '게이', '레즈비언', '레즈', '트젠', '똥꼬충', '호모새끼', '중력절', '야 기분 좋다', '우흥'
    ],
    chosung: ['ㅎㄴ', 'ㅌㄸ', 'ㄱㅅㅊ', 'ㅉㄲ', 'ㅉㅂㄹ', 'ㅇㅂㅊ'],
    expandAffixes: true,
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
    shortCodes: ['wtf', 'stfu', 'gtfo', 'lmfao', 'omfg', 'af', 'mf', 'sob', 'pos', 'kys', 'milf', 'dilf', 'bbc', 'bdsm', 'smh', 'nsfw'],
    expandAffixes: true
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
  '뒤져보', '뒤져봐', '뒤져본', '뒤져봄', '뒤질뻔', '카카오', '카톡', '카페', '카드', '니가', '내가', '너가', '우리가',
  '라운지', '운지버섯', '미친듯', '미친듯이', '미친척', '걸레질', '걸레짝', '호모사피엔스', '쓰레기통', '쓰레기봉투', '분리수거',
  '성관계교육', '성교육', '콘돔사용법', '신병교육대', '발시려', '나존재', '다음부터', '다음부턴', '이기자지자',
  '보지못', '해보지', '가보지', '알아보지', '물어보지', '찾아보지',
  '다시발송', '일시발급', '즉시발급', '동시발생', '수시발생',
  '질병신고', '전염병신고', '등신불',
  '새끼발가락', '새끼호랑이',
  '부자지간', '모자지간', '사자지간', '혼자지내', '오랄비', '오랄테스트',
  '게시판', '게시물', '게시글', '게시자', '게시대', '개시일', '개시장', '개시발',
  'class', 'pass', 'grass', 'glass', 'mass', 'bass', 'brass', 'sass', 'classic', 'classify', 'password', 'passage', 'passenger',
  'assassin', 'assassinate', 'asset', 'assist', 'assistant', 'associate', 'assume', 'assure',
  'cockpit', 'cocktail', 'peacock', 'hancock', 'hitchcock',
  'scunthorpe', 'dickens', 'moby dick', 'kumquat', 'document', 'cucumber', 'circumstance',
  'shitake', 'shiitake', 'analyst', 'analysis', 'canal', 'banal',
  'hell', 'hello', 'shell', 'shello', 'therapist', 'grape', 'drape', 'scrape'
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

function generateEnglishVariants(root) {
  const variants = new Set([root]);

  const noVowels = root[0] + root.slice(1).replace(/[aeiou]/g, '');
  if (noVowels.length >= 3) {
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

function buildAllDictionaries() {
  const output = {
    profanity: new Set(),
    slang: new Set(),
    sexual: new Set(),
    hate: new Set(),
    english: new Set(),
    exceptions: [...SAFE_WHITELIST]
  };

  for (const cat of ['profanity', 'slang', 'sexual', 'hate']) {
    const cfg = SEEDS[cat];

    for (const ch of cfg.chosung || []) {
      output[cat].add(ch);
    }

    for (const root of cfg.roots) {
      const baseForms = cfg.expandPhonetics
        ? generateKoreanPhoneticVariants(root)
        : [root];

      for (const base of baseForms) {
        if (!SAFE_WHITELIST.has(base)) {
          output[cat].add(base);
        }

        if (cfg.expandAffixes && base.length >= 2) {
          for (const pre of KR_PREFIXES) {
            const w1 = `${pre}${base}`;
            if (!SAFE_WHITELIST.has(w1)) output[cat].add(w1);

            for (const suf of KR_SUFFIXES) {
              if (!pre && !suf) continue;
              if (pre && suf && base.length > 3) continue;
              const w2 = `${pre}${base}${suf}`;
              if (!SAFE_WHITELIST.has(w2)) output[cat].add(w2);
            }
          }
        }
      }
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
      if (!SAFE_WHITELIST.has(f)) {
        output.english.add(f);
      }
    }
  }

  const serialized = {
    meta: {
      counts: {
        profanity: output.profanity.size,
        slang: output.slang.size,
        sexual: output.sexual.size,
        hate: output.hate.size,
        english: output.english.size,
        exceptions: output.exceptions.length
      }
    },
    dictionary: {
      profanity: [...output.profanity],
      slang: [...output.slang],
      sexual: [...output.sexual],
      hate: [...output.hate],
      english: [...output.english]
    },
    exceptions: output.exceptions
  };

  const outDir = path.join(__dirname, '..', 'src', 'generated');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'expanded-dict.json');
  fs.writeFileSync(outFile, JSON.stringify(serialized, null, 2), 'utf8');

  console.log('Dictionary build complete:', serialized.meta.counts);
}

buildAllDictionaries();