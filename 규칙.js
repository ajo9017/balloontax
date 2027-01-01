// 풍선 시제품 규칙. 숫자를 바꾸면 난이도가 바뀝니다. (그림·소리와 분리됨)
(function (root) {
  const CFG = {
    base: 5, grow: 1.5, big: 2.4, balloons: 3, stamps: 3, maxLevel: 100, relicSlots: 6, chairMax: 4,
    wheel: { leak: 3, hold: 4, grow: 10, big: 3 },       // 확률표 기본 20칸
    popCard: 9,                                          // 벽의 칸 판에 적히는 '펑' 기본 칸. 풍선 단계와 상관없이 고정(실제 위험은 아래 pop 표)
    pop: [0, 0, 1, 1, 2, 4, 6, 9, 12, 15, 19, 23, 27],   // 단계별로 끼어드는 '펑' 칸
    // 13단계부터: 한 번에 여러 단계씩 오른다. 12단계까지의 확률과 값은 그대로
    deep: { from: 12, pop0: 1.5, pop1: 5, minus: 0.35, jump: [[12, 3], [30, 5], [60, 7]], up: 1.25 },
    // 24일 = 8일씩 3막. 1막 배우기, 2막 확률 고치기, 3막 13단계 이상으로 버티기
    rent: [40, 50, 65, 85, 110, 140, 180, 230, 270, 340, 410, 500, 610, 740, 910, 1100, 1300, 1550, 1800, 2150, 2550, 3000, 3500, 4150],
    acts: [1, 9, 17],                                    // 막이 시작하는 날. 2·3막 첫날에는 도장 하나를 지워 준다
    relicDay: [1, 4, 9],                                 // 일반, 희귀, 전설 유물이 나오기 시작하는 날
    need: [3, 5, 7],                                     // 유물 기계에 넣을 풍선의 최소 단계 (일반, 희귀, 전설)
    merchantEvery: 3, showtime: 100, showPuffs: 3,
    puffTime: 0.95, gapTime: 0.5,                        // 한 번 부는 시간, 결과를 보는 시간(초)
    fin: { goal: 140, spare: 3, grace: 18, puffTime: 0.6, gapTime: 0.28, loyal: 10, cruel: 27, crowAt: 45, crowTime: 4.2, grabAt: [98, 122], grabNeed: 9, need: 2.3, lift0: 0.05, lift1: 0.17, rocket: 30 },
    tough: [13, 30, 60],                                 // 이 단계부터 탈출 때 한 번씩 더 버틴다

  };
  // 상인이 파는 것. 값 = 그날 자릿세 x rate
  const MODS = [
    { id: 'grow', name: '성공 칸 덧대기', desc: '성공 칸 +2', rate: 0.35, max: 4, do: g => g.wheel.grow += 2 },
    { id: 'leak', name: '바람샘 칸 떼기', desc: '바람샘 칸 -1', rate: 0.25, ok: g => g.wheel.leak > 0, do: g => g.wheel.leak-- },
    { id: 'hold', name: '유지 칸 바꿔치기', desc: '유지 칸 1개를 대성공 칸으로', rate: 0.45, ok: g => g.wheel.hold > 0, do: g => { g.wheel.hold--; g.wheel.big++; } },
    { id: 'pop', name: '펑 칸 몰래 긁어내기', desc: '모든 단계에서 펑 칸 -1', rate: 0.5, max: 4, do: g => g.popMinus++ },
    { id: 'extra', name: '빼돌린 풍선 상자', desc: '내일부터 매일 풍선 +1', rate: 0.9, ok: g => !g.extra, do: g => g.extra = 1 },
    { id: 'spare', name: '비상용 고무', desc: '마지막 밤에 쓸 예비 풍선 +1', rate: 0.3, max: 3, do: g => g.spare++ },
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
  ];
  // 12단계까지는 원래 표, 그 뒤는 잠잠해졌다가 서서히 다시 위험해진다
  const D = CFG.deep;
  const popAt = l => l < D.from ? CFG.pop[l] : D.pop0 + (D.pop1 - D.pop0) * (l - D.from) / (CFG.maxLevel - D.from);
  const jump = l => { let j = 1; for (const [a, n] of D.jump) if (l >= a) j = n; return j; };
  const worthAt = (() => { const v = [1]; for (let l = 0; l < CFG.maxLevel + 1; l++) v.push(v[l] * (l < D.from ? CFG.grow : D.up ** (1 / jump(l)))); return v; })();
  const heft = l => l <= 12 ? l : 12 + (l - 12) * 0.06;   // 의자를 띄우는 힘
  const KEYS = ['pop', 'leak', 'hold', 'grow', 'big'];
  const zero = () => ({ pop: 0, leak: 0, hold: 0, grow: 0, big: 0 });
  class Game {
    constructor(rng) { this.rng = rng || Math.random; this.reset(); }
    reset() {
      this.day = 1; this.cash = 0; this.today = 0; this.stamps = 0; this.relics = new Set(); this.mods = {}; this.wheel = { ...CFG.wheel }; this.popMinus = 0;
      this.cards = 0; this.extra = 0; this.pardon = false; this.spare = CFG.fin.spare; this.chair = []; this.coon = 0; this.pops = 0; this.over = null; this.bestLevel = 0; this.log = zero(); this.expected = zero(); this.startDay();
    }
    has(id) { return this.relics.has(id); }
    mate(id) { return this.chair.some(c => perkOf(c.level)?.id === id); }
    get baseRent() { return CFG.rent[this.day - 1]; }
    get rent() { return Math.round(this.baseRent * (this.mate('cactus') ? 0.8 : 1)); }
    // 돈은 둘로 나뉜다. today: 오늘 번 돈(자릿세는 이것으로만), cash: 내 돈(상인에게만 쓴다. 자릿세에는 못 쓴다)
    // 자릿세를 채우고 넘친 돈은 바로 내 돈처럼 쓸 수 있다
    get money() { return this.cash + Math.max(0, this.today - this.rent); }
    get lastDay() { return CFG.rent.length; }
    get act() { return CFG.acts.filter(d => this.day >= d).length; }
    startDay() {
      this.left = CFG.balloons + this.extra; this.gauge = 0; this.show = 0; this.best = 0; this.carry = this.mate('rocket') ? 4 : 0; this.nextSafe = 0; this.heart = this.mate('heart');
      this.tip = this.mate('ice') ? Math.round(this.baseRent * 0.3) : 0; this.today = this.tip;
      this.gum = this.has('gum'); this.sold = []; this.b = null; this.stock(); this.next();
    }
    next() {
      if (this.left <= 0) { this.b = null; return null; }
      this.left--; const lv = this.carry;
      this.b = { level: lv, value: CFG.base * CFG.grow ** lv, n: 0, safe: this.nextSafe, locked: false };
      this.carry = 0; this.nextSafe = 0; return this.b;
    }
    odds(b = this.b) { const o = this.cells(b), t = KEYS.reduce((a, k) => a + o[k], 0); for (const k of KEYS) o[k] /= t; return o; }
    get popCut() { return this.popMinus + (this.mate('dino') ? 2 : 0); }
    table() {                                             // 벽에 적힌 내 칸. 유물·상인·동료로만 바뀌고 풍선 단계로는 바뀌지 않는다
      const w = this.wheel; return { pop: Math.max(0, CFG.popCard - this.popCut), leak: w.leak + (this.has('corndog') ? 2 : 0), hold: w.hold,
        grow: w.grow + (this.has('pump') ? 3 : 0) + (this.mate('octopus') ? 4 : 0), big: w.big + (this.has('candy') ? 1 : 0) + (this.mate('star') ? 2 : 0) };
    }
    cells(b = this.b) {                                   // 결과마다 칸이 몇 개인지
      const minus = this.popCut, o = this.table();       // 풍선이 커질수록 펑만 따로 위험해진다
      o.pop = b.level < D.from ? Math.max(0, popAt(b.level) - minus) : Math.max(0.5, popAt(b.level) - minus * D.minus);
      if (this.safe(b)) o.pop = 0;
      if (this.cards >= 4) { for (const k of KEYS) o[k] = 0; o.big = 1; }
      return o;
    }
    safe(b = this.b) { return b.safe > 0 || this.show > 0; }
    canPuff() { return !!this.b && !this.b.locked && this.b.level < CFG.maxLevel; }
    puff() {
      const b = this.b, o = this.odds(), ev = { res: 'big', from: b.level, cash: 0 };
      let x = this.rng(); for (const k of KEYS) { if (x < o[k]) { ev.res = k; break; } x -= o[k]; }
      for (const k of KEYS) this.expected[k] += o[k]; this.log[ev.res]++;
      if (this.cards >= 4) { this.cards = 0; ev.card = true; }
      if (ev.res === 'hold' && !b.trick && this.mate('magic')) { b.trick = true; ev.res = 'big'; ev.magic = true; }
      b.n++; if (b.safe > 0) b.safe--;
      if (this.show > 0) { if (--this.show === 0) ev.showEnd = true; }
      else if (ev.res !== 'pop') this.gauge += o.pop * 100 * (this.has('drum') && o.pop >= 0.2 ? 2 : 1);
      if (ev.res === 'pop') {
        if (this.heart) { this.heart = false; ev.saved = 'heart'; return ev; }
        if (this.gum) { this.gum = false; b.locked = true; ev.saved = 'gum'; return ev; }
        if (this.has('cpr') && this.rng() < 0.35) { const q = Math.floor(b.level / 2); b.value *= worthAt[q] / worthAt[b.level]; b.level = q; ev.saved = 'cpr'; return ev; }
        ev.lost = b.value; this.pops++; if (this.has('pin')) this.carry = 3; if (this.mate('ghost')) { const q = Math.min(8, Math.floor(b.level / 2)); if (q > this.carry) { this.carry = q; ev.ghost = q; } } if (this.has('laugh')) this.nextSafe = 5; this.b = null; return ev;
      }
      if (ev.res === 'leak') {
        if (this.has('corndog')) { ev.cash = b.value * 0.7; this.today += ev.cash; }
        if (b.level && this.mate('donut')) ev.donut = true;
        else if (b.level) { const q = b.level <= D.from ? b.level - 1 : Math.max(D.from, b.level - Math.ceil(jump(b.level) / 2)); b.value *= worthAt[q] / worthAt[b.level]; b.level = q; }
        if (this.has('voice')) this.gauge += 35;
      }
      if (ev.res === 'hold' && this.has('hat')) this.cards++;
      if (ev.res === 'grow' || ev.res === 'big') {
        const big = ev.res === 'big';
        if (b.level < D.from) { b.level += big ? 2 : 1; b.value *= big ? CFG.big : CFG.grow; }
        else { const q = Math.min(CFG.maxLevel, b.level + jump(b.level) * (big ? 2 : 1)); b.value *= worthAt[q] / worthAt[b.level]; b.level = q; }
      }
      this.bestLevel = Math.max(this.bestLevel, b.level);
      if (this.gauge >= CFG.showtime && !this.show) { this.gauge = 0; this.show = CFG.showPuffs; ev.showStart = true; }
      return ev;
    }
    worth(b = this.b) { return b.value * (this.has('ticket') ? 1.15 : 1); }
    sell() { const b = this.b, v = this.worth(b); this.today += v; this.best = Math.max(this.best, v); this.sold.push(b.level); this.b = null; return v; }
    settle() {
      const bonus = this.has('ribbon') ? this.best * 0.6 : 0; this.today += bonus;
      const need = this.rent, had = this.today, ok = had >= need, rest = ok ? had - need : 0;
      this.cash += rest; this.today = 0; if (!ok) this.stamps++;
      if (this.stamps >= CFG.stamps) this.over = 'lose'; else if (this.day >= this.lastDay) this.over = 'win';
      return { ok, need, had, bonus, rest };
    }
    stock() {                                             // 유물 기계는 매일, 상인은 3일마다
      const mix = a => a.map(v => [this.rng(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
      const pool = mix(RELICS.filter(r => !this.has(r.id) && this.day >= CFG.relicDay[r.r]));
      this.shelf = pool.slice(0, 3).map(relic => ({ relic, need: CFG.need[relic.r], sold: false }));
      this.merchant = this.day % CFG.merchantEvery === 0;
      this.goods = this.merchant ? mix(MODS.filter(m => (!m.ok || m.ok(this)) && (this.mods[m.id] || 0) < (m.max || 99))).slice(0, 3).map(mod => ({ mod, cost: Math.round(this.baseRent * mod.rate), sold: false })) : [];
    }
    get merchantIn() { const e = CFG.merchantEvery, n = Math.ceil(this.day / e) * e; return n > this.lastDay ? null : n - this.day; }
    whyNot(i) { const s = this.shelf[i]; return !s ? '빈칸' : s.sold ? '품절' : !this.b ? '넣을 풍선이 없음' : this.b.level < s.need ? `${s.need}단계 이상 풍선이 필요` : ''; }
    // 유물 칸이 다 찼으면 가장 오래된 유물이 빠지고 새 유물이 들어온다
    get oldRelic() { return this.relics.size >= CFG.relicSlots ? RELICS.find(r => r.id === [...this.relics][0]) : null; }
    insert(i) { if (this.whyNot(i)) return null; const s = this.shelf[i], out = this.oldRelic; if (out) { this.relics.delete(out.id); if (out.id === 'hat') this.cards = 0; if (out.id === 'gum') this.gum = false; } s.sold = true; this.relics.add(s.relic.id); this.b = null; if (s.relic.id === 'gum') this.gum = true; return s.relic; }
    // 사기 전에 미리 보기: 지금 상태를 베껴서 거기에만 적용
    after(f) { const c = Object.assign(Object.create(Game.prototype), this, { wheel: { ...this.wheel }, relics: new Set(this.relics) }); f(c); return c; }
    buy(i) { const s = this.goods[i]; if (!s || s.sold || this.money < s.cost) return null; this.cash -= s.cost; s.sold = true; s.mod.do(this); this.mods[s.mod.id] = (this.mods[s.mod.id] || 0) + 1; return s.mod; }
    // 자리가 다 찼을 때 내릴 풍선: 같은 모양이 있으면 그것, 없으면 가장 낮은 단계. 바꿀 이유가 없으면 -1
    swapAt() {
      if (!this.b) return -1; const l = this.b.level, low = a => a.reduce((m, i) => m < 0 || this.chair[i].level < this.chair[m].level ? i : m, -1), all = this.chair.map((_, i) => i);
      const same = perkOf(l) ? all.filter(i => perkOf(this.chair[i].level) === perkOf(l)) : []; if (same.length) { const i = low(same); return this.chair[i].level < l ? i : -1; }
      const i = low(all); return perkOf(l) && !perkOf(this.chair[i].level) || this.chair[i].level < l ? i : -1;
    }
    canTie() { return !!this.b && (this.chair.length < CFG.chairMax || this.swapAt() >= 0); }
    tie(tag) {
      if (!this.canTie()) return null; const c = { level: this.b.level, tag }, k = perkOf(c.level), at = this.chair.length < CFG.chairMax ? this.chair.length : this.swapAt(), fresh = k && !this.mate(k.id) ? k : null; let out = null;
      if (this.chair.length < CFG.chairMax) this.chair.push(c); else { const i = this.swapAt(); out = this.chair[i]; this.chair[i] = c; }
      if (fresh?.id === 'heart') this.heart = true; this.b = null; return { fresh, out, at };
    }
    // 이어하기용 저장. 하루를 시작할 때의 상태만 담는다
    save() { const o = { v: 24, relics: [...this.relics], cash: this.cash }; for (const k of Game.KEEP) o[k] = this[k]; return JSON.parse(JSON.stringify(o)); }
    load(o) { if (!o || o.v !== 24 || !(o.day >= 1 && o.day <= this.lastDay)) return false; this.reset(); for (const k of Game.KEEP) if (o[k] !== undefined) this[k] = o[k]; this.cash = o.cash; this.relics = new Set(o.relics.filter(i => RELICS.some(r => r.id === i))); this.startDay(); return true; }
    nextDay() { this.day++; this.pardon = CFG.acts.includes(this.day) && this.stamps > 0; if (this.pardon) this.stamps--; this.startDay(); }
  }
  Game.KEEP = ['day', 'stamps', 'mods', 'wheel', 'popMinus', 'cards', 'extra', 'spare', 'chair', 'coon', 'pops', 'bestLevel', 'log', 'expected'];
  // 피날레: 의자에 풍선을 묶고 탈출. 그림 없이 규칙만
  class Finale {
    constructor(g) {
      const F = CFG.fin; this.g = g; this.F = F; this.list = g.chair.map(c => ({ ...c, hp: toughOf(c.level) })); this.boost = this.ally('rocket') ? F.rocket : 0; this.chomp = this.ally('dino'); g.heart = g.mate('heart'); this.x = 0; this.alt = 0; this.top = 0; this.v = 0; this.t = 0; this.darts = []; this.dt = 2.5; this.over = null;
      this.mood = g.pops <= F.loyal ? 'loyal' : g.pops >= F.cruel ? 'cruel' : 'plain'; this.shield = this.mood === 'loyal' ? 2 : 0; this.betray = this.mood === 'cruel';
      this.crows = []; this.ct = 1.2; this.shooed = 0; this.grab = null; this.grabs = F.grabAt.slice(); this.mate = g.coon > 0;
      g.left = g.spare; g.b = null; g.show = 0; g.gauge = 0; g.carry = 0; g.nextSafe = 0; g.next();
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
  const api = { PERKS, formOf, perkOf, toughOf, popAt, jump, worthAt, CFG, RELICS, MODS, KEYS, Game, Finale };
  if (typeof module !== 'undefined') module.exports = api; else root.Balloon = api;
})(typeof window !== 'undefined' ? window : globalThis);
