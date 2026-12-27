// PROTOTYPE - NOT FOR PRODUCTION
// Question: 어떤 업종이든 회사 하나를 진짜처럼 굴리는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// The whole simulation, with no screen in it: economy, markets, rivals, making, people, research, money.
// State is one plain object S (so a save is JSON). One call of Sim.week(S) is one week; 13 weeks close a quarter.
// Books rule: every change of cash, stock or debt goes through the helpers under "Books", so that
// cash + receivables + stock + plant + intangibles + shares - payables - debt = paid in + retained, always.
'use strict';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = (a, f = x => x) => a.reduce((n, x) => n + f(x), 0);
const CH = [0, .01, .02, .04, .07, .12]; // ad levels, share of the business's size a quarter
const ADS = { tv: { name: 'TV·옥외', text: '큰돈을 쓸수록 유리' }, web: { name: '온라인', text: '적은 돈에 유리' }, pr: { name: '홍보·후원', text: '브랜드를 올림' } };
const DEPT = { rd: '연구', prod: '생산', sales: '영업' };
const yearOf = q => Math.floor(q / 4);
const Sim = {
  // ---- Chance -----------------------------------------------------------------------------------
  rng(S) { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), S.seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  norm(S) { return (this.rng(S) + this.rng(S) + this.rng(S) - 1.5) * 1.4; }, // about -2..2, mostly small
  pick(S, a) { return a[Math.floor(this.rng(S) * a.length)]; },
  person(S) { return this.pick(S, LAST) + this.pick(S, FIRST); },

  // ---- Books --------------------------------------------------------------------------------------
  ledger: () => ({ rev: 0, cogs: 0, wprod: 0, wrd: 0, wsales: 0, wadm: 0, exec: 0, dept: 0, mkt: 0, ship: 0, over: 0, rnd: 0, dep: 0, loss: 0, etc: 0, bonus: 0, int: 0, fin: 0, tax: 0, capex: 0, devcap: 0, secbuy: 0, loan: 0, bond: 0, eq: 0, div: 0, mtm: 0 }),
  COSTS: ['cogs', 'wprod', 'wrd', 'wsales', 'wadm', 'exec', 'dept', 'mkt', 'ship', 'over', 'rnd', 'dep', 'loss', 'etc'],
  spend(S, k, v) { S.led[k] += v; S.cash -= v; S.ret -= v; },
  earn(S, k, v) { S.led[k] += v; S.cash += v; S.ret += v; },
  event$(S, v) { v < 0 ? this.spend(S, 'etc', -v) : this.earn(S, 'bonus', v); },
  capex(S, v) { S.led.capex += v; S.cash -= v; S.ppe += v; },
  oper: l => l.rev + l.bonus - sum(Sim.COSTS, k => l[k]), pretax: l => Sim.oper(l) - l.int + l.fin, net: l => Sim.pretax(l) - l.tax,
  stockV: S => sum(S.divs, d => d.mat.v + sum(d.prods, p => p.sv)),
  secV(S) { return sum(S.divs, d => sum(d.rivals, r => r.own * r.val)); },
  assets(S) { return S.cash + S.ar + this.stockV(S) + S.ppe + S.intan + S.sec; },
  debt: S => S.loan + sum(S.bonds, b => b.amt), equity(S) { return this.assets(S) - S.ap - this.debt(S); },
  gap(S) { return this.equity(S) - S.paid - S.ret; }, // must stay at zero

  // ---- Size, effects, policy -----------------------------------------------------------------------
  pol: S => POLICIES[S.policy] || {}, k0: S => INDS[S.divs[0].ind].k,
  size(S) { const k = this.k0(S); return k * Math.max(1, S.revQ / k) ** .85 * S.eco.P; }, // what a pay cheque or a crisis scales with
  dsize(S, d) { return Math.max(d.k * S.eco.P, d.revQ); },
  mod(S, w, ind) { let v = 1; for (const m of S.mods) if (m.w === w && (!m.ind || m.ind === ind)) v *= m.v; return v; },
  addMods(S, list, name, ind) { for (const [w, v0, wks] of list) { let v = v0; if (S.perm.shock && (w === 'mat' || w === 'cap' || w.startsWith('commodity')) && ((w === 'cap' && v < 1) || (w !== 'cap' && v > 1))) v = 1 + (v - 1) * (1 + S.perm.shock); S.mods.push({ w, v, until: S.t + wks, name, ind }); } },
  cap: (S, c) => S.caps[c] / 100, ex: (S, r) => S.execs[r]?.skill || 0,

  // ---- A new company -------------------------------------------------------------------------------
  create({ ind = 'cafe', name = '나도', diff = 1, seed = 1 }) {
    const S = { v: 3, seed, name, diff, q: 0, wk: 0, t: 0, phase: 'plan', id: 1, cash: 0, ar: 0, ap: 0, ppe: 0, intan: 0, sec: 0, loan: 0, bonds: [], paid: 0, ret: 0, nol: 0, revQ: INDS[ind].k, led: this.ledger(), hist: [], open: {},
      eco: { ph: seed % 7 * .5, g: 2.2, gs: 0, rate: 3, inf: 2, infs: 0, fx: 1300, conf: 100, P: 1, com: Object.fromEntries(COMMODITY_KEYS.map(k => [k, 1])), h: [] },
      divs: [], execs: {}, pool: [], caps: { fin: 12, hr: 12, mkt: 12, tech: 12, info: 12, ops: 12 }, budget: { fin: 0, hr: 0, mkt: 0, tech: 0, info: 0, ops: 0 }, morale: 62, wageLv: 1, esg: 50, ot: 0,
      auto: { prod: true, buy: true, hire: true, mkt: true, price: false }, policy: '', perm: { over: 0, ad: 0, grow: 0, mat: 0, shock: 0, lim: 0, rate: 0, rd: 0, dem: 0, quit: 0, cap: 0, def: 0, tax: 0, newbiz: 0 }, proj: null, done: [],
      tree: { prod: 0, proc: 0, auto: 0, data: 0, green: 0 }, tpt: 0, tcur: 'prod', labLv: 0, share: { n: 1e6, me: 1, listed: false, price: 0, h: [], payout: 0, mood: 55, last: -9 }, val: 0, stage: 0,
      agenda: [], meet: null, pend: [], used: [], mods: [], news: [], feed: [], log: [], miss: [], ev: null, crisis: null, neg: 0, rescued: false, partner: [], rep: null, over: '' };
    this.addDiv(S, ind, true);
    const K = INDS[ind].k, cash = tune.start_cash * K * [tune.easy_cash, 1, tune.hard_cash][diff]; S.cash = cash; S.paid = cash + S.ppe; S.open = this.snap(S);
    S.partner = ['cfo', 'cmo', 'coo'].map((r, i) => ({ ...this.exec(S, r, 2.7), style: ['careful', 'bold', 'expert'][i] }));
    this.refresh(S); S.val = this.value(S); S.share.price = S.val / S.share.n; this.plan(S); return S;
  },
  exec(S, role, skill) { return { id: S.id++, role, name: this.person(S), skill: +clamp(skill ?? 1.6 + this.rng(S) * 2 + S.stage * .35, 1, 5).toFixed(1), style: this.pick(S, Object.keys(STYLES)), loy: 60 }; },
  refresh(S) { S.pool = Object.keys(EXECS).filter(r => !S.execs[r]).flatMap(r => S.stage > 1 || this.rng(S) < .7 ? [this.exec(S, r)] : []); },
  addDiv(S, ind, first) {
    const I = INDS[ind], k = I.k, w = tune.wage, T = first ? 30 : 30 * 1.012 ** S.q, br = first ? 34 : 38;
    const d = { ind, k, T, prods: [], lines: 2, building: [], pauto: 0, mat: { q: 0, v: 0, cov: 2, lock: null }, hc: { rd: Math.max(2, I.lr * k / w), prod: Math.max(2, I.lp * k / w), sales: Math.max(1, I.ls * k / w) }, sk: { rd: 45, prod: 45, sales: 45 }, split: .7,
      reg: { kr: { aw: .2, ch: 1, br, foc: 2 } }, mkt: { tv: 0, web: 2, pr: 1 }, rivals: [], trend: Math.floor(this.rng(S) * 4), trendLeft: 4, M: 50, revQ: first ? k : k * .3, last: null, led: this.dled(), cum: 1, share: {}, sat: 55, q0: S.q };
    d.want = { ...d.hc }; d.hc0 = { ...d.hc };
    const styles = ['price', 'tech', 'brand', 'copy'];
    d.rivals = I.rivals.map((name, i) => this.rival(S, d, name, styles[i], .32 + .1 * (3 - i) + this.rng(S) * .12, T * (1.08 + this.rng(S) * .3)));
    d.rivals.forEach((r, i) => { if (i < 3) r.reach.asia = .1 + this.rng(S) * .25; if (i < 2) { r.reach.na = .15 + this.rng(S) * .2; r.reach.cn = .1 + this.rng(S) * .25; r.reach.eu = .12 + this.rng(S) * .2; } });
    S.divs.push(d); const v = 2 * tune.line_cost * k * S.eco.P; S.ppe += v; if (!first) { S.ppe -= v; this.capex(S, v); }
    // size the market so that a plain mid-range product at a fair price sells about k in its first quarter
    const p = { tier: 1, pts: [2.5, 2.5, 2.5, 2.5], T0: T, pol: 1, price: I.p0 * S.eco.P, born: S.t, bug: 0 }; d.M = 1; const u = this.demand(S, d, [p], { neutral: true }).per[0]; d.M = clamp(k / Math.max(1e-9, u * 13 * I.p0), 12, 400); this.rivalWeek(S, d, true); return d;
  },
  rival(S, d, name, style, reach, T) { const b = [0, 1, 2, 3].map(() => .88 + this.rng(S) * .24); return { id: S.id++, name, style, T, bias: b, br: 40 + this.rng(S) * 15 + (style === 'brand' ? 9 : 0), reach: { kr: reach }, pr: { price: .88, tech: 1.08, brand: 1.12, copy: .96 }[style], born: S.t - Math.floor(this.rng(S) * 40), revW: 0, rev: 0, prev: 0, profit: 0, cash: 0, val: 1, own: 0, share: 0, out: false, act: '' }; },

  // ---- Markets ------------------------------------------------------------------------------------
  bizK: d => d.k / INDS[d.ind].p0, // units k stands for
  marketUnits(S, d, r) { const yrs = S.t / 52; return d.M * this.bizK(d) * REGIONS[r].size * (1 + tune.market_growth) ** yrs * (1 + (S.eco.g - 2) * .04) * INDS[d.ind].sea[S.q % 4] / 13 * (r === 'kr' ? 1 : .8 + .2 * S.eco.fx / 1300); },
  segShare: (S, s) => s[1] * (1 + s[5]) ** (S.t / 52),
  taste(d, s) { const p = s[2].map((x, i) => x * (i === d.trend ? tune.trend_boost : 1)), n = sum(p); return p.map(x => x / n); },
  attrs: p => p.pts.map(x => p.T0 * TIER.score[p.tier] * (.62 + .152 * x) * p.pol),
  ref: d => sum(d.rivals.filter(r => !r.out), r => r.T) / Math.max(1, d.rivals.filter(r => !r.out).length) || d.T,
  age: (S, p) => (S.t - p.born) / 13,
  want(S, d, s) { return s[4] * INDS[d.ind].p0 * S.eco.P; },
  util(S, d, p, s, taste, ref, br) { // how much one kind of customer wants our product
    const a = this.attrs(p), sc = sum(a, (x) => 0) + a.reduce((n, x, i) => n + x * taste[i], 0) / ref;
    return tune.score_pull * Math.log(Math.max(.05, sc)) + tune.brand_pull * (br - 40) - s[3] * tune.price_push * (p.price / this.want(S, d, s) - 1) - INDS[d.ind].life * Math.max(0, this.age(S, p)) - 5 * (p.bug || 0);
  },
  rutil(S, d, r, s, taste, ref) { const seg = s[4] > 1.35 ? 1.18 : s[4] < .75 ? .88 : 1, sc = r.bias.reduce((n, x, i) => n + x * taste[i], 0) * r.T * seg / ref; return tune.score_pull * Math.log(sc) + tune.brand_pull * (r.br - 40) - s[3] * tune.price_push * (r.pr - 1) - INDS[d.ind].life * (S.t - r.born) / 13; },
  reach: (S, g) => g.aw * (.35 + .13 * g.ch),
  // weekly demand for each product, and what each rival sells; one logit over us, rivals and buying nothing
  demand(S, d, prods = d.prods.filter(p => p.st === 'sale'), o = {}) {
    const I = INDS[d.ind], ref = this.ref(d), per = prods.map(() => 0), byR = {}, bySeg = I.segs.map(() => 0), segT = I.segs.map(() => 0), rv = d.rivals.map(() => 0), regT = {}, nest = Math.max(1, prods.length) ** -.4;
    const own = o.neutral ? 1 : this.mod(S, 'dem', d.ind) * (1 + S.perm.dem) * [tune.easy_demand, 1, tune.hard_demand][S.diff];
    for (const r in REGIONS) {
      const g = d.reg[r], N = o.neutral && r !== 'kr' ? 0 : o.neutral ? d.M * this.bizK(d) / 13 : this.marketUnits(S, d, r), rc = g ? this.reach(S, g) * (o.neutral ? 1 : own * Math.max(.05, 1 - (d.share[r] || 0)) ** tune.variety) : 0; byR[r] = 0; regT[r] = 0; if (!N) continue;
      I.segs.forEach((s, si) => {
        const ta = this.taste(d, s), n = N * this.segShare(S, s), ours = rc ? prods.map(p => rc * nest * Math.exp(this.util(S, d, p, s, ta, ref, g.br)) * (r === 'kr' || o.neutral ? 1 : this.mod(S, 'over'))) : [], th = d.rivals.map(v => v.out ? 0 : (v.reach[r] || 0) * Math.exp(this.rutil(S, d, v, s, ta, ref))), tot = .9 + sum(ours) + sum(th);
        ours.forEach((x, i) => { const u = n * x / tot; per[i] += u; byR[r] += u; bySeg[si] += u; }); th.forEach((x, i) => { rv[i] += n * x / tot * s[4] * d.rivals[i].pr; regT[r] += n * x / tot; }); regT[r] += n * sum(ours) / tot; segT[si] += n * (tot - .9) / tot;
      });
    }
    return { per, byR, bySeg, segT, rv, regT };
  },
  intent(S, d, p) { const I = INDS[d.ind], ref = this.ref(d), br = d.reg.kr.br; return I.segs.map(s => { const u = Math.exp(this.util(S, d, p, s, this.taste(d, s), ref, br)); return u / (1 + u); }); },
  coverage(S, d) { const need = d.hc0.sales * Math.max(.5, d.revQ / S.eco.P / d.k) ** .85; return clamp(d.hc.sales * (.75 + d.sk.sales / 200) * (1 + .03 * S.tree.data) / need, 0, 1.15); },

  // ---- Making ---------------------------------------------------------------------------------------
  lineUnits: d => Sim.bizK(d) * tune.line_slack / 26, // one line, a week
  crew(S, d) { return d.lines * d.hc0.prod / 2 * (1 - .09 * S.tree.auto) * (1 - .11 * d.pauto); },
  capacity(S, d) { return d.lines * this.lineUnits(d) * clamp(d.hc.prod / Math.max(.1, this.crew(S, d)), 0, 1) * (1 + .15 * this.cap(S, 'ops') + S.perm.cap + (d.sk.prod - 45) / 250) * (S.ot ? 1.2 : 1) * (.9 + S.morale / 600) * this.mod(S, 'cap', d.ind); },
  defect(S, d) { return clamp((tune.defect_base * (1 - .45 * this.cap(S, 'ops')) * (1 - .1 * S.tree.proc) * (1 + S.perm.def) * (this.pol(S).def || 1) * (S.ot ? 1.35 : 1) - (d.sk.prod - 45) / 2200 - .004 * d.pauto) * this.mod(S, 'def', d.ind), .003, .3); },
  matIndex(S, d) { let v = 0; const m = INDS[d.ind].mats; for (const k in m) v += m[k] * S.eco.com[k] * this.mod(S, 'commodity:' + k); return v; },
  matPrice(S, d) { return (d.mat.lock ? d.mat.lock.i : this.matIndex(S, d) * this.mod(S, 'mat', d.ind)) * S.eco.P; },
  matNeed(S, d, p) { return INDS[d.ind].mat * INDS[d.ind].p0 * TIER.mat[p.tier] * Math.max(.6, 1 - .03 * S.tree.proc - .06 * this.cap(S, 'ops') + S.perm.mat) * (this.pol(S).mat || 1) * Math.max(.8, 1 - tune.scale_saving * Math.log2(Math.max(1, d.revQ / S.eco.P / d.k)) * .6); }, // base value one unit takes
  unitMat(S, d, p) { return this.matNeed(S, d, p) * this.matPrice(S, d) / (1 - this.defect(S, d)); },
  unitWork(S, d, p) { const u = d.lines * this.lineUnits(d) * 13; return this.crew(S, d) * this.pay(S, d.ind) * TIER.load[p.tier] / u; },
  unitCost(S, d, p) { return this.unitMat(S, d, p) + this.unitWork(S, d, p); },
  fair(S, d, tier) { return INDS[d.ind].p0 * TIER.price[tier] * S.eco.P; },
  bestPrice(S, d, p) { // the price with the best weekly margin right now
    const c = this.unitMat(S, d, p) + this.unitWork(S, d, p) * .6, old = p.price, list = d.prods.includes(p) ? d.prods.filter(x => x.st === 'sale') : [p], i = Math.max(0, list.indexOf(p)); let best = old, bv = -Infinity; if (!list.length) return old; const l2 = list.includes(p) ? list : [p], j = l2.indexOf(p);
    for (let r = .55; r <= 2.2; r += .05) { p.price = this.fair(S, d, 1) * r; const u = this.demand(S, d, l2).per[j], v = (p.price * .97 - c) * u; if (v > bv) { bv = v; best = p.price; } } p.price = old; return best;
  },

  // ---- People ----------------------------------------------------------------------------------------
  pay(S) { return tune.wage * S.eco.P * S.wageLv * (this.pol(S).wage || 1); }, // one person a quarter
  heads: S => sum(S.divs, d => d.hc.rd + d.hc.prod + d.hc.sales), admin(S) { return Math.max(1, this.heads(S) * (.06 + .035 * Math.log10(Math.max(1, this.heads(S) / 15)))); },
  execPay(S, e) { return Math.round(tune.exec_pay * .35 * (1 + e.skill) * this.size(S) * (this.pol(S).pay || 1)); },
  deptCost(S, c, lv = S.budget[c]) { const e = S.execs[CAPS[c]]; return Math.round(tune.dept_cost * .6 * lv * this.size(S) * (this.pol(S).dept || 1) * (e?.style === 'bold' ? 1.2 : e?.style === 'careful' ? .8 : 1)); },
  capGain(S, c, lv = S.budget[c]) { const e = S.execs[CAPS[c]]; return (4.4 * lv + (e ? 1.8 * e.skill * (e.style === 'expert' ? 1.35 : 1) : 0)) * (this.pol(S).cap || 1) * (1 - S.caps[c] / 112) - 3; },

  // ---- Research ---------------------------------------------------------------------------------------
  rdPower(S, d) { return d.hc.rd * (.6 + d.sk.rd / 110) * (1 + .5 * this.cap(S, 'tech') + S.perm.rd) * (this.pol(S).rd || 1) * (.75 + S.morale / 240) * this.mod(S, 'rd', d.ind) * (1 + .12 * S.labLv); },
  devNeed(S, d, tier, effort) { return INDS[d.ind].dev * TIER.dev[tier] * [.6, 1, 1.5][effort] * d.hc0.rd * 9 / tune.dev_pace * (d.T / 30) ** .7; },
  labCost(S, lv = S.labLv) { return Math.round(this.size(S) * .02 * lv); },
  treeNeed: (S, b) => [3, 6, 11, 19, 30][S.tree[b]] / tune.tree_pace,
  treeRate(S) { return sum(S.divs, d => this.rdPower(S, d) * (1 - d.split) / d.hc0.rd) * .42 + .06; },
  slots: S => 2 + Math.min(4, S.stage + 1),

  // ---- One week ------------------------------------------------------------------------------------------
  week(S) {
    if (S.phase !== 'run' || S.meet || S.over) return;
    S.t++; S.wk++; this.economy(S); S.mods = S.mods.filter(m => m.until >= S.t);
    if (S.ev?.w === S.wk) this.worldEvent(S); if (S.crisis?.w === S.wk) { S.agenda = [S.crisis.id]; S.used.push(S.crisis.id); S.crisis = null; S.meet = { id: S.agenda[0], now: 1 }; }
    let rev = 0; for (const d of S.divs) rev += this.divWeek(S, d);
    this.corpWeek(S); this.milestones(S);
    if (S.wk >= 13) this.close(S);
  },
  economy(S) {
    const e = S.eco, n = () => this.norm(S); e.ph += 2 * Math.PI / 290; e.gs *= .955; e.infs *= .97; e.g = 2.2 + 1.7 * tune.cycle * Math.sin(e.ph) + e.gs + n() * .08; e.inf += (2.1 + .35 * (e.g - 2) + e.infs - e.inf) * .06 + n() * .03; e.rate = clamp(e.rate + (1.6 + .55 * e.inf + .3 * (e.g - 2) - e.rate) * .025, .5, 9); e.fx = clamp(e.fx + (1300 - e.fx) * .012 + n() * 9, 950, 1750); e.conf = clamp(100 + (e.g - 2) * 9, 60, 130); e.P *= 1 + e.inf / 5200;
    for (const k in e.com) e.com[k] = clamp(e.com[k] + (1 - e.com[k]) * .025 + n() * .022, .55, 1.9);
  },
  worldEvent(S) {
    const E = EVENTS.find(x => x.id === S.ev.id); S.ev = { ...S.ev, done: 1 }; if (E.m) this.addMods(S, E.m, E.t); if (E.fx) this.apply(S, E.fx, E.t);
    if (E.eco) { const e = S.eco; e.gs += E.eco.g || 0; e.infs += E.eco.inf || 0; e.rate = clamp(e.rate + (E.eco.rate || 0), .5, 9); e.fx += E.eco.fx || 0; }
    this.say(S, E.t, E.good ? 1 : -1, 1); S.news.push({ t: E.t, good: !!E.good, w: this.words(S, { ...(E.fx || {}), m: E.m }) });
  },
  divWeek(S, d) {
    const I = INDS[d.ind], L = d.led; this.people(S, d); this.develop(S, d); this.advert(S, d);
    const on = d.prods.filter(p => p.st === 'sale'); // after development: a launch can retire the product it replaces
    if (S.auto.price && S.wk % 3 === 1) for (const p of on) { const b = this.bestPrice(S, d, p), k = .1 + .05 * this.ex(S, 'cmo'), noise = 1 + this.norm(S) * .02 * (5 - this.ex(S, 'cmo')) * .5; p.price = p.price + (b * noise - p.price) * k; }
    const D = this.demand(S, d, on), cov = .35 + .65 * Math.min(1, this.coverage(S, d)), cap = this.capacity(S, d), P = S.eco.P, def = this.defect(S, d); let load = 0, rev = 0, units = 0; d.capU = cap;
    // plan the week: what each product should have ready
    const plan = on.map((p, i) => { const f = D.per[i] * cov; p.f = p.f === undefined ? f : p.f + (f - p.f) * .4; if (!I.stock) return f; const err = 1 + this.norm(S) * .03 * (5 - this.ex(S, 'coo') * .7 - this.cap(S, 'info') * 2), cover = I.spoil > .01 ? 1.2 : 2; return S.auto.prod ? Math.max(0, p.f * err + (cover * p.f - p.stock) / 3) : p.plan; });
    const need = sum(on, (p) => plan[on.indexOf(p)] * TIER.load[p.tier]), k = need > cap ? cap / need : 1; d.util = cap ? Math.min(1, need / cap) : 0;
    if (I.stock) this.buy(S, d, on, plan, k);
    on.forEach((p, i) => {
      const nd = this.matNeed(S, d, p); let made = plan[i] * k, sold;
      if (I.stock) {
        const q = made / (1 - def) * nd, have = Math.min(q, d.mat.q); if (have < q - 1e-6) { made *= q ? have / q : 0; d.short = 1; } const c = d.mat.q ? d.mat.v * have / d.mat.q : 0; d.mat.q -= have; d.mat.v -= c; p.sv += c; p.stock += made;
        sold = Math.min(p.stock, D.per[i] * cov); const cg = p.stock > 1e-9 ? p.sv * sold / p.stock : 0; p.stock -= sold; p.sv -= cg; S.led.cogs += cg; S.ret -= cg; L.cogs += cg;
        const rot = p.sv * I.spoil, hold = p.sv * tune.holding; p.sv -= rot; S.led.loss += rot; S.ret -= rot; this.spend(S, 'loss', hold); L.other += rot + hold;
      } else { sold = Math.min(made, D.per[i] * cov); const cg = sold * nd * this.matPrice(S, d) / (1 - def); S.led.cogs += cg; S.ret -= cg; S.ap += cg; L.cogs += cg; }
      const lost = Math.max(0, D.per[i] * cov - sold), oc = 1 - (D.byR.kr / Math.max(1e-9, sum(Object.values(D.byR)))), r = sold * p.price * (1 + oc * .6 * (S.eco.fx / 1300 - 1)); let sh = 0; for (const g in D.byR) if (d.reg[g]) sh += r * D.byR[g] / Math.max(1e-9, sum(Object.values(D.byR))) * (REGIONS[g].log + REGIONS[g].tar);
      S.led.rev += r; S.ret += r; if (I.ar) S.ar += r; else S.cash += r; this.spend(S, 'ship', sh); L.rev += r; L.ship += sh; L.units += sold; L.lost += lost; p.q.sold += sold; p.q.rev += r; p.q.lost += lost; p.q.made += made; p.q.cost += sold * this.unitMat(S, d, p); p.wk = sold; p.dem = D.per[i]; rev += r; units += sold;
      const sat = clamp(56 + 34 * (sum(this.attrs(p)) / 4 / this.ref(d) - 1) - 26 * (p.price / this.fair(S, d, p.tier) - 1) - 260 * Math.max(0, def - .03) - 12 * Math.min(1, lost / Math.max(1, sold)) + (this.pol(S).brand || 0) + (S.esg - 50) * .08 + (d.hc.sales ? 6 * (this.coverage(S, d) - .9) : -8), 5, 98); p.sat = p.sat === undefined ? sat : p.sat + (sat - p.sat) * .2; load += sold * p.sat;
    });
    if (units) d.sat += (load / units - d.sat) * .15; const share = {}; for (const r in d.reg) { const g = d.reg[r]; g.br = clamp(g.br + (d.sat + (d.adpr || 0) * 26 - g.br) * tune.brand_speed * (g.br > 55 ? Math.max(.1, (100 - g.br) / 45) : 1), 5, 99); share[r] = D.regT[r] ? D.byR[r] * cov / D.regT[r] : 0; d.share[r] = share[r]; } d.seg = D.bySeg.map((x, i) => D.segT[i] ? x / D.segT[i] : 0);
    L.regs ||= {}; for (const r in d.reg) L.regs[r] = (L.regs[r] || 0) + rev * D.byR[r] / Math.max(1e-9, sum(Object.values(D.byR)));
    d.rv = D.rv; this.rivalWeek(S, d); return rev;
  },
  buy(S, d, on, plan, k) { // keep some weeks of materials in hand
    const wk = sum(on, (p) => plan[on.indexOf(p)] * k * this.matNeed(S, d, p)) * 1.06, idx = this.matPrice(S, d) / S.eco.P; if (d.mat.lock && d.mat.lock.until < S.t) { d.mat.lock = null; this.say(S, `${INDS[d.ind].name} 원자재 가격 계약 만료`, 0); }
    let cov = d.mat.cov; if (S.auto.buy) { const cheap = 1 - idx; cov = clamp(3 + cheap * (10 + 4 * this.ex(S, 'coo')), 1.3, 8); d.mat.cov = Math.round(cov); } if (S.cash < 0) cov = 1; const want = Math.max(0, wk * (1 + cov) - d.mat.q), q = d.mat.q < wk ? Math.max(want, wk - d.mat.q) : want * .5; if (q > 0) { const v = q * this.matPrice(S, d); d.mat.q += q; d.mat.v += v; S.ap += v; }
  },
  people(S, d) {
    const L = S.led, w = this.pay(S) / 13 * (S.ot ? 1.08 : 1), n = Math.max(.2, d.revQ / S.eco.P / d.k);
    if (S.auto.hire) { const load = d.prods.filter(p => p.st === 'sale'), use = load.length ? clamp((d.util || .8) * 1.18, .45, 1) : .6; d.want.prod = this.crew(S, d) * use; const poor = S.cash < this.size(S) * .15; d.want.sales = d.hc0.sales * Math.max(.7, n) ** .85 * 1.02; d.want.rd = Math.max(d.hc0.rd * .8, d.hc0.rd * Math.max(.7, n) ** .72 * (poor ? .75 : 1.05)); }
    const speed = (.05 + .1 * this.cap(S, 'hr')) * clamp(S.wageLv, .7, 1.3), quit = tune.quit_base * clamp(2.4 - S.morale / 45, .35, 3) * (1.6 - .6 * S.wageLv) * (1 + S.perm.quit);
    for (const k in d.hc) {
      let h = d.hc[k]; h -= h * quit; const gap = d.want[k] - h; if (gap > 0) { const add = Math.min(gap, h * speed + .35); d.sk[k] = (d.sk[k] * h + 38 * add) / (h + add); h += add; this.spend(S, 'etc', add * this.pay(S) * tune.hire_cost); } else if (gap < -Math.max(.6, h * .03)) { const cut = Math.min(-gap, h * .12 + .5); h -= cut; this.spend(S, 'etc', cut * this.pay(S) * tune.fire_cost); S.morale = clamp(S.morale - 14 * cut / Math.max(4, this.heads(S)), 0, 100); }
      d.hc[k] = Math.max(.5, h); d.sk[k] = clamp(d.sk[k] + (.12 + .1 * this.cap(S, 'hr')) * (1 + S.perm.grow) * (1 - d.sk[k] / 105), 0, 100); const c = d.hc[k] * w; this.spend(S, 'w' + k, c); d.led.wage += c;
    }
  },
  develop(S, d) {
    const pw = this.rdPower(S, d), dev = d.prods.filter(p => p.st === 'dev'), a = pw * (dev.length ? d.split : 0), b = pw - a, x = b / (d.hc0.rd * (d.T / 30) ** 1.35); d.T *= 1 + tune.tech_pace * Math.min(2.2, Math.sqrt(x)) * (d.T < this.ref(d) ? 1.25 : (this.ref(d) / d.T) ** tune.lead_drag);
    for (const p of dev) { const sy = SYNERGY.some(([m, n]) => (m === d.ind && S.divs.some(z => z.ind === n)) || (n === d.ind && S.divs.some(z => z.ind === m))) ? 1.12 : 1; p.done += a / dev.length * sy; if (p.done >= p.need) this.launch(S, d, p); }
  },
  launch(S, d, p) {
    p.st = 'sale'; p.T0 = d.T; p.pol = [.9, 1, 1.09][p.effort] * (.96 + this.rng(S) * .1); p.bug = [.09, .03, 0][p.effort] * this.rng(S); p.born = S.t; p.f = undefined; const old = d.prods.find(x => x.id === p.succ); if (old) { this.retire(S, d, old); for (const r in d.reg) d.reg[r].aw = clamp(d.reg[r].aw + .03, 0, .98); }
    if (!p.price) p.price = this.fair(S, d, p.tier); if (S.auto.price || p.autoP) p.price = this.bestPrice(S, d, p); p.plan ??= 0; if (INDS[d.ind].stock) p.plan = Math.round(this.demand(S, d).per[d.prods.filter(x => x.st === 'sale').indexOf(p)] || 0);
    const sc = Math.round(sum(this.attrs(p)) / 4 / this.ref(d) * 100); p.score = sc; this.say(S, `신제품 '${p.name}' 출시! 업계 평균 대비 ${sc}점`, sc >= 100 ? 1 : 0, 1); S.log.push({ q: S.q, title: `${INDS[d.ind].name} 신제품`, t: `${p.name} (${sc}점)` }); S.pop = { t: p.name, n: sc };
  },
  retire(S, d, p) { const v = p.sv; if (v > 0) { const back = v * .45; S.led.loss += v - back; S.ret -= v - back; S.cash += back; d.led.other += v - back; } d.prods = d.prods.filter(x => x !== p); },
  advert(S, d) {
    if (S.auto.mkt) { const rich = S.cash / this.size(S), g = rich > 1.2 ? 1 : rich > .4 ? 0 : -1, big = d.revQ / S.eco.P / d.k > 3; d.mkt = { tv: clamp((big ? 3 : 1) + g, 0, 4), web: clamp(3 + g, 1, 4), pr: clamp(1 + g, 0, 3) }; if (!d.prods.some(p => p.st === 'sale')) d.mkt = { tv: 0, web: 1, pr: 0 }; }
    const B = this.dsize(S, d), $ = c => CH[d.mkt[c]] * B, k = d.k * S.eco.P, m = (1 + .6 * this.cap(S, 'mkt') + .12 * S.tree.data + S.perm.ad) * (this.pol(S).ad || 1) * this.mod(S, 'ad'), tv = $('tv') * 1.35 * $('tv') / ($('tv') + .06 * k || 1), web = 1.4 * k * (1 - Math.exp(-$('web') / k)), eff = (tv + web * 1.25 + $('pr') * .5) * m, tot = $('tv') + $('web') + $('pr');
    this.spend(S, 'mkt', tot / 13); d.led.mkt += tot / 13; d.adpr = $('pr') * m / B; const rs = Object.entries(d.reg), W = sum(rs, ([r, g]) => g.foc * REGIONS[r].size) || 1;
    for (const [r, g] of rs) { const sp = eff * g.foc * REGIONS[r].size / W, mv = d.M * k * REGIONS[r].size * (1 + tune.market_growth) ** (S.t / 52), tgt = clamp(.05 + .93 * (1 - Math.exp(-((sp / (tune.awareness_cost * mv)) ** .6))) + (g.br - 40) / 400, .02, .98); g.aw += (tgt - g.aw) * tune.awareness_speed * (tgt > g.aw ? 1 : .35); }
  },
  corpWeek(S) {
    const w = this.pay(S) / 13, wages = this.heads(S) * w; this.spend(S, 'wadm', this.admin(S) * w); for (const e of Object.values(S.execs)) this.spend(S, 'exec', this.execPay(S, e) / 13); for (const c in S.budget) this.spend(S, 'dept', this.deptCost(S, c) / 13);
    this.spend(S, 'over', (wages * tune.overhead + sum(S.divs, d => tune.overhead_fix * d.k * S.eco.P * Math.max(1, d.lines / 2) ** .8) / 13) * (1 + S.perm.over) * (this.pol(S).over || 1) * (1 - .03 * S.tree.green)); this.spend(S, 'rnd', this.labCost(S) / 13);
    const at = sum(S.divs, d => INDS[d.ind].ar * d.revQ) / Math.max(1, sum(S.divs, d => d.revQ)), got = at ? S.ar / Math.max(1, at) : S.ar; S.ar -= got; S.cash += got; const pd = S.ap / 4; S.ap -= pd; S.cash -= pd;
    const dp = S.ppe * tune.depreciation / 13, am = S.intan * .06 / 13; S.ppe -= dp; S.intan -= am; S.led.dep += dp + am; S.ret -= dp + am;
    this.spend(S, 'int', (S.loan * this.rate(S) + sum(S.bonds, b => b.amt * b.rate)) / 52); if (S.cash < 0) this.spend(S, 'int', -S.cash * .12 / 52);
    // plants under construction
    for (const d of S.divs) for (const b of [...d.building]) if (--b.left <= 0) { d.building.splice(d.building.indexOf(b), 1); if (b.auto) { d.pauto++; this.say(S, `${INDS[d.ind].name} 설비 자동화 ${d.pauto}단계 완료`, 1); } else { d.lines += b.n; this.say(S, `${INDS[d.ind].name} ${INDS[d.ind].line} ${b.n}개 가동 시작`, 1); } }
    // technology tree
    if (S.tcur) { S.tpt += this.treeRate(S) / 13; const n = this.treeNeed(S, S.tcur); if (S.tpt >= n) { S.tpt -= n; const b = S.tcur; S.tree[b]++; if (b === 'prod') for (const d of S.divs) d.T *= 1.07; if (b === 'green') S.esg = clamp(S.esg + 9, 0, 100); this.say(S, `기술 개발 완료: ${this.techName(S, b, S.tree[b] - 1)}`, 1, 1); S.log.push({ q: S.q, title: `${TREE[b].name} ${S.tree[b]}단계`, t: this.techName(S, b, S.tree[b] - 1) }); if (S.tree[b] >= 5) S.tcur = Object.keys(TREE).find(x => S.tree[x] < 5) || ''; } }
    // mood
    const tgt = 44 + 34 * this.cap(S, 'hr') + (Object.values(S.execs).some(e => e.style === 'coach') ? 7 : 0) + 55 * (S.wageLv - 1) - (S.ot ? 16 : 0) + (S.cash < 0 ? -12 : 0); S.morale += (tgt - S.morale) * .025; S.esg += (50 + 6 * S.tree.green - S.esg) * .006;
    // our own value, and the shares we hold
    this.markShares(S); const v = this.value(S); if (S.share.listed) { const f = v / S.share.n * (1 + (S.share.mood - 55) / 260); S.share.price = Math.max(.01, S.share.price * (1 + (f / S.share.price - 1) * .16 + this.norm(S) * .022)); S.val = S.share.price * S.share.n; } else { S.val += (v - S.val) * .3; S.share.price = S.val / S.share.n; }
    S.share.h.push(+S.share.price.toFixed(4)); if (S.share.h.length > 160) S.share.h.shift();
  },
  techName: (S, b, i) => TREE[b].lv ? TREE[b].lv[i] : INDS[S.divs[0].ind].tech[i],
  markShares(S) { const v = this.secV(S), g = v - S.sec; S.sec = v; S.led.fin += g; S.led.mtm += g; S.ret += g; },
  value(S) { // what the whole company would sell for
    const h = S.hist.slice(-4), ann = sum(h, x => x.b.net), eq = this.equity(S), gr = h.length > 1 ? clamp(h[h.length - 1].b.rev / Math.max(1, h[0].b.rev) - 1, -.5, 1.5) : .3, pe = clamp(11 + 9 * gr + (S.eco.g - 2) * 1.2 - (S.eco.rate - 3) * .9 + (S.esg - 50) * .04, 5, 28); return Math.max(eq * .5, eq * .45 + Math.max(0, ann) * pe * .7, this.k0(S) * .05);
  },

  // ---- Rivals ---------------------------------------------------------------------------------------------
  rivalWeek(S, d, init) {
    if (init) { const D = this.demand(S, d, []); d.rivals.forEach((r, i) => { r.revW = D.rv[i] * INDS[d.ind].p0 * S.eco.P; r.rev = r.prev = r.revW * 13; r.cost = .19 * r.rev; r.cash = r.rev * .9; r.profit = r.rev * .07; r.val = this.rivalVal(S, r); }); d.acc = d.rivals.map(() => 0); return; }
    d.rivals.forEach((r, i) => { if (r.out) return; const v = d.rv[i] * INDS[d.ind].p0 * S.eco.P; r.revW = v; d.acc[i] = (d.acc[i] || 0) + v; r.T *= 1 + tune.rival_pace * { price: .0012, tech: .0021, brand: .0014, copy: .0015 }[r.style] * (r.T < d.T ? 1.25 + 2 * (d.T / r.T - 1) : 1); r.val += (this.rivalVal(S, r) - r.val) * .12 + r.val * this.norm(S) * .012; });
  },
  rivalVal: (S, r) => Math.max(r.rev * .35, r.rev * .5 + Math.max(0, r.profit) * 4 * clamp(9 + (S.eco.g - 2), 5, 14)),
  rivalQuarter(S, d) {
    const I = INDS[d.ind], k = d.k * S.eco.P;
    d.rivals.forEach((r, i) => {
      if (r.out) { if (S.q - r.out > 3) { const n = this.rival(S, d, this.pick(S, ['새벽', '무지개', '퍼스트', '네모', '해치', '솔방울']) + this.pick(S, ['랩스', '컴퍼니', '웍스']), this.pick(S, ['price', 'tech', 'copy']), .18, this.ref(d) * 1.1); n.rev = n.prev = k; n.cost = .2 * k; n.cash = k * 3; n.val = k * 2; d.rivals[i] = n; this.say(S, `${I.name} 시장에 신생 기업 ${n.name} 등장`, 0); } return; }
      r.prev = r.rev; r.rev = d.acc[i] || 0; d.acc[i] = 0; const mar = 1 - .735 / r.pr; r.cost += (.19 * r.rev - r.cost) * .4; r.profit = r.rev * mar - r.cost; r.cash += r.profit; if (r.own) this.earn(S, 'fin', Math.max(0, r.profit) * r.own * .35);
      const down = r.rev < r.prev * .93, a = this.rng(S); r.act = '';
      if (S.t - r.born > (r.style === 'copy' ? 26 : 38) && a < .6) { r.born = S.t; r.T *= r.style === 'tech' ? 1.03 : 1.015; r.act = '신제품 출시'; this.say(S, `${r.name}, ${this.pick(S, ['신제품 공개', '주력 제품 세대교체', '새 라인업 발표'])}`, -1); }
      else if (down && a < .7) { r.pr = clamp(r.pr * (r.style === 'price' ? .93 : .96), .72, 1.3); r.act = '가격 인하'; this.say(S, `${r.name}, 가격 인하로 반격`, -1); }
      else if (r.cash > r.rev * 1.2 && a < .5) { const o = Object.keys(REGIONS).filter(x => (r.reach[x] || 0) < .6); if (o.length) { const g = this.pick(S, o), nw = !r.reach[g]; r.reach[g] = Math.min(.75, (r.reach[g] || 0) + .09); r.cash -= r.rev * .4; r.act = nw ? `${REGIONS[g].name} 진출` : `${REGIONS[g].name} 투자 확대`; if (nw) this.say(S, `${r.name}, ${REGIONS[g].name} 시장 진출`, -1); } }
      else if (r.profit < 0) { r.pr = clamp(r.pr * 1.03, .72, 1.3); r.act = '가격 인상'; } else r.br = clamp(r.br + (r.style === 'brand' ? 1.2 : .3) - (r.br > 70 ? 1 : 0), 20, 85);
      if (r.cash < -r.rev * .8) { r.out = S.q || 1; this.say(S, `${r.name} 파산. 고객이 시장에 풀렸습니다`, 1, 1); S.news.push({ t: `${I.name} 경쟁사 ${r.name}이 파산했습니다`, good: true, w: [] }); if (r.own) { const v = r.own * r.val; S.sec -= v; S.led.fin -= v; S.led.mtm -= v; S.ret -= v; r.own = 0; } }
    });
    if (--d.trendLeft <= 0) { d.trend = (d.trend + 1 + Math.floor(this.rng(S) * 3)) % 4; d.trendLeft = 4 + Math.floor(this.rng(S) * 4); this.say(S, `${I.name} 시장의 관심이 '${I.attrs[d.trend]}'으로 옮겨갑니다`, 0, 1); }
  },

  // ---- Credit and shares --------------------------------------------------------------------------------------
  rating(S) { const eq = this.equity(S), h = S.hist.slice(-4), op = h.length ? sum(h, x => x.b.op) * 4 / h.length : 0, dt = this.debt(S), lev = eq > 0 ? dt / eq : 9, c = dt ? op / Math.max(1, dt * .07) : 9; return clamp(Math.round(2.4 + (eq > this.k0(S) * 8 ? 1 : 0) + (eq > this.k0(S) * 60 ? 1 : 0) + (c > 5 ? 1 : c < 1 ? -1.5 : 0) + (lev < .4 ? .8 : lev > 1.4 ? -1.4 : 0) + this.cap(S, 'fin') * 1.3 - (S.cash < 0 ? 2 : 0)), 0, 6); },
  rate(S) { return Math.max(.01, S.eco.rate / 100 + tune.spread + [.085, .055, .036, .022, .013, .007, .003][this.rating(S)] + S.perm.rate - .008 * this.cap(S, 'fin')); },
  limit(S) { const h = S.hist.slice(-4), op = h.length ? Math.max(0, sum(h, x => x.b.op) * 4 / h.length) : 0; return Math.round((this.k0(S) * .8 + Math.max(0, this.equity(S)) * (.35 + .09 * this.rating(S)) + op * 1.2) * (1 + S.perm.lim)); },
  borrow(S, v) { if (v <= 0 || this.debt(S) + v > this.limit(S)) return false; S.loan += v; S.cash += v; S.led.loan += v; return true; },
  repay(S, v) { v = Math.min(v, S.loan, Math.max(0, S.cash)); S.loan -= v; S.cash -= v; S.led.loan -= v; return v > 0; },
  bond(S, v) { if (S.stage < 1 || this.debt(S) + v > this.limit(S) * 1.5) return false; S.bonds.push({ amt: v, rate: this.rate(S) + .006, due: S.q + 8 }); S.cash += v; S.led.bond += v; return true; },
  issue(S, part, k = 1) { // new shares for cash; part = share of the company the newcomers get
    const v = S.val * k * part / (1 - part), n = S.share.n * part / (1 - part); S.share.me *= S.share.n / (S.share.n + n); S.share.n += n; S.cash += v; S.paid += v; S.led.eq += v; return v; },
  canVC: S => !S.share.listed && S.q - S.share.last >= 4 && S.q > 0,
  vc(S, part) { if (!this.canVC(S)) return 0; const v = this.issue(S, part, .92); S.share.last = S.q; S.log.push({ q: S.q, title: '투자 유치', t: `지분 ${Math.round(part * 100)}%` }); return v; },
  ipoNeed(S) { const h = S.hist.slice(-4); return S.share.listed ? '이미 상장' : S.stage < 1 ? '중소기업부터 가능' : h.length < 4 || sum(h, x => x.b.net) <= 0 ? '최근 1년 흑자 필요' : ''; },
  ipo(S) { if (this.ipoNeed(S)) return 0; const v = this.issue(S, .22, 1.08); S.share.listed = true; S.share.mood = 60; S.share.price = S.val / (S.share.n / 1.282) * 1.02; S.share.last = S.q; for (const r in S.divs[0].reg) S.divs[0].reg[r].br = clamp(S.divs[0].reg[r].br + 4, 0, 99); S.morale = clamp(S.morale + 8, 0, 100); S.log.push({ q: S.q, title: '기업공개', t: '주식시장 상장' }); this.say(S, `${S.name}, 주식시장에 상장`, 1, 1); return v; },
  offer(S) { if (!S.share.listed || S.q - S.share.last < 4) return 0; const v = this.issue(S, .1, .92); S.share.last = S.q; S.share.mood -= 9; S.share.price *= .95; return v; },
  buyback(S) { const c = S.val * .04; if (!S.share.listed || S.cash < c) return 0; const n = S.share.n * .04; S.cash -= c; S.paid -= c; S.led.eq -= c; S.share.me = Math.min(1, S.share.me * S.share.n / (S.share.n - n)); S.share.n -= n; S.share.mood = clamp(S.share.mood + 7, 0, 100); S.share.price *= 1.03; return c; },
  buyShares(S, d, r, part) { part = Math.min(part, 1 - r.own); const c = r.val * part * 1.08; if (S.stage < 1 || r.out || S.cash < c || part <= 0) return 0; const v = r.val * part; S.cash -= c; S.led.secbuy += v; S.led.etc += c - v; S.ret -= c - v; r.own += part; S.sec += v; return c; },
  sellShares(S, d, r) { const v = r.val * r.own; if (!v) return 0; S.sec -= v; S.led.secbuy -= v; S.cash += v; r.own = 0; return v; },
  mergeCost: r => r.val * (1 - r.own) * 1.25,
  merge(S, d, r) {
    const c = this.mergeCost(r); if (r.own < .3 || r.out || S.cash < c) return false; const held = r.own * r.val, plant = Math.max(1, Math.round(r.rev / S.eco.P / d.k / tune.line_slack * 2 * .55)); S.cash -= c; S.sec -= held; S.led.capex += c; S.led.secbuy += 0; const pv = Math.min((c + held) * .55, plant * tune.line_cost * d.k * S.eco.P * .7); S.ppe += pv; S.intan += c + held - pv;
    d.lines += plant; d.hc.prod += plant * d.hc0.prod / 2 * .8; d.hc.sales *= 1.15; d.hc.rd *= 1.12; d.T = Math.max(d.T * 1.03, d.T * .6 + r.T * .45); for (const g in r.reach) { d.reg[g] ||= { aw: 0, ch: 1, br: 40, foc: 1 }; d.reg[g].aw = clamp(d.reg[g].aw + r.reach[g] * .55, 0, .95); d.reg[g].ch = Math.min(5, d.reg[g].ch + 1); d.reg[g].br = (d.reg[g].br * 2 + r.br) / 3; } S.morale = clamp(S.morale - 9, 0, 100); r.own = 0; r.out = S.q || 1; r.bought = 1; S.log.push({ q: S.q, title: '인수합병', t: r.name }); this.say(S, `${S.name}, ${r.name} 인수 완료`, 1, 1); return true;
  },

  // ---- What the CEO does ------------------------------------------------------------------------------------------
  devFee(S, d, tier, effort) { return Math.round(d.k * S.eco.P * .05 * INDS[d.ind].dev * TIER.dev[tier] * [.8, 1, 1.4][effort] * (d.T / 30) ** .5); },
  startDev(S, d, o, now) { // o: name, tier, pts, effort, succ
    if (sum(o.pts) > 10 || (d.prods.filter(p => p.id !== o.succ).length >= this.slots(S) && !now)) return null; const fee = now ? 0 : this.devFee(S, d, o.tier, o.effort); if (S.cash < fee) return null; S.cash -= fee; S.intan += fee; S.led.devcap += fee;
    const p = { id: S.id++, name: o.name, tier: o.tier, pts: [...o.pts], effort: o.effort, succ: o.succ || 0, st: 'dev', need: this.devNeed(S, d, o.tier, o.effort), done: 0, price: o.price || 0, stock: 0, sv: 0, plan: 0, q: this.pq(), T0: d.T, pol: 1, born: S.t }; d.prods.push(p); if (now) this.launch(S, d, p); return p;
  },
  pq: () => ({ sold: 0, rev: 0, lost: 0, made: 0, cost: 0 }), dled: () => ({ rev: 0, cogs: 0, wage: 0, mkt: 0, ship: 0, other: 0, units: 0, lost: 0 }),
  lineCost(S, d, n) { return Math.round(n * tune.line_cost * d.k * S.eco.P * (n >= 20 ? .84 : n >= 5 ? .92 : 1)); },
  build(S, d, n) { const c = this.lineCost(S, d, n); if (S.cash < c) return false; this.capex(S, c); d.building.push({ n, left: n >= 20 ? 13 : n >= 5 ? 9 : 5 }); return true; },
  sellLines(S, d, n) { if (d.lines - n < 1) return false; const v = Math.min(S.ppe, n * tune.line_cost * d.k * S.eco.P * .6), got = v * .5; S.ppe -= v; S.cash += got; S.led.capex -= got; S.led.loss += v - got; S.ret -= v - got; d.lines -= n; return true; },
  autoCost: (S, d) => Math.round(tune.auto_cost * d.k * S.eco.P * d.lines * (d.pauto + 1) * .8), automate(S, d) { const c = this.autoCost(S, d); if (d.pauto >= 5 || d.building.some(b => b.auto) || S.cash < c) return false; this.capex(S, c); d.building.push({ auto: 1, n: 0, left: 10 }); return true; },
  lock(S, d) { const i = this.matIndex(S, d) * this.mod(S, 'mat', d.ind) * 1.03; d.mat.lock = { i, until: S.t + 52 }; },
  regCost: (S, d, r) => Math.round(REGIONS[r].fee * d.k * S.eco.P * .45), enter(S, d, r) { const c = this.regCost(S, d, r); if (d.reg[r] || S.stage < REGIONS[r].st || S.cash < c) return false; this.capex(S, c); const mx = Math.max(...Object.values(d.reg).map(g => g.br)); d.reg[r] = { aw: .06, ch: 1, br: 28 + mx * .15, foc: 2 }; S.log.push({ q: S.q, title: '해외 진출', t: REGIONS[r].name }); this.say(S, `${S.name}, ${REGIONS[r].name} 시장 진출`, 1, 1); return true; },
  chCost: (S, d, r) => Math.round(.14 * d.k * S.eco.P * REGIONS[r].size ** .8 * 2.8 ** d.reg[r].ch), channel(S, d, r) { const c = this.chCost(S, d, r); if (d.reg[r].ch >= 5 || S.cash < c) return false; this.capex(S, c); d.reg[r].ch++; return true; },
  bizCost(S, i) { return Math.round(INDS[i].k * S.eco.P * 1.1 * (1 + S.perm.newbiz)); }, bizNeed: S => S.stage < 2 ? '중견기업부터 가능' : S.divs.length >= (S.stage >= 3 ? 3 : 2) ? S.divs.length >= 3 ? '사업부는 3개까지' : '대기업부터 3개 가능' : '',
  newBiz(S, i) { const c = this.bizCost(S, i); if (this.bizNeed(S) || S.divs.some(d => d.ind === i) || S.cash < c) return null; const before = S.cash, d = this.addDiv(S, i, false), extra = c - (before - S.cash); if (extra > 0) { S.cash -= extra; S.intan += extra; S.led.devcap += extra; } S.log.push({ q: S.q, title: '신사업', t: INDS[i].name }); this.say(S, `${S.name}, ${INDS[i].name} 사업 진출`, 1, 1); return d; },
  canStart(S, id) { const P = PROJECTS[id]; return S.proj ? '다른 프로젝트가 진행 중' : P.stage && S.stage < P.stage ? `${STAGES[P.stage].name}부터 가능` : P.need && !S.done.includes(P.need) ? `${PROJECTS[P.need].name} 먼저` : !S.execs[P.by] ? `${EXECS[P.by].en} 필요` : ''; },
  projCost: (S, id) => Math.round(Sim.size(S) * PROJECTS[id].cost), project(S, id) { const c = this.projCost(S, id); if (this.canStart(S, id) || S.cash < c) return false; S.cash -= c; S.intan += c; S.led.devcap += c; S.proj = { id, left: PROJECTS[id].q }; S.log.push({ q: S.q, title: '프로젝트 시작', t: PROJECTS[id].name }); return true; },
  hireExec(S, id) { const e = S.pool.find(x => x.id === id); if (!e || Object.keys(S.execs).length >= SEATS[S.stage]) return false; S.execs[e.role] = e; S.pool = S.pool.filter(x => x !== e && x.role !== e.role); return true; },
  fireExec(S, r) { const c = this.execPay(S, S.execs[r]) * 2; this.spend(S, 'etc', c); delete S.execs[r]; for (const e of Object.values(S.execs)) e.loy = clamp(e.loy - 5, 0, 100); },

  // ---- The boardroom ---------------------------------------------------------------------------------------------------
  apply(S, fx = {}, name = '') {
    if (fx.cash) this.event$(S, fx.cash * this.size(S)); if (fx.br) for (const d of S.divs) for (const r in d.reg) d.reg[r].br = clamp(d.reg[r].br + fx.br, 5, 99); if (fx.morale) S.morale = clamp(S.morale + fx.morale, 0, 100); if (fx.esg) S.esg = clamp(S.esg + fx.esg, 0, 100); if (fx.hold) S.share.mood = clamp(S.share.mood + fx.hold, 0, 100);
    for (const c in fx.cap || {}) S.caps[c] = clamp(S.caps[c] + fx.cap[c], 0, 100); if (fx.tech) for (const d of S.divs) d.T *= 1 + fx.tech; if (fx.wage) S.wageLv = +(S.wageLv * (1 + fx.wage)).toFixed(3); if (fx.loy) for (const e of Object.values(S.execs)) e.loy = clamp(e.loy + fx.loy, 0, 100); if (fx.m) this.addMods(S, fx.m, name);
  },
  words(S, fx = {}) {
    const o = [], sg = v => (v > 0 ? '+' : '') + Math.round(v * 10) / 10, pc = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%'; if (fx.cash) o.push([`현금 ${won(fx.cash * this.size(S), 1)}`, fx.cash > 0]); if (fx.br) o.push([`브랜드 ${sg(fx.br)}`, fx.br > 0]); if (fx.morale) o.push([`사기 ${sg(fx.morale)}`, fx.morale > 0]); if (fx.esg) o.push([`ESG ${sg(fx.esg)}`, fx.esg > 0]); if (fx.hold && S.share.listed) o.push([`주주 신뢰 ${sg(fx.hold)}`, fx.hold > 0]); if (fx.tech) o.push([`기술력 ${pc(fx.tech)}`, fx.tech > 0]); if (fx.wage) o.push([`급여 ${pc(fx.wage)}`, false]); if (fx.loy) o.push([`임원 신뢰 ${sg(fx.loy)}`, fx.loy > 0]);
    for (const c in fx.cap || {}) o.push([`${EXECS[CAPS[c]].name} 역량 ${sg(fx.cap[c])}`, fx.cap[c] > 0]); const N = { dem: '판매', mat: '재료비', cap: '생산량', def: '불량', rd: '연구 속도', over: '해외 판매', ad: '광고 효과' }; for (const [w, v, n] of fx.m || []) { const c = w.startsWith('commodity:'); o.push([`${c ? COMMO[w.slice(10)] + ' 가격' : N[w]} ${pc(v - 1)} (${n}주)`, c || w === 'mat' || w === 'def' ? v < 1 : v > 1]); } return o;
  },
  ok(S, a) { return S.q >= (a.minq || 0) && !S.used.slice(-14).includes(a.id) && (!a.ind || S.divs.some(d => d.ind === a.ind)) && (!a.listed || S.share.listed) && (!a.big || S.divs.some(d => (d.share.kr || 0) > .38)); },
  plan(S) { // the policy each spring, then one or two agendas; a crisis and a world event may wait inside the quarter
    S.agenda = []; if (S.q % 4 === 0) S.agenda.push('policy'); if (S.neg && !S.rescued && S.diff < 2) { S.agenda = ['rescue']; S.rescued = true; }
    if (S.q > 0) { const open = AGENDAS.filter(a => !a.now && this.ok(S, a)), n = S.stage >= 1 ? 2 : 1; for (let i = 0; i < n && open.length; i++) { const w = open.map(a => (a.ind ? 2.2 : 1) * (S.execs[a.by] ? 1.5 : 1) * (a.listed || a.big ? 2 : 1)); let r = this.rng(S) * sum(w), j = 0; while ((r -= w[j]) > 0 && j < open.length - 1) j++; const a = open.splice(j, 1)[0]; S.agenda.push(a.id); S.used.push(a.id); } }
    S.crisis = null; if (S.q > 0 && this.rng(S) < .34) { const c = AGENDAS.filter(a => a.now && this.ok(S, a) && (a.id !== 'strike' || S.morale < 52)); if (c.length) S.crisis = { id: this.pick(S, c).id, w: 3 + Math.floor(this.rng(S) * 8) }; }
    S.ev = null; if (S.q > 0 && this.rng(S) < tune.event_chance) { const used = S.evs || (S.evs = []), mats = new Set(S.divs.flatMap(d => Object.keys(INDS[d.ind].mats))), L = EVENTS.filter(e => S.q >= (e.minq || 0) && !used.slice(-6).includes(e.id) && !(e.once && used.includes(e.id)) && !(e.info && this.rng(S) < this.cap(S, 'info')) && !(e.ops && this.rng(S) < this.cap(S, 'ops')) && (!COMMO[e.id] || mats.has(e.id)) && (!(e.m || []).some(m => m[0] === 'over') || S.divs.some(d => Object.keys(d.reg).length > 1))); if (L.length) { const e = this.pick(S, L); used.push(e.id); S.ev = { id: e.id, w: 2 + Math.floor(this.rng(S) * 9) }; } }
    S.meet = S.agenda[0] ? { id: S.agenda[0] } : null;
  },
  agendaOf: id => AGENDAS.find(a => a.id === id),
  decide(S, i) {
    const m = S.meet; if (!m || m.res) return false;
    if (m.id === 'policy') { const id = Object.keys(POLICIES)[i], p = POLICIES[id]; if (!p) return false; S.policy = id; m.res = { t: p.name, lines: [[p.text, true]], note: '1년 동안 이어집니다. 다음 봄에 다시 정합니다.' }; S.log.push({ q: S.q, title: '올해의 경영 방침', t: p.name }); return true; }
    if (m.id === 'rescue') { if (i > 1) return false; if (!i) { const v = Math.max(this.size(S) * 1.1 - S.cash, this.size(S)); const n = S.share.n * .35 / .65; S.share.n += n; S.share.me *= .65; S.cash += v; S.paid += v; S.led.eq += v; S.neg = 0; m.res = { t: '긴급 투자를 받는다', lines: [[`현금 ${won(v, 1)}`, true], ['내 지분 35% 감소', false]], note: '두 번째 기회는 없습니다.' }; } else m.res = { t: '스스로 버틴다', lines: [], note: '이번 분기 말에도 현금이 마이너스면 파산합니다.' }; S.log.push({ q: S.q, title: '자금 위기', t: m.res.t }); return true; }
    const a = this.agendaOf(m.id), o = a?.o[i]; if (!o) return false; this.apply(S, o.fx, a.title); const moods = [];
    for (const r in a.say) { const e = S.execs[r]; if (!e) continue; const yes = a.say[r][0] === i; e.loy = clamp(e.loy + (yes ? tune.loy_up : -tune.loy_down), 0, 100); moods.push([`${EXECS[r].en} 신뢰 ${yes ? '+' + tune.loy_up : '-' + tune.loy_down}`, yes]); }
    if (o.later) S.pend.push({ q: S.q + o.later.q, hit: this.rng(S) < o.later.p, id: a.id, o: i }); m.res = { t: o.t, lines: [...this.words(S, o.fx), ...moods], note: o.later ? '이 결정의 결과는 나중에 돌아옵니다.' : '' }; S.log.push({ q: S.q, id: a.id, title: a.title, t: o.t }); return true;
  },
  next(S) { S.agenda.shift(); S.meet = S.agenda[0] ? { id: S.agenda[0] } : null; },
  say(S, t, g = 0, big = 0) { S.feed.push({ t, g, big, q: S.q, w: S.wk }); if (S.feed.length > 60) S.feed.shift(); },

  // ---- Closing a quarter ---------------------------------------------------------------------------------------------------
  snap(S) { return { cash: S.cash, ar: S.ar, inv: this.stockV(S), ppe: S.ppe, intan: S.intan, sec: S.sec, ap: S.ap, loan: S.loan, bond: sum(S.bonds, b => b.amt), paid: S.paid, ret: S.ret }; },
  close(S) {
    for (const b of S.bonds.filter(b => b.due <= S.q)) { S.cash -= b.amt; S.led.bond -= b.amt; S.bonds = S.bonds.filter(x => x !== b); this.say(S, `회사채 ${won(b.amt)} 상환`, 0); }
    for (const d of S.divs) this.rivalQuarter(S, d); this.markShares(S); const l = S.led, pre = this.pretax(l); let tax = 0;
    if (pre > 0) { const use = Math.min(S.nol, pre); S.nol -= use; tax = (pre - use) * Math.max(.05, tune.tax + S.perm.tax); } else S.nol -= pre; this.spend(S, 'tax', tax); const net = this.net(l);
    if (S.share.payout && net > 0 && S.cash > 0) { const v = Math.min(net * S.share.payout, S.cash); S.cash -= v; S.ret -= v; l.div += v; }
    for (const c in S.caps) S.caps[c] = clamp(S.caps[c] + this.capGain(S, c), 0, 100); for (const e of Object.values(S.execs)) { e.skill = +clamp(e.skill + .05, 0, 5).toFixed(2); e.loy = clamp(e.loy + (S.morale - 50) * .04, 0, 100); }
    S.revQ = S.revQ * .35 + l.rev * .65; S.neg = S.cash < 0 ? S.neg + 1 : 0; const prev = S.hist[S.hist.length - 1];
    if (S.share.listed) { const y = S.hist[S.hist.length - 4], up = y ? net > y.b.net : net > 0; S.share.mood = clamp(S.share.mood + (net > 0 ? 2 : -7) + (up ? 3 : -4) + S.share.payout * 12 - (S.share.mood - 50) * .08, 0, 100); S.share.bad = S.share.mood < 18 && S.share.me < .5 ? (S.share.bad || 0) + 1 : 0; if (S.share.bad >= 2) S.over = 'fired'; }
    const units = S.divs.map(d => ({ ind: d.ind, ...d.led, regs: { ...d.led.regs }, share: { ...d.share }, seg: [...(d.seg || [])], util: d.util, sat: d.sat, T: d.T, ref: this.ref(d), op: d.led.rev - d.led.cogs - d.led.wage - d.led.mkt - d.led.ship - d.led.other }));
    const b = { ...l, op: this.oper(l), pre, net, start: S.open, end: this.snap(S) }; S.hist.push({ q: S.q, b, val: S.val, eq: this.equity(S), units, heads: this.heads(S), morale: S.morale, eco: { g: S.eco.g, rate: S.eco.rate, inf: S.eco.inf, fx: S.eco.fx } }); if (S.hist.length > 80) S.hist.shift();
    S.rep = { prev, stage: S.stage }; if (S.neg >= tune.broke_quarters) S.over = 'broke'; this.promote(S); S.phase = 'report';
  },
  promote(S) { const v = S.val / this.k0(S) / S.eco.P, n = [1, 2, 3, 4].filter(i => v >= tune['stage_' + i]).length; if (n > S.stage) { S.stage++; S.morale = clamp(S.morale + 6, 0, 100); S.rep.up = STAGES[S.stage].name; this.say(S, `${S.name}, '${STAGES[S.stage].name}'으로 성장`, 1, 1); S.log.push({ q: S.q, title: '회사 성장', t: STAGES[S.stage].name }); } },
  open(S) { // the next quarter
    if (S.phase !== 'report' || S.over) return; S.q++; S.wk = 0; S.led = this.ledger(); S.open = this.snap(S); S.news = []; S.rep = null;
    for (const d of S.divs) { d.revQ = d.revQ * .35 + d.led.rev * .65; d.last = d.led; d.led = this.dled(); d.short = 0; for (const p of d.prods) { p.last = p.q; p.q = this.pq(); } }
    for (const p of S.pend.filter(p => p.q <= S.q)) { const l = this.agendaOf(p.id).o[p.o].later, good = l.ok && !l.bad ? p.hit : l.bad && !l.ok ? !p.hit : this.agendaGood(l, p), r = good ? l.ok : l.bad; if (r) { this.apply(S, r[1], r[0]); S.news.push({ t: r[0], good: !!good, w: this.words(S, r[1]) }); this.say(S, r[0], good ? 1 : -1, 1); const g = [...S.log].reverse().find(x => x.id === p.id); if (g) g.end = r[0]; } } S.pend = S.pend.filter(p => p.q > S.q);
    if (S.proj) { const P = PROJECTS[S.proj.id], e = S.execs[P.by]; if (!e) S.news.push({ t: `${EXECS[P.by].en} 자리가 비어 ${P.name} 프로젝트가 멈췄습니다`, good: false, w: [] }); else if (--S.proj.left <= 0) { if (S.proj.late || this.rng(S) < clamp(.5 + .08 * e.skill + (e.style === 'bold' ? .15 : 0), 0, .97)) { for (const k in P.perm || {}) S.perm[k] += P.perm[k]; this.apply(S, P.fx, P.name); S.done.push(S.proj.id); S.news.push({ t: `${P.name} 완료. ${P.text}`, good: true, w: [] }); S.log.push({ q: S.q, title: '프로젝트 완료', t: P.name }); S.proj = null; } else { S.proj.left = 1; S.proj.late = 1; S.news.push({ t: `${P.name} 일정이 한 분기 밀렸습니다`, good: false, w: [] }); } } }
    for (const [r, e] of Object.entries(S.execs)) if (e.loy < 15) { delete S.execs[r]; S.news.push({ t: `${e.name} ${EXECS[r].en}가 의견이 번번이 무시됐다며 사임했습니다`, good: false, w: [] }); }
    this.refresh(S); S.phase = 'plan'; this.plan(S);
  },
  agendaGood(l, p) { return l.bad === undefined ? p.hit : l.ok === undefined ? !p.hit : (GOODP.has(p.id + p.o) ? p.hit : !p.hit); },
  grade(S) { const v = S.val / this.k0(S) / S.eco.P; return [1, 2, 3, 4].filter(i => v >= tune['stage_' + i]).length; },

  // ---- Milestones: the next few things worth doing ---------------------------------------------------------------------------------
  MISS: [
    ['launch', '첫 제품 내놓기', 'prod', S => S.divs[0].prods.some(p => p.st === 'sale')], ['exec', '임원 한 명 더 영입하기', 'org', S => Object.keys(S.execs).length >= 2], ['profit', '분기 흑자 내기', 'fin', S => S.hist.some(h => h.b.net > 0)], ['two', '두 번째 제품 출시하기', 'prod', S => S.divs[0].prods.filter(p => p.st === 'sale').length >= 2],
    ['line', '생산 능력 늘리기', 'make', S => S.divs[0].lines >= 3], ['tree', '기술 하나 완성하기', 'rd', S => sum(Object.values(S.tree)) >= 1], ['x2', '분기 매출 두 배로 키우기', 'mkt', S => S.hist.some(h => h.b.rev >= 2 * Sim.k0(S))], ['stage1', "'중소기업'으로 성장하기", 'fin', S => S.stage >= 1], ['abroad', '해외 시장 진출하기', 'mkt', S => S.divs.some(d => Object.keys(d.reg).length > 1)],
    ['ipo', '주식시장에 상장하기', 'fin', S => S.share.listed], ['s20', '한국 점유율 20% 넘기기', 'mkt', S => S.divs.some(d => d.share.kr >= .2)], ['tech1', '업계 최고 기술력 갖추기', 'rd', S => S.divs.some(d => d.rivals.every(r => r.out || r.T < d.T))], ['biz2', '두 번째 사업 시작하기', 'grp', S => S.divs.length > 1], ['ma', '경쟁사 인수하기', 'grp', S => S.divs.some(d => d.rivals.some(r => r.bought))], ['x30', '분기 매출 30배로 키우기', 'mkt', S => S.hist.some(h => h.b.rev >= 30 * Sim.k0(S))], ['top', "'글로벌 그룹'으로 성장하기", 'fin', S => S.stage >= 4],
  ],
  milestones(S) { for (const [id, t, , f] of this.MISS) if (!S.miss.includes(id) && f(S)) { S.miss.push(id); const v = this.size(S) * .02; this.earn(S, 'bonus', v); this.say(S, `목표 달성: ${t}. 축하금 ${won(v)}`, 1, 1); S.ding = 1; } },
};
// outcomes with both a good and a bad end: p is the chance of the good end for these, of the bad end otherwise
const GOODP = new Set(['copycat0', 'open0', 'hedge1', 'activist1', 'bio11', 'elec20']);
if (typeof won === 'undefined') globalThis.won = (v, s) => (s && v > 0 ? '+' : '') + Math.round(v) + '만';
