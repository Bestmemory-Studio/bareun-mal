import { describe, expect, it } from 'vitest';
import bareunMal from '../src/index';

const filter = new bareunMal();
const blocked = (text: string): boolean => filter.checkSync(text).isProfane;

describe('오탐 방지', () => {
  it.each([
    // 띄어쓰기 무시
    '수뇌부 모집', '수뇌부모집', '정부 수뇌부 모집 공고', '보존 나라', '등 시나리오 세 편', '역시, 발로 뛰었다',
    // 시발점, 고자질 등
    '시발점', '모든 문제의 시발점이 되었다', '시발역', '수박씨', '수박씨 발라먹기', '고자질', '동생이 고자질했다', '십팔', '나이 십팔 세', '이십팔 년', '병신년(丙申年)', '1896년은 병신년이다',
    // 시 + 발-
    '도시발전 계획', '다시 발송', '다시발송', '서울시 발표', '오후 3시 발 KTX', '김씨발언 논란',
    // 변형과 겹치는 단어
    '조카가 왔다', '이름을 새기다', '아시아 대회', '게임을 했다', '시대의 흐름', '영화 기생충', '문재인 대통령', '엄청난 비', '19세기', '해운대 비치',
    // 동사 활용
    '보지 못했다', '자지 않고 공부했다', 'TV를 보지 그래', '목을 졸라', '불이 꺼져 있다', '껌을 씹는다', '영향을 미친 사건', '가방을 뒤져 보았다',
    // 부분 문자열
    '개발기간 연장', '출발기차', '전염병 예방', '자위대 파견', '한남대교', '소년들 모두', '어금니아빠', '사재기해서', '조까지 접수',
    '잼민이', '요즘 잼민이들이 많네', '우리 동네 잼민이 귀엽다',
    '고양이가 새끼를 낳았다', '새끼손가락', '하루 세 끼를 먹는다', '우리 새끼 최고',
    // 숫자, 영문, 한자, 자음 나열
    '18세', '2018년', '18번 문제', 'SS501 콘서트', 'a55 도로', '455', 'y = 5*x', 'a{ss}', 'snake_1_name', 'USB 메모리', 'BBC 뉴스', 'TRT는 방송국이다',
    'suspicious activity', 'a bit cheap', 'Scunthorpe', 'cocktail class', ':cocktail:', '人口 증가', '자음 ㄱ, ㄴ, ㅂ, ㅅ, ㅇ', '자음 ㅂ ㅅ ㅇ ㅈ', 'シナリオ',
    'ㅋㅋ ㅇㅇ ㄱㄱ', 'Café résumé naïve piñata'
  ])('%s', (text) => {
    const r = filter.checkSync(text);
    expect(r.hits.filter((h) => h.score >= 0.7)).toEqual([]);
    expect(r.isProfane).toBe(false);
    expect(r.masked).toBe(text);
  });
});

describe('ㅅㅅ 감지', () => {
  it.each(['ㅅㅅ', 'ㅅㅅㅅㅅ', 'ㅅ ㅅ', 'ㅅ_ㅅ', 'ㅅ.ㅅ', 'ㅅ-ㅅ', 'ㅅ1ㅅ', 'ㅅ\u200Bㅅ', 'ㅅㅅㅋㅋ', '오늘 ㅅㅅ 각', 'ㅅㅅ하자', 'ㅅs', '\u1109\u1109'])('%j', (text) => {
    const r = filter.checkSync(text);
    expect(r.isProfane).toBe(true);
    expect(r.categories).toContain('sexual');
  });
});

describe('우회 감지', () => {
  it.each([
    // 공백·기호
    '시 발', '시.발', '시@발', '시~~발', '시🔥발', 'ㅅ-ㅂ', 'ㅅ ㅂ', 'ㅅ ㅣ ㅂ ㅏ ㄹ', '병 신', '병.신', '개 새 끼', '개.새.끼', '개새 끼야', '시\n발',
    // 숫자·영문
    '시1발', 'ㅅ1ㅂ', 'ㅂ1ㅅ', 'ㅅlㅂ', '병1신', '시8놈', '18놈아', '아 18 진짜', 'ㅅb', 'sibal', '시x발',
    // 제로폭·제어 문자
    '시\u200B발', '시\u200C\u200D발', '\uFEFF병\u2060신', '시\u00AD발',
    // 반복·연장
    '시이이이발', '시바알', '개애애새끼', '씨이이발', '조오오온나',
    // 자모 분해·음운 변형
    'ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', '시발'.normalize('NFD'), '시ㅂㅏㄹ', 'ㄱㅐㅅㅐㄲㅣ', '씨발', '슈발', '쉬발', '싯팔', '쌔끼', '색히', '지럴', '븅신',
    // 중간에 끼워 넣기
    '시ㅇ발', '시 ㅡ 발', '시가발', '존ㅡ나',
    // 한영타
    'tlqkf 진짜', 'Tlqkf', 'T1qkf련아', 'qudtls', 'тlqkf',
    // 문맥
    '야 십팔', '십팔놈아', '병신년아', '시발점 같은 놈', '이 세끼야', '니 애미', '쓰레기새끼', '잼민이새끼',
    // 영문
    'what the fuck', 'fúck you', 'f,uck you', 'f u c k', 'fuuuuck', 'b1tch', 'sh!t', 'a$$hole', 'ＦＵＣＫ', 'ⓕⓤⓒⓚ', '𝐟𝐮𝐜𝐤', 'fuсk',
    // 기타 언어
    'сука', '傻逼', 'くそ', 'scheiße', '🖕'
  ])('%j', (text) => {
    expect(blocked(text)).toBe(true);
  });
});

