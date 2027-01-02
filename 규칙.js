// 풍선 시제품 규칙. 숫자를 바꾸면 난이도가 바뀝니다. (그림·소리와 분리됨)
(function (root) {
  const CFG = {
    base: 320, grow: 1.5, big: 2.5, balloons: 3, stamps: 3, maxLevel: 200, relicSlots: 8, chairMax: 4,
    wheel: { leak: 3, hold: 5, grow: 11, big: 2 },       // 확률표 기본 21칸(펑 빼고)
    popCard: 9,                                          // '펑' 기본 칸. 칸 수는 단계와 상관없이 같고, 풍선이 커질수록 펑 한 칸의 힘이 세진다
    // 유물이 없을 때 펑 확률. 0~30단계는 단계마다, 그 뒤는 [단계, 확률] 사이를 잇는다
    pop: [0, 0.02, 0.06, 0.13, 0.21, 0.3, 0.347, 0.383, 0.418, 0.443, 0.467, 0.491, 0.505, 0.519, 0.532, 0.545, 0.558, 0.576, 0.594, 0.612, 0.63, 0.639, 0.648, 0.657, 0.666, 0.675, 0.684, 0.693, 0.702, 0.711, 0.72],
    popHigh: [[30, 0.72], [35, 0.729], [40, 0.7379], [50, 0.755], [60, 0.7695], [70, 0.7833], [85, 0.8024], [100, 0.82], [115, 0.8354], [130, 0.8496], [145, 0.8628], [160, 0.8745], [180, 0.8881], [200, 0.9]],
    // 15단계부터 관객 게이지는 crowd배로 찬다. floor: 13단계부터 펑 칸을 아무리 떼어도 남는 칸
    deep: { from: 12, crowd: 0.7, crowdAt: 15, floor: 1 },
    // 24일 = 8일씩 3막. 1막 배우기, 2막 확률 고치기, 3막 13단계 이상으로 버티기
    rent: [1800, 2100, 2600, 3350, 4350, 5700, 8700, 13200, 21000, 32000, 49000, 80000, 130000, 210000, 390000, 620000, 900000, 1300000, 1850000, 2700000, 4400000, 7000000, 10500000, 16000000],
    acts: [1, 9, 17],                                    // 막이 시작하는 날. 2·3막 첫날에는 도장 하나를 지워 준다
    relicDay: [1, 4, 9],                                 // 일반, 희귀, 전설 유물이 나오기 시작하는 날
    relicOdds: [[1, 0, 0], [4, 0.35, 0], [9, 0.45, 0.15], [17, 0.45, 0.3]], // 이 날부터 [날, 희귀, 전설]이 한 칸에 나올 확률
    price: [1, 2, 4], price3: ['band', 'cpr', 'mega', 'spine', 'bulb', 'oops'],   // 유물 값(토큰): 일반, 희귀, 전설. price3에 적힌 것은 3개
    reroll: 0.15,                                        // 유물 새로고침 첫 값 = 그날 자릿세의 15%. 할 때마다 두 배, 다음 날 처음 값으로
    refill: 3,                                           // 상인 물건이 팔리면 그 자리에 새 물건을 꺼내 놓는 횟수(방문마다)
    specialEvery: 6, specialRate: [4, 5, 6, 6],          // 특별 상품이 나오는 간격과 값(그날 자릿세의 몇 배)
    merchantEvery: 3, showtime: 100, showSec: 4, showSpeed: 2.5,   // 게이지가 100이면 showSec초 동안 안 터지고 펌프가 showSpeed배 빠르다. 바람샘은 나온다
   
    puffTime: 0.95, gapTime: 0.5,                        // 한 번 부는 시간, 결과를 보는 시간(초)
    fin: { goal: 140, spare: 3, grace: 18, puffTime: 0.6, gapTime: 0.28, loyal: 10, cruel: 27, crowAt: 45, crowTime: 4.2, grabAt: [98, 122], grabNeed: 9, need: 2.3, lift0: 0.05, lift1: 0.17, rocket: 30 },
    // 거울 속 천막. key: 들어갈 때 건네는 모양(5 = 유령), risk: 불 때마다 커지는 펑 확률, calm: 막마다 상대의 실수(작을수록 잘한다)
    mirror: { key: 5, need: 2, air: 5, risk: [0, 0, 0, 0, 0.1, 0.2, 0.35, 0.55, 0.8, 1], calm: [0.16, 0.09, 0.05], winTokens: 5, loseTokens: 2 },
    tough: [13, 30, 60, 120],                                 // 이 단계부터 탈출 때 한 번씩 더 버틴다

  };
  // 상인이 파는 것. 값 = 그날 자릿세 x rate
  const MODS = [
    { id: 'grow', name: '성공 칸 덧대기', desc: '성공 칸 +2', rate: 0.35, max: 4, do: g => g.wheel.grow += 2 },
    { id: 'leak', name: '바람샘 칸 떼기', desc: '바람샘 칸 -1', rate: 0.25, ok: g => g.wheel.leak > 0, do: g => g.wheel.leak-- },
    { id: 'hold', name: '유지 칸 바꿔치기', desc: '유지 칸 1개를 대성공 칸으로', rate: 0.45, ok: g => g.wheel.hold > 0, do: g => { g.wheel.hold--; g.wheel.big++; } },
    { id: 'pop', name: '펑 칸 몰래 긁어내기', desc: '모든 단계에서 펑 칸 -1', rate: 0.5, max: 4, do: g => g.popMinus++ },
    { id: 'spare', name: '비상용 고무', desc: '마지막 밤에 쓸 예비 풍선 +1', rate: 0.3, max: 3, do: g => g.spare++ },
    { id: 'free', name: '덤 풍선', desc: '오늘 바로 새 풍선 +1', rate: 0.3, do: g => g.left++ },
    // 특별 상품: 아주 비싸다. 6일마다 하나씩 나오고, 바로 전 방문에서 상인이 무엇을 얼마에 가져올지 알려 준다
    { id: 'slot', big: 1, name: '선반 칸 늘리기', desc: '유물 칸 +1', max: 2, do: () => {} },   // 칸 수는 relicMax가 mods.slot으로 센다
    { id: 'bay', big: 1, name: '걸이 칸 늘리기', desc: '탈출용 풍선 칸 +1', max: 1, do: () => {} },   // chairMax가 mods.bay로 센다
    { id: 'extra', big: 1, name: '빼돌린 풍선 상자', desc: '내일부터 매일 아침 풍선 +1', ok: g => !g.extra, do: g => g.extra = 1 },
    // 귀한 물건: 2막부터 한 칸, 3막부터 두 칸에 나온다. 또 살 때마다 up배 비싸진다
    { id: 'vip', lux: 1, name: '단골 초대장', desc: '풍선 파는 값 +15%', rate: 2, up: 1.8, max: 5, do: () => {} },
    { id: 'time', lux: 1, name: '앙코르 간판', desc: '쇼타임 +1초', rate: 2, up: 1.8, max: 3, do: () => {} },
    { id: 'start', lux: 1, name: '미리 불어 둔 상자', desc: '새 풍선이 1단계 높게 시작', rate: 2.5, up: 1.8, max: 3, do: () => {} },
    { id: 'tank', lux: 1, name: '의자 밑 바람통', desc: '탈출을 15m 위에서 시작', rate: 2, up: 1.8, max: 3, do: () => {} },
    { id: 'insure', lux: 1, name: '풍선 보험증', desc: '다음 펑 한 번을 바람샘으로', rate: 1.5, ok: g => g.insured < 3, do: g => g.insured++ },
    { id: 'eraser', lux: 1, name: '계약서 지우개', desc: '계약서 도장 1개 지우기', rate: 4, ok: g => g.stamps > 0, do: g => { if (g.stamps > 0) g.stamps--; } },
  ];
  // 13단계부터 3단계마다 바뀌는 모양의 능력 (모양.js 순서와 같음). 의자에 묶은 순간부터 작동, 같은 모양은 한 번만
  const PERKS = [
    { id: 'heart', desc: '매일 첫 펑을 대신 맞아 준다.' },
    { id: 'star', desc: '대성공 칸 +2.' },
    { id: 'donut', desc: '바람이 새도 단계가 내려가지 않는다.' },
    { id: 'cactus', desc: '단장이 손을 찔려 자릿세가 20% 준다. 탈출할 때 까마귀가 절반만 온다.' },
    { id: 'octopus', desc: '성공 칸 +4. 탈출할 때 단장의 손을 빨리 뿌리친다.' },
    { id: 'ghost', desc: '풍선이 터지면 다음 풍선이 그 절반 단계에서 시작한다. 최대 8단계.' },
    { id: 'rocket', desc: '매일 첫 풍선이 4단계에서 시작한다. 탈출할 때 30m를 솟구친다.' },
    { id: 'magic', desc: '풍선마다 첫 유지가 대성공으로 바뀐다.' },
    { id: 'ice', desc: '매일 아침 그날 자릿세의 30%를 팁으로 받는다.' },
    { id: 'dino', desc: '펑 칸 -2. 탈출할 때 단장의 손을 한 번 물어뜯는다.' },
  ];
  // 50단계 이후는 몇몇 모양만 능력이 있다. 앞의 숫자는 그 모양이 시작하는 단계
  for (const [l, id, desc] of [
    [52, 'carousel', '모든 새 풍선이 관객 게이지 30이 찬 채로 시작한다.'],
    [61, 'robot', '유물 새로고침이 절반 값.'],
    [67, 'mush', '매일 아침 그날 자릿세의 25%를 월세로 받는다.'],
    [76, 'whale', '쇼타임이 2초 더 길어진다.'],
    [85, 'dragon', '펑 칸 -4.'],
    [91, 'clock', '매일 새 풍선 +1.'],
    [100, 'king', '모든 풍선 값 +40%.'],
    [109, 'penguin', '상인의 물건이 25% 싸다.'],
    [121, 'elephant', '자릿세가 15% 준다.'],
    [127, 'bee', '매일 유물 새로고침 1번이 공짜.'],
    [136, 'cowboy', '성공 칸 +5.'],
    [148, 'sub', '바람샘 칸 -3.'],
    [160, 'rainbow', '대성공 칸 +4.'],
    [172, 'lion', '펑이 나도 절반은 으르렁거려 바람샘으로 바꾼다.'],
    [175, 'doll', '풍선이 터지면 다음 풍선이 그 3분의 1 단계에서 시작한다. 최대 30단계.'],
    [187, 'astro', '매일 첫 풍선이 12단계에서 시작한다.'],
    [193, 'earth', '매일 아침 유물 토큰 +1.'],
    [199, 'carnival', '모든 풍선 값이 두 배.'],
  ]) PERKS[(l - 13) / 3] = { id, desc };
  const formOf = l => l < 13 ? -1 : Math.floor((l - 13) / 3), perkOf = l => PERKS[formOf(l)] || null;
  const toughOf = l => 1 + CFG.tough.filter(q => l >= q).length;
  const R = (id, name, r, desc) => ({ id, name, r, desc });
  const RELICS = [
    R('pump', '삐걱대는 펌프', 0, '성공 칸 +3.'),
    R('candy', '별사탕', 0, '대성공 칸 +1.'),
    R('ticket', '위조 입장권', 0, '풍선 값 +15%.'),
    R('corndog', '상한 콘도그', 0, '바람샘 칸 +2. 샐 때마다 풍선 값의 70%를 현금으로 받는다.'),
    R('pin', '바늘 쿠션', 0, '터지면 다음 풍선은 3단계에서 시작한다.'),
    R('gum', '1952년산 풍선껌', 0, '매일 첫 펑을 막는다. 대신 그 풍선은 더 불 수 없다.'),
    R('hat', '졸린 마술사의 모자', 0, '유지마다 카드 1장. 4장이 모이면 다음 불기는 무조건 대성공.'),
    R('voice', '헬륨 목소리', 1, '샐 때마다 쇼타임 게이지 +35.'),
    R('laugh', '웃음소리 테이프', 1, '터지면 방청객이 웃고, 다음 풍선은 처음 5번 동안 터지지 않는다.'),
    R('drum', '드럼롤', 1, '펑 확률 20% 이상에서 살아남으면 게이지가 두 배로 찬다.'),
    R('cpr', '심폐소생술 포스터', 1, '터질 때 35% 확률로 절반 단계로 쪼그라들며 살아난다.'),
    R('ribbon', '1등 리본', 2, '그날 판 풍선 중 가장 비싼 하나는 값을 60% 더 받는다.'),
    // --- 여기부터 추가 유물. 나쁜 결과도 이득으로 바꿀 수 있어 판마다 방향이 갈린다
    R('patch', '자전거 반창고', 0, '펑 칸 -1.'),
    R('rope', '검은 리본', 0, '펑 확률이 15% 준다.'),
    R('sleepy', '졸음 사탕', 0, '유지 칸 +2. 유지가 2번 이어지면 1단계 오른다.'),
    R('monkey', '태엽 원숭이', 0, '유지할 때마다 다음 성공이 1단계씩 더 오른다. 최대 3단계.'),
    R('eyeball', '유리 눈알', 0, '유지하면 다음 한 번은 성공 칸 +8.'),
    R('dice', '짝짝이 주사위', 0, '바람이 새거나 유지하면 다음 한 번은 대성공 칸 +3.'),
    R('twins', '쌍둥이 인형', 0, '같은 결과가 2번 이어질 때마다 그 풍선 값 +10%.'),
    R('metro', '재촉하는 메트로놈', 0, '유지 칸 2개를 성공 칸으로 바꾼다.'),
    R('clown', '누더기 광대옷', 0, '바람이 샐 때마다 그 풍선 값 +12%.'),
    R('stamp', '참 잘했어요 도장', 0, '성공할 때마다 그 풍선 값 +3%.'),
    R('queue', '새치기 표', 0, '풍선마다 첫 번째가 성공이면 2단계 더 오른다.'),
    R('trophy', '연승 트로피', 0, '성공이 2번 이어질 때마다 그 풍선 값 +12%.'),
    R('croc', '악어 이빨', 0, '5단계 이상 풍선이 터지면 다음 풍선은 성공 칸 +6.'),
    R('scrap', '고무 조각 수거함', 1, '풍선이 터지면 그 값의 30%를 번다.'),
    R('roly', '오기 부리는 오뚝이', 1, '바람이 새면 50% 확률로 오히려 1단계 오른다.'),
    R('band', '두꺼운 고무줄', 1, '펑 칸 -2.'),
    R('glove', '불 먹는 사람의 장갑', 1, '6단계 이상에서 펑 확률이 25% 준다.'),
    R('dumbbell', '차력사의 아령', 1, '유지하면 다음 한 번은 펑 확률이 35% 준다.'),
    R('yoyo', '잠꼬대하는 요요', 1, '유지하면 50% 확률로 1단계 오른다.'),
    R('lemon', '식은 레모네이드', 1, '유지할 때마다 그 풍선 값 +8%.'),
    R('mega', '메아리 확성기', 1, '성공하면 30% 확률로 1단계 더 오른다.'),
    R('foot', '토끼 발', 1, '성공할 때마다 그 풍선의 펑 확률이 4%씩 준다. 최대 20%.'),
    R('gear', '회전목마 톱니', 1, '성공 2번마다 그 풍선의 성공 칸 +1.'),
    R('crown', '종이 왕관', 1, '대성공하면 다음 한 번은 펑 확률이 35% 준다.'),
    R('tarot', '점쟁이의 카드', 1, '대성공 칸 +2.'),
    R('coupon', '닳은 할인권', 1, '매일 유물 새로고침 1번이 공짜.'),
    R('regular', '단골 도장판', 1, '상인의 물건이 35% 싸다.'),
    R('clap', '박수 기계', 1, '쇼타임이 끝나면 2단계 오른다.'),
    R('permit', '위조 출고증', 2, '내일부터 매일 풍선 +1.'),
    R('popcorn', '바닥 없는 팝콘통', 2, '유지할 때마다 그 풍선의 대성공 칸 +1.'),
    R('oops', '단장의 건망증', 2, '자릿세를 못 내도 도장을 한 번 안 찍는다. 그리고 사라진다.'),
    R('spine', '코끼리 등뼈', 2, '바람이 3번 새면 다음 펑을 바람샘으로 바꾼다.'),
    R('gold', '금박 인장', 2, '12단계 이상 풍선 값 +50%.'),
    R('copy', '계약서 사본', 2, '펑 칸 -1. 자릿세가 20% 준다.'),
    R('bulb', '꺼지지 않는 조명', 2, '쇼타임이 2초 더 이어진다.'),
    R('tramp', '무너지지 않는 트램펄린', 2, '풍선마다 첫 번째 펑은 바람샘으로 바뀐다.'),
  ];
  // 거울 속 천막에서 이겨야만 얻는 유물. 유물 칸을 차지하지 않고 할머니 기계에는 나오지 않는다
  const MIRROR = [
    { id: 'flip', name: '뒤집힌 손거울', desc: '매일 첫 펑이 대성공으로 뒤집힌다.' },
    { id: 'echo', name: '거울 속 쌍둥이', desc: '매일 처음 파는 풍선 값을 두 번 받는다.' },
    { id: 'back', name: '거꾸로 가는 시계', desc: '바람이 새면 내려가지 않고 오히려 오른다.' },
  ];
  // 펑 한 칸의 힘 = 확률/(1-확률) x 나머지 기본 칸 / 펑 기본 칸. 그래서 좋은 칸을 늘리면 펑 확률이 내려가고, 펑 칸 하나를 떼는 효과는 큰 풍선에서도 남는다
  const D = CFG.deep;
  const popAt = l => { if (l <= 30) return CFG.pop[l]; const R = CFG.popHigh; let i = 1; while (i < R.length - 1 && l > R[i][0]) i++; const a = R[i - 1], b = R[i]; return a[1] + (b[1] - a[1]) * Math.min(1, (l - a[0]) / (b[0] - a[0])); };
  const BASE = Object.values(CFG.wheel).reduce((a, b) => a + b, 0), popForce = l => popAt(l) / (1 - popAt(l)) * BASE / CFG.popCard;
  const worthAt = Array.from({ length: CFG.maxLevel + 3 }, (_, l) => CFG.grow ** l);   // 한 단계에 1.5배
  const heft = l => l <= 12 ? l : 12 + (l - 12) * 0.06;   // 의자를 띄우는 힘
  const KEYS = ['pop', 'leak', 'hold', 'grow', 'big'];
  const zero = () => ({ pop: 0, leak: 0, hold: 0, grow: 0, big: 0 });
  class Game {
    constructor(rng) { this.rng = rng || Math.random; this.reset(); }
    reset() {
      this.day = 1; this.cash = 0; this.today = 0; this.stamps = 0; this.insured = 0; this.tokens = 0; this.mirAct = 0; this.mirror = []; this.special = null; this.relics = new Set(); this.mods = {}; this.wheel = { ...CFG.wheel }; this.popMinus = 0;
      this.cards = 0; this.extra = 0; this.pardon = false; this.spare = CFG.fin.spare; this.chair = []; this.coon = 0; this.pops = 0; this.over = null; this.bestLevel = 0; this.log = zero(); this.expected = zero(); this.startDay();
    }
    has(id) { return this.relics.has(id) || this.mirror.includes(id); }
    mate(id) { return this.chair.some(c => perkOf(c.level)?.id === id); }
    get baseRent() { return CFG.rent[this.day - 1]; }
    get rent() { return Math.round(this.baseRent * (this.mate('cactus') ? 0.8 : 1) * (this.has('copy') ? 0.8 : 1) * (this.mate('elephant') ? 0.85 : 1)); }
    // 돈은 둘로 나뉜다. today: 오늘 번 돈(자릿세는 이것으로만), cash: 내 돈(상인에게만 쓴다. 자릿세에는 못 쓴다)
    // 자릿세를 채우고 넘친 돈은 바로 내 돈처럼 쓸 수 있다
    get money() { return this.cash + Math.max(0, this.today - this.rent); }
    get lastDay() { return CFG.rent.length; }
    get act() { return CFG.acts.filter(d => this.day >= d).length; }
    startDay() {
      this.left = CFG.balloons + this.extra + (this.has('permit') ? 1 : 0) + (this.mate('clock') ? 1 : 0); this.croc = 0; this.coupon = this.has('coupon') || this.mate('bee'); this.park = []; this.best = 0; this.carry = this.mate('astro') ? 12 : this.mate('rocket') ? 4 : 0; this.nextSafe = 0; this.heart = this.mate('heart'); this.heartUsed = false; this.flipUsed = false;
      this.tip = Math.round(this.baseRent * ((this.mate('ice') ? 0.3 : 0) + (this.mate('mush') ? 0.25 : 0))); this.today = this.tip;
      if (this.mate('earth') && !this.loading) this.tokens++;
      this.gum = this.has('gum'); this.sold = []; this.b = null; this.stock();   // 첫 풍선도 직접 끼운다
    }
    blank(lv, value) { return { level: lv, value: value ?? CFG.base * worthAt[lv], n: 0, safe: 0, locked: false, gauge: 0, show: 0,
        mul: 1, add: { grow: 0, big: 0 }, nx: {}, last: null, run: 0, ups: 0, wind: 0, foot: 0, leaks: 0, guard: false, tramp: this.has('tramp') }; }   // 새 풍선 하나. 뒤쪽 값들은 이 풍선에만 붙는 유물 효과
    // 관객 게이지와 쇼타임은 풍선마다 따로 쌓이고, 묶거나 되돌려 둬도 그 풍선에 남는다
    get gauge() { return this.b ? this.b.gauge : 0; }
    get show() { return this.b ? this.b.show : 0; }
    // 불던 풍선을 처음 자리에 되돌려 두고(putPark) 다시 꺼낸다(takePark). 그날만 간다
    putPark() { if (!this.b) return null; const b = this.b; this.park.push(b); this.b = null; return b; }
    takePark(j) { if (this.b || !this.park[j]) return null; return this.b = this.park.splice(j, 1)[0]; }
    // 쇼타임 시간을 흘린다. busy(부는 중)면 그 한 번이 끝날 때까지 지켜 준다. 끝난 순간에만 결과를 돌려준다
    showTick(dt, busy) { const b = this.b; if (!b || !b.show) return null; b.show = Math.max(busy ? 0.001 : 0, b.show - dt); if (b.show) return null; const clap = this.has('clap'); if (clap) this.rise(b, 2); return { clap }; }
    next() {
      if (this.left <= 0) { this.b = null; return null; }
      this.left--; const lv = this.carry + (this.mods.start || 0);
      this.b = { ...this.blank(lv), safe: this.nextSafe, add: { grow: this.croc, big: 0 }, gauge: this.mate('carousel') ? 30 : 0 };
      this.carry = 0; this.nextSafe = 0; this.croc = 0; return this.b;
    }
    odds(b = this.b) { const o = this.cells(b), t = KEYS.reduce((a, k) => a + o[k], 0); for (const k of KEYS) o[k] /= t;
      const c = this.cutOf(b); if (c < 1 && o.pop > 0 && o.pop < 1) { const p = o.pop * c, m = (1 - p) / (1 - o.pop); for (const k of KEYS) o[k] *= m; o.pop = p; }
      return o; }
    cutOf(b) { return (this.has('rope') ? 0.85 : 1) * (this.has('glove') && b.level >= 6 ? 0.75 : 1) * (b.nx?.cut || 1) * (1 - (b.foot || 0)); }   // 펑 확률에 곱하는 값
    rise(b, n) { const q = Math.min(CFG.maxLevel, b.level + n); b.value *= worthAt[q] / worthAt[b.level]; b.level = q; }
    get popCut() { return this.popMinus + (this.mate('dino') ? 2 : 0) + (this.mate('dragon') ? 4 : 0) + (this.has('patch') ? 1 : 0) + (this.has('band') ? 2 : 0) + (this.has('copy') ? 1 : 0); }
    table() {                                             // 벽에 적힌 내 칸. 유물·상인·동료로만 바뀌고 풍선 단계로는 바뀌지 않는다
      const w = this.wheel, swap = this.has('metro') ? Math.min(2, w.hold) : 0; return { pop: Math.max(0, CFG.popCard - this.popCut), leak: Math.max(0, w.leak + (this.has('corndog') ? 2 : 0) - (this.mate('sub') ? 3 : 0)), hold: w.hold - swap + (this.has('sleepy') ? 2 : 0),
        grow: w.grow + swap + (this.has('pump') ? 3 : 0) + (this.mate('octopus') ? 4 : 0) + (this.mate('cowboy') ? 5 : 0), big: w.big + (this.has('candy') ? 1 : 0) + (this.has('tarot') ? 2 : 0) + (this.mate('star') ? 2 : 0) + (this.mate('rainbow') ? 4 : 0) };
    }
    cells(b = this.b) {                                   // 결과마다 칸이 몇 개인지
      const o = this.table();                            // 풍선이 커질수록 펑 한 칸의 힘만 세진다
      o.pop = Math.max(b.level > D.from ? D.floor : 0, o.pop) * popForce(b.level);
      for (const k of ['grow', 'big']) o[k] += (b.add?.[k] || 0) + (b.nx?.[k] || 0);
      if (this.safe(b)) o.pop = 0;
      if (this.cards >= 4) { for (const k of KEYS) o[k] = 0; o.big = 1; }
      return o;
    }
    safe(b = this.b) { return b.safe > 0 || b.show > 0; }
    canPuff() { return !!this.b && !this.b.locked && this.b.level < CFG.maxLevel; }
    puff() {
      const b = this.b, o = this.odds(), ev = { res: 'big', from: b.level, cash: 0, fx: [] }, fx = (id, t) => ev.fx.push([id, t]), H = id => this.has(id);
      let x = this.rng(); for (const k of KEYS) { if (x < o[k]) { ev.res = k; break; } x -= o[k]; }
      for (const k of KEYS) this.expected[k] += o[k]; this.log[ev.res]++;
      if (this.cards >= 4) { this.cards = 0; ev.card = true; }
      if (ev.res === 'hold' && !b.trick && this.mate('magic')) { b.trick = true; ev.res = 'big'; ev.magic = true; }
      b.n++; if (b.safe > 0) b.safe--; b.nx = {};
      if (ev.res === 'pop' && H('flip') && !this.flipUsed) { this.flipUsed = true; ev.res = 'big'; ev.flip = true; fx('flip', '펑이 뒤집혔다!'); }
      if (!b.show && ev.res !== 'pop') b.gauge += o.pop * 100 * (this.has('drum') && o.pop >= 0.2 ? 2 : 1) * (ev.from >= D.crowdAt ? D.crowd : 1);   // 큰 풍선은 펑이 잦아 게이지가 너무 빨리 차므로 천천히 채운다
      if (ev.res === 'pop') {
        if (this.heart) { this.heart = false; this.heartUsed = true; ev.saved = 'heart'; return ev; }
        if (this.gum) { this.gum = false; b.locked = true; ev.saved = 'gum'; return ev; }
        if (b.tramp) { b.tramp = false; ev.res = 'leak'; fx('tramp', '트램펄린이 받았다!'); }
        else if (b.guard) { b.guard = false; ev.res = 'leak'; fx('spine', '등뼈가 버텼다!'); }
        else if (this.mate('lion') && this.rng() < 0.5) { ev.res = 'leak'; fx('lion', '어흥! 펑이 도망갔다'); }
        else if (this.insured > 0) { this.insured--; ev.res = 'leak'; fx('insure', '보험 처리!'); }
      }
      if (ev.res === 'pop') {
        if (this.has('cpr') && this.rng() < 0.35) { const q = Math.floor(b.level / 2); b.value *= worthAt[q] / worthAt[b.level]; b.level = q; ev.saved = 'cpr'; return ev; }
        ev.lost = this.worth(b); if (H('scrap')) { ev.cash = ev.lost * 0.3; this.today += ev.cash; fx('scrap', '조각값 +$' + Math.round(ev.cash)); } if (H('croc') && b.level >= 5) { this.croc = 6; fx('croc', '다음 풍선 성공 칸 +6'); } this.pops++; if (this.has('pin')) this.carry = 3; if (this.mate('doll')) this.carry = Math.max(this.carry, Math.min(30, Math.floor(b.level / 3))); if (this.mate('ghost')) { const q = Math.min(8, Math.floor(b.level / 2)); if (q > this.carry) { this.carry = q; ev.ghost = q; } } if (this.has('laugh')) this.nextSafe = 5; this.b = null; return ev;
      }
      if (ev.res === 'leak') {
        if (this.has('corndog')) { ev.cash = b.value * 0.7; this.today += ev.cash; }
        if (H('back')) { this.rise(b, 1); ev.back = true; fx('back', '거꾸로 올랐다!'); }
        else if (b.level && this.mate('donut')) ev.donut = true;
        else if (b.level) { b.level--; b.value /= CFG.grow; }
        if (this.has('voice')) b.gauge += 35;
        if (H('clown')) { b.mul *= 1.12; fx('clown', '값 +12%'); }
        if (H('roly') && this.rng() < 0.5) { this.rise(b, ev.from && !ev.donut && !ev.back ? 2 : 1); fx('roly', '오히려 올랐다!'); }
        if (H('spine') && ++b.leaks % 3 === 0) { b.guard = true; fx('spine', '다음 펑을 막는다'); }
      }
      if (ev.res === 'hold' && this.has('hat')) this.cards++;
      const up = ev.res === 'grow' || ev.res === 'big', twice = b.last === ev.res;
      if (ev.res === 'hold') {
        if (H('eyeball')) { b.nx.grow = 8; fx('eyeball', '다음 성공 칸 +8'); }
        if (H('dumbbell')) { b.nx.cut = 0.65; fx('dumbbell', '다음 펑 확률 -35%'); }
        if (H('lemon')) { b.mul *= 1.08; fx('lemon', '값 +8%'); }
        if (H('popcorn')) { b.add.big++; fx('popcorn', '대성공 칸 +1'); }
        if (H('monkey') && b.wind < 3) { b.wind++; fx('monkey', `다음 성공 +${b.wind}단계`); }
        if (H('sleepy') && twice) { this.rise(b, 1); fx('sleepy', '자면서 컸다!'); }
        if (H('yoyo') && this.rng() < 0.5) { this.rise(b, 1); fx('yoyo', '요요가 끌어올렸다!'); }
      }
      if (H('dice') && (ev.res === 'hold' || ev.res === 'leak')) { b.nx.big = 3; fx('dice', '다음 대성공 칸 +3'); }
      if (H('twins') && twice) { b.mul *= 1.1; fx('twins', '값 +10%'); }
      b.last = H('twins') && twice || H('sleepy') && twice ? null : ev.res;
      if (ev.res === 'grow' || ev.res === 'big') {
        const big = ev.res === 'big';
        b.level = Math.min(CFG.maxLevel, b.level + (big ? 2 : 1)); b.value *= big ? CFG.big : CFG.grow;
      }
      if (up) {
        b.ups++; b.run++;
        if (H('stamp')) { b.mul *= 1.03; fx('stamp', '값 +3%'); }
        if (H('trophy') && b.run % 2 === 0) { b.mul *= 1.12; fx('trophy', '값 +12%'); }
        if (H('foot') && b.foot < 0.199) { b.foot += 0.04; fx('foot', '펑 확률 -4%'); }
        if (H('gear') && b.ups % 2 === 0) { b.add.grow++; fx('gear', '성공 칸 +1'); }
        if (H('crown') && ev.res === 'big') { b.nx.cut = 0.65; fx('crown', '다음 펑 확률 -35%'); }
        if (H('queue') && b.n === 1) { this.rise(b, 2); fx('queue', '새치기 +2단계!'); }
        if (b.wind) { this.rise(b, b.wind); fx('monkey', `태엽 +${b.wind}단계!`); b.wind = 0; }
        if (H('mega') && this.rng() < 0.3) { this.rise(b, 1); fx('mega', '메아리 +1단계!'); }
      } else b.run = 0;
      this.bestLevel = Math.max(this.bestLevel, b.level);
      if (b.gauge >= CFG.showtime && !b.show) { b.gauge = 0; b.show = CFG.showSec + (H('bulb') ? 2 : 0) + (this.mate('whale') ? 2 : 0) + (this.mods.time || 0); b.showMax = b.show; ev.showStart = true; }
      return ev;
    }
    worth(b = this.b) { return b.value * (b.mul || 1) * (1 + 0.15 * (this.mods.vip || 0)) * (this.has('ticket') ? 1.15 : 1) * (this.has('gold') && b.level >= 12 ? 1.5 : 1) * (this.mate('king') ? 1.4 : 1) * (this.mate('carnival') ? 2 : 1); }
    get sellWorth() { return this.worth() * (this.has('echo') && !this.sold.length ? 2 : 1); }
    sell() { const b = this.b, v = this.sellWorth; this.today += v; this.best = Math.max(this.best, v); this.sold.push(b.level); this.b = null; return v; }
    settle() {
      const bonus = this.has('ribbon') ? this.best * 0.6 : 0; this.today += bonus;
      const need = this.rent, had = this.today, ok = had >= need, rest = ok ? had - need : 0;
      this.cash = Math.max(0, this.cash + rest); this.today = 0; const oops = !ok && this.has('oops'); if (oops) this.relics.delete('oops'); else if (!ok) this.stamps++;
      if (this.stamps >= CFG.stamps) this.over = 'lose'; else if (this.day >= this.lastDay) this.over = 'win';
      return { ok, need, had, bonus, rest, oops };
    }
    // 다음 특별 상품을 미리 정한다. 값도 이때 정해져서 돈을 모을 목표가 된다
    planSpecial() {
      const e = CFG.specialEvery, day = this.day % e === 0 ? this.day : this.day + CFG.merchantEvery; if (this.day % CFG.merchantEvery || day % e || day > this.lastDay || this.special?.day === day) return;
      let c = MODS.filter(m => m.big && (!m.ok || m.ok(this)) && (this.mods[m.id] || 0) < (m.max || 1)); if (day === this.lastDay) c = c.filter(m => m.id !== 'extra');
      if (!c.length) { this.special = null; return; }
      const fresh = c.filter(m => m.id !== this.special?.id), q = fresh.length ? fresh : c; this.special = { id: q[Math.floor(this.rng() * q.length)].id, day, cost: Math.round(CFG.rent[day - 1] * CFG.specialRate[day / e - 1] / 10) * 10 };
    }
    get specialCost() { return this.special ? Math.round(this.special.cost * (this.has('regular') ? 0.65 : 1) * (this.mate('penguin') ? 0.75 : 1)) : 0; }
    // 아직 안 온 특별 상품 예고
    get teaser() { return this.special && this.special.day > this.day ? { ...MODS.find(m => m.id === this.special.id), day: this.special.day, cost: this.specialCost } : null; }
    get chairMax() { return CFG.chairMax + (this.mods.bay || 0); }
    priceOf(m) { return Math.round(this.baseRent * m.rate * (m.up || 1) ** (this.mods[m.id] || 0) * (this.has('regular') ? 0.65 : 1) * (this.mate('penguin') ? 0.75 : 1)); }
    stock() {                                             // 유물 기계는 매일, 상인은 3일마다
      const mix = a => a.map(v => [this.rng(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
      this.rerolls = 0; this.passed = {}; this.free = this.day === 1 && !this.relics.size; this.stockRelics();   // 첫날에는 유물 하나가 공짜
      this.merchant = this.day % CFG.merchantEvery === 0;
      this.refill = CFG.refill; this.planSpecial(); const sp = this.merchant && this.special?.day === this.day ? MODS.find(m => m.id === this.special.id) : null;
      const pool = this.merchant ? mix(MODS.filter(m => !m.big && (!m.ok || m.ok(this)) && (this.mods[m.id] || 0) < (m.max || 99))) : [], nl = this.day >= CFG.acts[2] ? sp ? 1 : 2 : this.day >= CFG.acts[1] ? 1 : 0, lux = pool.filter(m => m.lux).slice(0, nl), low = pool.filter(m => !m.lux).slice(0, 3 - lux.length - (sp ? 1 : 0));
      this.goods = [...low, ...lux, ...(sp ? [sp] : [])].map(mod => ({ mod, cost: mod.big ? this.specialCost : this.priceOf(mod), sold: false }));
    }
    // 칸마다 등급을 먼저 뽑고 그 안에서 고른다. 오늘 이미 지나친 유물은 지나칠 때마다 나올 무게가 절반
    stockRelics() {
      const [, rare, leg] = CFG.relicOdds.filter(o => this.day >= o[0]).pop(), pool = RELICS.filter(r => !this.has(r.id) && this.day >= CFG.relicDay[r.r]); this.shelf = [];
      for (let i = 0; i < 3 && pool.length; i++) {
        const x = this.rng(), want = x < leg ? 2 : x < leg + rare ? 1 : 0; let a = pool.filter(r => r.r === want); for (let k = 0; k < 3 && !a.length; k++) a = pool.filter(r => r.r === k);
        const w = r => 0.5 ** (this.passed[r.id] || 0); let y = this.rng() * a.reduce((m, r) => m + w(r), 0), hit = a[a.length - 1]; for (const r of a) if ((y -= w(r)) < 0) { hit = r; break; }
        pool.splice(pool.indexOf(hit), 1); this.shelf.push({ relic: hit, price: CFG.price3.includes(hit.id) ? 3 : CFG.price[hit.r], sold: false });
      }
    }
    get rerollCost() { return this.coupon ? 0 : Math.ceil(this.baseRent * CFG.reroll * 2 ** this.rerolls * (this.mate('robot') ? 0.5 : 1)); }
    whyNoReroll() {
      if (this.day === 1) return '첫날에는 새로고침이 없음';
      const on = this.shelf.filter(s => !s.sold).map(s => s.relic.id); if (!RELICS.some(r => !this.has(r.id) && this.day >= CFG.relicDay[r.r] && !on.includes(r.id))) return '더 보여 줄 유물이 없음';
      return this.money < this.rerollCost ? '내 돈이 모자람' : '';
    }
    reroll() { if (this.whyNoReroll()) return null; const c = this.rerollCost; this.cash -= c; if (this.coupon) this.coupon = false; else this.rerolls++; for (const s of this.shelf) if (!s.sold) this.passed[s.relic.id] = (this.passed[s.relic.id] || 0) + 1; this.stockRelics(); return c; }
    get merchantIn() { const e = CFG.merchantEvery, n = Math.ceil(this.day / e) * e; return n > this.lastDay ? null : n - this.day; }
    whyNot(i) { const s = this.shelf[i]; return !s ? '빈칸' : s.sold ? '품절' : this.free ? '' : this.tokens < s.price ? '토큰이 모자람' : ''; }
    // 어떤 풍선이든 할머니 기계에 넣으면 유물 토큰 1개. from: 'b' 펌프, 'new' 새 풍선, 'park' 되돌려 둔 풍선, 'tie' 걸이
    feed(from, i) {
      if (from === 'b') { if (!this.b) return 0; this.b = null; } else if (from === 'new') { if (this.left <= 0) return 0; this.left--; }
      else if (from === 'park') { if (!this.park[i]) return 0; this.park.splice(i, 1); } else { if (!this.chair[i]) return 0; this.chair.splice(i, 1); if (!this.mate('heart')) this.heart = false; }
      this.tokens++; return 1;
    }
    // 거울 속 천막: 유령 풍선을 건네면 한 막에 한 번 들어간다
    get mirOpen() { return this.mirAct < this.act; }
    mirPay(from, i) { const a = from === 'tie' ? this.chair : this.park; if (!this.mirOpen || !a[i] || formOf(a[i].level) !== CFG.mirror.key) return false; a.splice(i, 1); if (!this.mate('heart')) this.heart = false; this.mirAct = this.act; return true; }
    mirEnd(win) {
      const left = MIRROR.filter(m => !this.mirror.includes(m.id)); if (win && left.length) { const m = left[Math.floor(this.rng() * left.length)]; this.mirror.push(m.id); return { relic: m }; }
      const n = win ? CFG.mirror.winTokens : CFG.mirror.loseTokens; this.tokens += n; return { tokens: n };
    }
    // 유물 칸이 다 찼으면 가장 오래된 유물이 빠지고 새 유물이 들어온다
    get relicMax() { return CFG.relicSlots + (this.mods.slot || 0); }
    get full() { return this.relics.size >= this.relicMax; }
    // 유물 하나를 버리고 그 자리에 새 유물을 둔다
    swapRelic(out, id) { this.relics = new Set([...this.relics].map(r => r === out ? id : r)); if (out === 'hat') this.cards = 0; if (out === 'gum') this.gum = false; }
    insert(i, out) { if (this.whyNot(i) || this.full && !this.relics.has(out)) return null; const s = this.shelf[i]; if (this.full) this.swapRelic(out, s.relic.id); else this.relics.add(s.relic.id); s.sold = true; if (this.free) this.free = false; else this.tokens -= s.price; if (s.relic.id === 'gum') this.gum = true; if (s.relic.id === 'coupon') this.coupon = true; if (s.relic.id === 'regular') for (const q of this.goods) q.cost = Math.round(q.cost * 0.65); return s.relic; }
    // 사기 전에 미리 보기: 지금 상태를 베껴서 거기에만 적용
    after(f) { const c = Object.assign(Object.create(Game.prototype), this, { wheel: { ...this.wheel }, relics: new Set(this.relics) }); f(c); return c; }
    buy(i) { const s = this.goods[i]; if (!s || s.sold || this.money < s.cost) return null; this.cash -= s.cost; s.sold = true; s.mod.do(this); this.mods[s.mod.id] = (this.mods[s.mod.id] || 0) + 1;
      if (!s.mod.big && this.refill > 0) { const c = MODS.filter(m => !m.big && !!m.lux === !!s.mod.lux && m !== s.mod && !this.goods.some(g => g !== s && g.mod === m) && (!m.ok || m.ok(this)) && (this.mods[m.id] || 0) < (m.max || 99)); if (c.length) { this.refill--; const mod = c[Math.floor(this.rng() * c.length)]; this.goods[i] = { mod, cost: this.priceOf(mod), sold: false }; } }
      return s.mod; }
    // 자리가 다 찼을 때 내릴 풍선: 같은 모양이 있으면 그것, 없으면 가장 낮은 단계. 바꿀 이유가 없으면 -1
    swapAt() {
      if (!this.b) return -1; const l = this.b.level, low = a => a.reduce((m, i) => m < 0 || this.chair[i].level < this.chair[m].level ? i : m, -1), all = this.chair.map((_, i) => i);
      const same = perkOf(l) ? all.filter(i => perkOf(this.chair[i].level) === perkOf(l)) : []; if (same.length) { const i = low(same); return this.chair[i].level < l ? i : -1; }
      const i = low(all); return perkOf(l) && !perkOf(this.chair[i].level) || this.chair[i].level < l ? i : -1;
    }
    // i: 꽉 찼을 때 바꿀 칸. 안 적으면 swapAt이 고른다. 빠진 풍선은 버리지 않고 되돌려 둔 풍선(park)으로 옮긴다
    canTie(i) { return !!this.b && (this.chair.length < this.chairMax || this.park.length < 10 && (!!this.chair[i] || this.swapAt() >= 0)); }
    tie(tag, i) {
      if (!this.canTie(i)) return null; const c = { level: this.b.level, tag, value: this.b.value * (this.b.mul || 1), b: { ...this.b } }, k = perkOf(c.level), at = this.chair.length < this.chairMax ? this.chair.length : this.chair[i] ? i : this.swapAt(), fresh = k && !this.mate(k.id) ? k : null; let out = null;
      if (this.chair.length < this.chairMax) this.chair.push(c); else { out = this.chair[at]; this.chair[at] = c; this.park.push({ gauge: 0, show: 0, ...(out.b || this.blank(out.level, out.value)), tag: out.tag }); if (!this.mate('heart')) this.heart = false; }
      if (fresh?.id === 'heart') this.heart = !this.heartUsed; this.b = null; return { fresh, out, at };
    }
    // 묶어 둔 풍선은 펌프가 비었을 때 다시 꺼내 불 수 있다. 상태는 묶을 때 그대로, 꺼내 있는 동안 동료 능력은 쉰다
    tiedWorth(c) { return this.worth({ level: c.level, value: c.value ?? CFG.base * worthAt[c.level] }); }
    take(i) { const c = this.chair[i]; if (!c || this.b) return null; this.chair.splice(i, 1); if (!this.mate('heart')) this.heart = false; this.b = c.b ? { gauge: 0, show: 0, ...c.b } : this.blank(c.level, c.value); return this.b; }
    // 이어하기용 저장. 하루를 시작할 때의 상태만 담는다
    save() { const o = { v: 25, relics: [...this.relics], cash: this.cash }; for (const k of Game.KEEP) o[k] = this[k]; return JSON.parse(JSON.stringify(o)); }
    // 확률과 값을 바꾸기 전(v24) 세이브: 돈과 풍선 값을 새 단위(64배)로 옮기고 기본 칸이 달라진 만큼 더한다
    static upgrade(o) {
      if (o?.v !== 24) return o; const n = JSON.parse(JSON.stringify(o)), K = CFG.base / 5; n.v = 25; n.cash *= K;
      if (n.wheel) { n.wheel.hold++; n.wheel.grow++; n.wheel.big = Math.max(0, n.wheel.big - 1); }
      for (const c of n.chair || []) { c.value = c.value === undefined ? CFG.base * (c.level <= 12 ? CFG.grow ** c.level : CFG.grow ** 12 * 1.25 ** ((c.level - 12) / 5)) : c.value * K; if (c.b?.value !== undefined) c.b.value *= K; }
      if (n.special) n.special.cost = Math.round(CFG.rent[n.special.day - 1] * CFG.specialRate[n.special.day / CFG.specialEvery - 1] / 10) * 10;
      return n;
    }
    load(o) { o = Game.upgrade(o); if (!o || o.v !== 25 || !(o.day >= 1 && o.day <= this.lastDay)) return false; this.reset(); for (const k of Game.KEEP) if (o[k] !== undefined) this[k] = o[k]; this.cash = o.cash; this.relics = new Set(o.relics.filter(i => RELICS.some(r => r.id === i))); this.loading = true; this.startDay(); this.loading = false; return true; }
    nextDay() { this.day++; this.pardon = CFG.acts.includes(this.day) && this.stamps > 0; if (this.pardon) this.stamps--; this.startDay(); }
  }
  Game.KEEP = ['day', 'stamps', 'insured', 'tokens', 'mirAct', 'mirror', 'special', 'mods', 'wheel', 'popMinus', 'cards', 'extra', 'spare', 'chair', 'coon', 'pops', 'bestLevel', 'log', 'expected'];
  // 거울 속 대결: 번갈아 유령 풍선을 분다. 자기 차례에 터뜨린 쪽이 이긴다(밖과 반대). 숨은 판마다 정해져 있다
  class Duel {
    constructor(rng, act = 1) { this.rng = rng || Math.random; this.act = act; this.wins = [0, 0]; this.round = 0; this.start(); }
    start() { const C = CFG.mirror; this.n = 0; this.air = [C.air, C.air]; this.turn = this.round % 2; this.round++; }   // turn 0: 나, 1: 거울 속 나
    risk(n = this.n) { const R = CFG.mirror.risk; return R[Math.min(n, R.length - 1)]; }
    chance(k, n = this.n) { let q = 1; for (let i = 0; i < k; i++) q *= 1 - this.risk(n + i); return 1 - q; }          // k번 불 때 터질 확률
    get max() { return Math.min(3, this.air[this.turn]); }
    blow() { const p = this.rng() < this.risk(); this.n++; this.air[this.turn]--; if (p) this.wins[this.turn]++; return p; }
    pass() { this.turn = 1 - this.turn; if (!this.air[this.turn]) this.turn = 1 - this.turn; }
    get over() { return Math.max(...this.wins) >= CFG.mirror.need; }
    // 지금 차례인 쪽이 k번 불었을 때의 승률
    value(k, n = this.n, a = this.air[this.turn], b = this.air[1 - this.turn], memo = {}) {
      const best = (n, a, b) => { if (!a && !b) return 0; if (!a) return 1 - best(n, b, a); const key = n + ',' + a + ',' + b; if (memo[key] === undefined) { let m = 0; for (let k = 1; k <= Math.min(3, a); k++) m = Math.max(m, val(k, n, a, b)); memo[key] = m; } return memo[key]; };
      const val = (k, n, a, b) => { const p = this.chance(k, n); return p + (1 - p) * (1 - best(n + k, b, a - k)); }; return val(k, n, a, b);
    }
    think() { const T = CFG.mirror.calm[this.act - 1], w = []; for (let k = 1; k <= this.max; k++) w.push(Math.exp(this.value(k) / T)); let y = this.rng() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((y -= w[i]) < 0) return i + 1; return 1; }   // 가끔 실수한다
  }
  // 피날레: 의자에 풍선을 묶고 탈출. 그림 없이 규칙만
  class Finale {
    constructor(g) {
      const F = CFG.fin; this.g = g; this.F = F; this.list = g.chair.map(c => ({ ...c, hp: toughOf(c.level) })); this.boost = this.ally('rocket') ? F.rocket : 0; this.chomp = this.ally('dino'); g.heart = g.mate('heart'); this.x = 0; this.alt = 0; this.top = 0; this.v = 0; this.t = 0; this.darts = []; this.dt = 2.5; this.over = null;
      this.mood = g.pops <= F.loyal ? 'loyal' : g.pops >= F.cruel ? 'cruel' : 'plain'; this.shield = this.mood === 'loyal' ? 2 : 0; this.betray = this.mood === 'cruel';
      this.crows = []; this.ct = 1.2; this.shooed = 0; this.grab = null; this.grabs = F.grabAt.slice(); this.mate = g.coon > 0; this.alt = this.top = 15 * (g.mods.tank || 0);
      g.left = g.spare; g.b = null; g.park = []; g.carry = 0; g.nextSafe = 0; g.next();
    }
    ally(id) { return this.list.some(c => perkOf(c.level)?.id === id); }
    get need() { return this.ally('octopus') ? Math.ceil(this.F.grabNeed / 2) : this.F.grabNeed; }
    get lift() { return this.list.reduce((a, b) => a + this.F.lift0 + heft(b.level) * this.F.lift1, 0) - this.F.need; }
    tie(tag) { const b = this.g.b; if (!b || b.level < 1) return false; this.list.push({ level: b.level, tag, hp: toughOf(b.level) }); this.g.b = null; return true; }
    hurt(i, ev, e) { const b = this.list[i]; if (--b.hp > 0) ev.push({ ...e, type: 'hurt', i, b }); else ev.push({ ...e, i, b: this.lose(i) }); }
    lose(i) { return this.list.splice(i, 1)[0]; }
    shoo(c) { if (!this.crows.includes(c)) return false; this.crows = this.crows.filter(q => q !== c); this.shooed++; return true; }
    step(dt, move) {
      const ev = [], r = this.g.rng, F = this.F; if (this.over) return ev; this.t += dt;
      const q = this.grab;
      if (q) { q.t += dt; if (move && move !== q.last) { q.last = move; q.n++; }
        if (this.chomp && q.t > 1) { this.chomp = false; this.grab = null; ev.push({ type: 'chomp' }); }
        else if (q.mate && q.t > 1.6) { this.mate = false; this.grab = null; ev.push({ type: 'bite' }); }
        else if (q.n >= this.need) { this.grab = null; ev.push({ type: 'loose' }); } }
      else this.x = Math.max(-2.4, Math.min(2.4, this.x + move * 2.8 * dt));
      if (!this.grab && this.grabs.length && this.alt >= this.grabs[0]) { this.grabs.shift(); this.grab = { n: 0, last: 0, t: 0, mate: this.mate && !this.grabs.length }; this.darts = []; this.dt = 1.6; ev.push({ type: 'grab' }); }
      if (this.boost > 0) { if (!this.lit) { this.lit = true; ev.push({ type: 'boost' }); } const d = Math.min(this.boost, 14 * dt); this.boost -= d; this.alt += d; this.v = 4; this.top = Math.max(this.top, this.alt); return ev; }
      const want = this.grab ? -2.2 : Math.max(-5, Math.min(4, this.lift * 1.1)); this.v += (want - this.v) * Math.min(1, dt * 1.2);
      this.alt += this.v * dt; this.top = Math.max(this.top, this.alt); if (this.alt <= 0) { this.alt = 0; if (this.v < 0) this.v = 0; if (this.t > F.grace) { this.over = 'lose'; return ev; } }
      if (this.betray && this.alt > 45 && this.list.length > 1) { this.betray = false; const i = this.list.reduce((m, b, k, a) => b.level > a[m].level ? k : m, 0); ev.push({ type: 'betray', i, b: this.lose(i) }); }
      if (!this.grab && this.alt > 4 && this.alt < F.goal * 0.92 && (this.dt -= dt) <= 0) {
        const k = this.alt / F.goal; this.dt = this.crows.length ? 3 : 2.7 - k * 1.3; const a = [this.x + (r() - 0.5) * 0.5]; if (k > 0.45 && r() < 0.5) a.push(this.x + (r() < 0.5 ? -1.5 : 1.5));
        for (const x of a) { const d = { x: Math.max(-2.4, Math.min(2.4, x)), t: 0, dur: 1.5 - k * 0.35 }; this.darts.push(d); ev.push({ type: 'throw', d }); }
      }
      if (!this.grab && this.top > F.crowAt && this.alt < F.goal * 0.93 && (this.ct -= dt) <= 0) {
        this.ct = (6.5 - 2.5 * this.alt / F.goal) * (this.ally('cactus') ? 2 : 1); const free = this.list.filter(b => !this.crows.some(c => c.b === b));
        if (this.list.length > 1 && free.length && this.crows.length < 2) { const c = { b: free[Math.floor(r() * free.length)], t: 0, dur: F.crowTime }; this.crows.push(c); ev.push({ type: 'crow', c }); }
      }
      this.crows = this.crows.filter(c => this.list.includes(c.b));
      if (!this.grab) for (const c of this.crows.slice()) if ((c.t += dt) >= c.dur) { this.crows = this.crows.filter(k => k !== c); const i = this.list.indexOf(c.b); if (this.shield > 0) { this.shield--; ev.push({ type: 'shield', c }); } else this.hurt(i, ev, { type: 'peck', c }); }
      for (const d of this.darts) { d.t += dt; if (d.t >= d.dur) { d.done = true;
        if (Math.abs(this.x - d.x) < 0.6 && this.list.length) { if (this.shield > 0) { this.shield--; ev.push({ type: 'shield', d }); } else { const i = Math.floor(r() * this.list.length); this.hurt(i, ev, { type: 'hit', d }); } } else ev.push({ type: 'miss', d }); } }
      this.darts = this.darts.filter(d => !d.done);
      if (this.alt >= F.goal) this.over = 'win';
      return ev;
    }
  }
  const api = { PERKS, formOf, perkOf, toughOf, popAt, worthAt, CFG, RELICS, MIRROR, MODS, KEYS, Game, Finale, Duel };
  if (typeof module !== 'undefined') module.exports = api; else root.Balloon = api;
})(typeof window !== 'undefined' ? window : globalThis);