describe('1.x 회귀', () => {
  it.each([
    ['시발', true], ['병신같은 소리하네', true], ['오늘 피시방에서 8시에 만나서 시발점부터 다시 보자', false], ['Win10은 좋다', false],
    ['청양고추랑 고추장 좀 가져와', false], ['강아지 새끼 손가락', false], ['아ㅅㅂ 진짜', true], ['ㅂㅅ같네', true], ['ㅋㅋㅅㅂ', true],
    ['ENUM_LLDB_ENCODED_VARIANTS a{ss}', false]
  ])('%s -> %s', (text, expected) => expect(blocked(text)).toBe(expected));

  it('마스킹 위치', () => {
    expect(filter.mask('아ㅅㅂ')).toBe('아**');
    expect(filter.mask('you f,uck off')).toBe('you ***** off');
    expect(filter.mask('시발', '#')).toBe('##');
    expect(filter.remove('에라이 싯팔 진짜')).toBe('에라이 진짜');
    expect(filter.replace('에라이 싯팔 진짜')).toBe('에라이 [고운말] 진짜');
    expect(filter.replace('시발', '***')).toBe('***');
  });
});

describe('결과 형식', () => {
  it('matches, masked', () => {
    const text = '😀 야 시\u200B발 그리고 병.신';
    const r = filter.checkSync(text);
    expect(r.matches.map((m) => [m.word, m.root, m.category])).toEqual([['시\u200B발', '시발', 'profanity'], ['병.신', '병신', 'profanity']]);
    for (const m of r.matches) expect(text.slice(m.start, m.end)).toBe(m.word);
    expect(r.masked).toBe('😀 야 *** 그리고 ***');
  });

  it('NFD, 전각, 늘여 쓰기 위치', () => {
    const nfd = '시발'.normalize('NFD');
    for (const [before, bad, after] of [['가 ', nfd, ' 나'], ['아 ', 'ＦＵＣＫ', '!'], ['가 ', '시이이발', ' 나'], ['가 ', 'ㅅ ㅣ ㅂ ㅏ ㄹ', ' 나'], ['', '𝐟𝐮𝐜𝐤', ' you']] as const) {
      const [m, ...rest] = filter.checkSync(before + bad + after).matches;
      expect(rest).toEqual([]);
      expect([m?.start, m?.end]).toEqual([before.length, before.length + bad.length]);
    }
  });

  it('strict 옵션', () => {
    const r = filter.checkSync('영화가 지루하다');
    expect([r.isProfane, r.action]).toEqual([false, 'review']);
    expect(new bareunMal({ strict: true }).checkSync('영화가 지루하다').isProfane).toBe(true);
    expect(new bareunMal({ strict: true }).checkSync('잼민이').isProfane).toBe(true);
  });

  it('빈 값, null, 숫자', () => {
    for (const v of ['', '   ', null, undefined, 123]) expect(filter.checkSync(v as string).isProfane).toBe(false);
    expect(filter.checkSync(undefined as unknown as string).masked).toBe('');
  });
});

describe('대가리', () => {
  const strict = new bareunMal({ strict: true });
  it.each(['생선 대가리', '이건 멸치 대가리야', '콩나물 대가리를 떼다', '니 대가리', '대갈'])('strict에서만: %s', (text) => {
    expect(blocked(text)).toBe(false);
    expect(strict.checkSync(text).isProfane).toBe(true);
  });
  it.each(['돌대가리', '새대가리', '빡대가리', '대갈통', '대가리새끼'])('항상: %s', (text) => {
    expect(blocked(text)).toBe(true);
  });
  it('대갈못은 통과', () => expect(strict.checkSync('대갈못을 박다').isProfane).toBe(false));
});

describe('API', () => {
  it('단어, 예외 추가/제거', () => {
    const f = new bareunMal({ customWords: { slang: ['추가비속어'] }, exceptions: ['허용할단어'] });
    expect(f.checkSync('이건 추가비속어다').isProfane).toBe(true);
    expect(f.checkSync('추가 비속어').isProfane).toBe(true);
    f.addWords('profanity', ['새욕설', 'ㅋㅅㅋ']);
    expect(f.checkSync('새욕설').isProfane).toBe(true);
    expect(f.checkSync('ㅋㅅㅋ').isProfane).toBe(true);
    f.removeWords('profanity', ['새욕설']);
    expect(f.checkSync('새욕설').isProfane).toBe(false);
    f.addExceptions(['시발']);
    expect(f.checkSync('시발').isProfane).toBe(false);
    f.removeExceptions(['시발']);
    expect(f.checkSync('시발').isProfane).toBe(true);
    f.addExceptions(['ㅅㅅ', '18']);
    expect([f.checkSync('ㅅㅅ').isProfane, f.checkSync('18').isProfane]).toEqual([false, false]);
    expect(blocked('추가비속어')).toBe(false);
    expect(blocked('ㅅㅅ')).toBe(true);
  });

  it('removeWords는 변형도 제거', () => {
    const f = new bareunMal();
    f.removeWords('profanity', ['시발']);
    expect(['시발', '씨발', '시1발'].map((t) => f.checkSync(t).isProfane)).toEqual([false, false, false]);
    expect(f.checkSync('병신').isProfane).toBe(true);
    f.reload();
    expect(f.checkSync('시발').isProfane).toBe(true);
  });

  it('프리셋·카테고리·임계값', async () => {
    const ko = new bareunMal({ preset: 'ko-only' });
    expect([ko.checkSync('fuck').isProfane, ko.checkSync('시발').isProfane]).toEqual([false, true]);
    expect(new bareunMal({ enabledCategories: ['english'] }).checkSync('시발').isProfane).toBe(false);
    expect(new bareunMal({ categoryThresholds: { sexual: 0.99 } }).checkSync('ㅅㅅ').isProfane).toBe(false);
    expect((await filter.check('시발')).isProfane).toBe(true);
    expect((await filter.clean('시발')).cleaned).toBe('**');
    ko.reload({ preset: 'full' });
    expect(ko.checkSync('fuck').isProfane).toBe(true);
  });

  it('메시지를 나눠 쓴 욕', () => {
    const f = new bareunMal();
    expect(f.checkWithContext('u1', '시', 1000).isProfane).toBe(false);
    const r = f.checkWithContext('u1', '발', 2000);
    expect([r.isProfane, r.context.splitMerged]).toEqual([true, true]);
    expect(f.getUserContext('u1', 2000)).toHaveLength(2);
    f.clearUserContext('u1');
    expect(f.getUserContext('u1', 2000)).toEqual([]);
  });
});

describe('오탐 수정', () => {
  const strict = new bareunMal({ strict: true });

  it.each([
    'I love spicy food', 'add more spices', 'the spiced tea', 'a cocky attitude', 'a cocker spaniel', 'half cocked',
    'dicker over the price', 'a dicky bow tie', 'she tramped home', 'a pricky plant',
    '5개년 계획 발표', '3개년 로드맵', '10개년 계획', '엄마없이 혼자 잘 자랐다', '아빠없이 크는 아이',
    '불알친구 만났어', '불알 친구', '부랄 친구', '페도라 모자 샀어', '증권사 애널 분석', '애널 보고서',
    'バカンスに行く', '미친 퀄리티'
  ])('통과: %s', (text) => {
    expect(filter.checkSync(text).isProfane).toBe(false);
  });

  it.each([
    '18', '１８', 'ss', 'ｓｓ', 'sb', '쫄보', '개드립', '꼴통', '폐급', '기레기', '렉카충', '찌질이', '싸가지', '깝죽', '개소리', '엿먹어',
    '삼엽충 화석', '버팔로 윙', '똥꼬', '똥구멍', 'ゴミ箱'
  ])('strict에서만: %s', (text) => {
    expect(filter.checkSync(text).isProfane).toBe(false);
    expect(strict.checkSync(text).isProfane).toBe(true);
  });

  it.each([
    'cock', 'dick', 'prick', 'tramp stamp you whore', '1818', 'tq', '개년아', '이 개년',
    '엄마없는 새끼', '아빠없는 놈', '이 꼴통새끼', '미친놈', '애미없이 자란'
  ])('계속 차단: %s', (text) => {
    expect(filter.checkSync(text).isProfane).toBe(true);
  });
});
