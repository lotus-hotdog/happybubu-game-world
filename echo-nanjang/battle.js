// PROTOTYPE - NOT FOR PRODUCTION
// Question: 내가 친 소리가 악기 탑을 건너며 연쇄되는 규칙이 디펜스를 미치도록 신나게 만드는가?
// Date: 2026-12-28
// The rules of the fight, with nothing drawn and nothing heard: hooks tell the game what happened.
// One rule holds it together: nothing here fires by itself. A sound reaches an instrument, it rings, and its own sound goes on.
'use strict';
class Battle {
  constructor(n, plan, hooks, rng) {
    Object.assign(this, { n, plan, hooks, rng, map: layout(n), t: 0, wave: 0, phase: 'rest', rest: plan.first ?? 20, lamps: tune.lamps, money: plan.money, towers: [], crowd: [], sounds: [], fires: [], rolls: [], queue: [], timers: [], best: 0, chain: 0, filled: 0, uproar: 0, gauge: 0, up: 0, wind: 0, bead: false, strikes: 0, ids: 0, won: false, lost: false, closed: new Set(window.MAPS[n].closed || []) });
    const m = this.map; this.hero = { x: m.start[0] + .5, y: m.start[1] + .5, fx: 0, fy: 1, view: 'f', flip: 1, moving: false, act: '', actT: 0, at: 0, gap: 0, dizzy: 0, beat: 0, last: -9, goto: null }; this.bells = (m.bells || []).map(([x, y], i) => ({ x, y, i, rung: -9 })); this.mill = m.mill ? { x: m.mill[0] + .5, y: m.mill[1] + .5, next: tune.mill_every } : null;
    for (const [k, x, y] of plan.given || []) this.build(k, x, y, true); if (plan.wind) this.wind = 1;
  }
  after(s, f) { this.timers.push({ at: this.t + s, f }); }
  // ---- Placing -----------------------------------------------------------------------------------
  canBuild(x, y) { return x >= 0 && y >= 0 && x < MW && y < MH && this.map.free[y * MW + x] === 1 && !this.towers.some(o => o.tx === x && o.ty === y); }
  build(kind, x, y, free) { const T = TOOLS[kind]; if (!this.canBuild(x, y) || (!free && this.money < T.cost)) return null; if (!free) this.money -= T.cost; const o = { id: ++this.ids, kind, tx: x, ty: y, x: x + .5, y: y + .5, lv: 1, ready: 0, rang: -9, spent: free ? T.cost : T.cost, mute: 0, held: null, born: this.t, count: 0 }; this.towers.push(o); this.hooks.built?.(o); return o; }
  upCost(o) { return o.lv > 2 ? 0 : Math.round(TOOLS[o.kind].cost * (o.lv === 1 ? tune.up2 : tune.up3) / 5) * 5; }
  upgrade(o) { const c = this.upCost(o); if (!c || this.money < c) return false; this.money -= c; o.spent += c; o.lv++; this.hooks.upped?.(o); return true; }
  worth(o) { return Math.round(o.spent * tune.sell); }
  sell(o) { this.money += this.worth(o); this.towers.splice(this.towers.indexOf(o), 1); this.hooks.sold?.(o); }
  reach(o) { return TOOLS[o.kind].reach + (o.lv - 1) * .35; }
  area(o) { return TOOLS[o.kind].area + (o.lv - 1) * .25; }
  power(o) { return TOOLS[o.kind].hit * [1, 1.75, 3][o.lv - 1]; }
  /** How far a sound of reach R goes toward dx, dy: the wind stretches it one way and shortens the other. */
  carry(R, dx) { const l = Math.abs(dx) < 1e-6 ? 0 : dx; return this.wind ? R * (1 + tune.wind * this.wind * l) : R; }
  links(o, to) { const d = Math.hypot(to.x - o.x, to.y - o.y); return d <= this.carry(this.reach(o), (to.x - o.x) / (d || 1)); }
  // ---- Sound -------------------------------------------------------------------------------------------
  sound(x, y, R, p, depth, src, root) { this.sounds.push({ x, y, R, p, depth, src, root, r: 0, hit: new Set() }); this.hooks.sound?.(x, y, R, src, depth, p); }
  /** The drummer strikes. In time with the beat it is loud; hammering only mumbles. */
  strike() {
    const h = this.hero; if (h.gap > 0 || h.dizzy > 0) return null; const phase = this.t % tune.beat, off = Math.min(phase, tune.beat - phase), since = this.t - h.last, q = since < tune.beat * .62 ? 0 : off <= tune.beat_window ? 2 : off <= tune.beat_near ? 1 : 0;
    h.last = this.t; h.gap = tune.strike_gap; h.act = 'beat'; h.actT = .28; h.at = 0; this.strikes++; const p = [tune.weak, tune.good, tune.perfect][q]; h.streak = q === 2 ? (h.streak || 0) + 1 : 0;
    const root = { n: 0, t: this.t }; this.root = root;
    if (this.plan.torn) { const b = this.bells.find(b => Math.hypot(b.x + .5 - h.x, b.y + .5 - h.y) < 1.9); this.hooks.strike?.(q, !!b); if (b) { b.rung = this.t; this.sound(b.x + .5, b.y + .5, tune.bell_reach * (.7 + p * .25), p, 0, 'bell', root); this.hurtNear(b.x + .5, b.y + .5, 2.2, tune.drum_hit * 1.6 * p, 0); } return { q, b }; }
    this.hooks.strike?.(q, true); this.sound(h.x, h.y, tune.drum_reach * (.62 + p * .3), p, 0, 'drum', root); this.hurtNear(h.x, h.y, 1.5 + p * .5, tune.drum_hit * p, 0); return { q };
  }
  muffled(o) { if (o.kind === 'rock' && o.lv > 2) return false; return this.crowd.some(e => (e.kind === 'som' || (e.kind === 'bsom' && e.wet <= this.t)) && Math.hypot(e.x - o.x, e.y - o.y) < (e.kind === 'som' ? tune.cotton : 3.1)); }
  ring(o, p, depth, root, src) {
    if (o.ready > this.t || o.held || o.mute > this.t) return false; if (this.muffled(o)) { if (o.hush !== root) { o.hush = root; this.hooks.muffled?.(o); } return false; }
    const T = TOOLS[o.kind]; o.ready = this.t + T.rest * (this.up > 0 ? .45 : 1); o.rang = this.t; o.count++; root.n++; if (root.n > this.chain || this.t - (this.chainT || 0) > 2.2) this.chain = root.n; this.chainT = this.t; if (root.n > this.best) this.best = root.n; if (this.up <= 0 && this.gauge < tune.uproar_need) { this.gauge = Math.min(tune.uproar_need, this.gauge + .5 + depth * .3); if (this.gauge >= tune.uproar_need) this.hooks.ready?.(); }
    if (o.kind === 'rock') p = Math.min(2, p * (1.12 + o.lv * .06)); if (o.kind === 'jing') p = Math.max(p, 1 + o.lv * .1); this.hooks.ring?.(o, depth, p, src); this.play(o, p, depth); const R = this.reach(o);
    this.after(.05, () => this.sound(o.x, o.y, R, p * tune.hop_keep, depth, o, root)); if (o.kind === 'jang') for (let i = 1; i <= (o.lv > 2 ? 2 : 1); i++) this.after(.38 * i, () => { if (!this.towers.includes(o)) return; this.hooks.ring?.(o, depth, p, src, i); this.play(o, p, depth); this.sound(o.x, o.y, R, p * tune.hop_keep, depth, o, root); }); return true;
  }
  /** What each instrument does when it rings. */
  play(o, p, depth) {
    const k = p * (1 + tune.depth_more * Math.min(depth, tune.depth_top)), hit = this.power(o) * k, A = this.area(o);
    if (o.kind === 'buk') { this.hurtNear(o.x, o.y, A, hit, depth, e => { if (!e.boss) { e.d = Math.max(0, e.d - .28); if (o.lv > 2) e.stun = this.t + .5; } }); this.hooks.thump?.(o, A); }
    else if (o.kind === 'kk') { const l = this.crowd.filter(e => Math.hypot(e.x - o.x, e.y - o.y) < A && e.d > 0).sort((a, b) => (b.boss | 0) - (a.boss | 0) || b.go - a.go).slice(0, o.lv > 2 ? 6 : 3); for (const e of l) { const wet = e.wet > this.t; this.hooks.bolt?.(o, e, wet); if (wet) this.hurtNear(e.x, e.y, 1.25, hit * (tune.shock - 1), depth, null, e); this.hurt(e, hit * (wet ? tune.shock : 1), depth, 'kk'); } }
    else if (o.kind === 'jang') { this.hooks.rain?.(o, A); this.hurtNear(o.x, o.y, A, hit, depth, e => { e.wet = this.t + tune.wet_time; }); }
    else if (o.kind === 'jing') { this.hooks.gust?.(o, A); this.hurtNear(o.x, o.y, A, hit, depth, e => { if (!e.boss) e.push = Math.max(e.push, (o.lv > 2 ? 2 : 1.15) + o.lv * .1); }); }
    else if (o.kind === 'tae') { const l = this.crowd.filter(e => Math.hypot(e.x - o.x, e.y - o.y) < A && e.d > 0), e = l.sort((a, b) => (b.boss | 0) - (a.boss | 0) || b.go - a.go)[0], a = e ? Math.atan2(e.y - o.y, e.x - o.x) : o.aim || 0, w = o.lv > 2 ? 1.05 : .55; o.aim = a; this.hooks.flame?.(o, a, A, w); const c = Math.cos(a), s = Math.sin(a); for (const q of [...this.crowd]) { const x = q.x - o.x, y = q.y - o.y, f = x * c + y * s; if (f > -.2 && f < A && Math.abs(y * c - x * s) < w + .2) { q.burn = this.t + tune.burn_time; q.burnBy = k * (1 + (o.lv - 1) * .6); this.hurt(q, hit, depth, 'tae'); } } }
    else if (o.kind === 'pup') { let b = null; this.map.roads.forEach((r, i) => { if (this.closed.has(i)) return; const q = r.near(o.x, o.y); if (!b || q.off < b.off) b = { ...q, r }; }); if (b.off < 3.6) for (let i = 0; i < (o.lv > 2 ? 2 : 1); i++) this.rolls.push({ x: o.x, y: o.y, road: b.r, d: b.d - i * .9, left: A, hit, depth, seen: new Set(), in: .16 + i * .12 }); }
  }
  hurtNear(x, y, r, dmg, depth, also, not) { for (const e of [...this.crowd]) { if (e === not || e.d <= 0 || Math.hypot(e.x - x, e.y - y) > r + (e.boss ? .5 : .15)) continue; if (e.air) continue; also?.(e); this.hurt(e, dmg, depth); } }
  hurt(e, dmg, depth, by) {
    if (e.hp <= 0 || !this.crowd.includes(e)) return; if (e.air && by !== 'kk' && by !== 'tae') return; const need = e.kind === 'dol' ? tune.shell_needs : e.kind === 'bdol' ? 5 : 0; if (need && depth < need && by !== 'burn') { dmg *= tune.shell_leak; if (this.t - (e.clang || 0) > .5) { e.clang = this.t; this.hooks.clang?.(e); } }
    e.hp -= dmg; e.flash = this.t; if (e.took !== undefined) e.took += dmg; this.hooks.hurt?.(e, dmg, depth); if (e.hp <= 0) this.fill(e, depth);
  }
  fill(e, depth) { // filled with sound, it bursts into notes
    if (e.kind === 'goyo' && e.stage < 3) { e.stage++; e.hp = e.max; e.d = Math.max(3, e.d - 9); this.hush(e, 5.5); this.hooks.stage?.(e); if (e.stage < 3) return; e.hp = 0; }
    this.crowd.splice(this.crowd.indexOf(e), 1); this.free(e); this.filled++; this.purse = (this.purse || 0) + CROWD[e.kind].pay * tune.pay * (1 + tune.depth_pay * Math.min(depth, tune.depth_top)); const c = Math.floor(this.purse); this.purse -= c; this.money += c; if (e.kind === 'geum') { this.bead = true; this.hooks.bead?.(e); } this.hooks.filled?.(e, c, depth); if (e.kind === 'goyo') { this.won = true; for (const q of [...this.crowd]) this.hooks.filled?.(q, 0, 0); this.crowd = []; this.queue = []; }
  }
  free(e) { if (e.holds) { e.holds.held = null; e.holds = null; } }
  hush(e, r) { this.hooks.hush?.(e, r); for (const o of this.towers) if (Math.hypot(o.x - e.x, o.y - e.y) < r) o.mute = this.t + 2.6; }
  // ---- The crowd -----------------------------------------------------------------------------------------
  spawn(kind, road = 0, d = 0, more = {}) {
    const C = CROWD[kind], hard = C.boss && kind !== 'goyo' ? .35 + .65 * this.plan.hard : this.plan.hard, grow = this.plan.endless ? 1 + tune.endless_grow * this.wave * (1 + this.wave * .05) : 1 + tune.health_grow * (this.wave - 1), hp = C.hp * tune.crowd_health * hard * (C.boss ? (this.plan.endless ? grow * .6 : 1) : grow);
    const e = { id: ++this.ids, kind, hp, max: hp, d, road, off: (this.rng() - .5) * (C.boss ? 0 : 1.05), x: -5, y: 0, wet: 0, burn: 0, stun: 0, push: 0, flash: -9, born: this.t, boss: C.boss, air: C.air, go: 0, seed: this.rng(), next: this.t + 4, stage: 0, flip: 1, ...more };
    if (C.air) { const s = this.map.roads[road].at(0, {}), g = this.map.goal; e.sx = s.x; e.sy = s.y + (this.rng() - .5) * 5; e.gx = g[0] + .5; e.gy = g[1] + .5; e.len = Math.hypot(e.gx - e.sx, e.gy - e.sy); } this.crowd.push(e); this.place(e); this.hooks.spawn?.(e); return e;
  }
  place(e) { if (e.air) { const t = Math.min(1, e.d / e.len), w = Math.sin(t * 9 + e.seed * 6) * 1.3 * Math.min(1, (1 - t) * 4); const X = e.sx + (e.gx - e.sx) * t, Y = e.sy + (e.gy - e.sy) * t + w; e.flip = X < e.x ? -1 : 1; e.x = X; e.y = Y; e.go = t; return; } const r = this.map.roads[e.road], p = r.at(Math.max(0, Math.min(r.length, e.d)), Battle.P); if (p.ux < -.2) e.flip = -1; else if (p.ux > .2) e.flip = 1; e.x = p.x - p.uy * e.off; e.y = p.y + p.ux * e.off; e.go = e.d / r.length; }
  call(early) { // the next wave
    if (this.phase !== 'rest' || this.wave >= this.plan.waves.length && !this.plan.endless) return false; if (early && this.wave) this.money += Math.round(this.rest * tune.early_pay); const list = this.plan.endless ? this.plan.make(this.wave) : this.plan.waves[this.wave]; this.wave++; this.phase = 'wave'; this.hooks.wave?.(this.wave, list);
    if (this.plan.wind && this.wave > 1) { this.wind *= -1; this.hooks.wind?.(this.wind); } if (this.plan.turn === this.wave) { this.closed = new Set([0]); this.hooks.turn?.(); }
    const many = this.plan.endless ? 1 : this.plan.many || 1; for (const [kind, count, gap, wait = 0, road = 0] of list) for (let i = 0, n = CROWD[kind].boss || kind === 'geum' ? count : Math.round(count * many * tune.crowd_count); i < n; i++) this.queue.push({ at: this.t + wait + i * gap * .85, kind, road: this.closed.has(road) ? [0, 1].find(r => !this.closed.has(r)) : Math.min(road, this.map.roads.length - 1) }); this.queue.sort((a, b) => a.at - b.at); return true;
  }
  bossActs(e) {
    if (this.t < e.next) return; e.next = this.t + { king: 5.5, bsom: 7, bdol: 7, bkkul: 6.5, bmoth: 6, goyo: 7.5 }[e.kind];
    if (e.kind === 'king') for (let i = 0; i < 4; i++) this.spawn('jae', e.road, Math.max(0, e.d - .5 - i * .4)); else if (e.kind === 'bmoth') for (let i = 0; i < 4; i++) { const m = this.spawn('moth', e.road, 0); m.sx = e.x; m.sy = e.y + (i - 1.5) * .8; m.len = Math.hypot(m.gx - m.sx, m.gy - m.sy); m.d = 0; } else if (e.kind === 'bdol') { this.hooks.stomp?.(e); for (const o of this.towers) if (Math.hypot(o.x - e.x, o.y - e.y) < 3.4) o.mute = this.t + 2.2; } else if (e.kind === 'bsom') this.spawn('som', e.road, Math.max(0, e.d - .8)); else if (e.kind === 'bkkul') this.gulp(e, 4.4); else if (e.kind === 'goyo') { this.hush(e, 3.6 + e.stage * .5); for (let i = 0; i < 3 + e.stage; i++) this.spawn(['meok', 'jae', 'dol'][e.stage % 3], (i % 2), 0); }
    this.hooks.boss?.(e);
  }
  gulp(e, r) { if (e.holds) return; const o = this.towers.filter(o => !o.held && Math.hypot(o.x - e.x, o.y - e.y) < r).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!o) return; o.held = e; e.holds = o; e.hold = this.t + tune.gulp_time; e.took = 0; this.hooks.gulp?.(e, o); }
  startUproar() { if (this.gauge < tune.uproar_need || this.up > 0) return false; this.gauge = 0; this.up = tune.uproar_time; this.upNext = 0; this.uproar++; this.hooks.uproar?.(); return true; }
  // ---- One step ----------------------------------------------------------------------------------------------
  update(dt, move) {
    this.t += dt; const h = this.hero; h.at += dt; h.gap -= dt; if (h.dizzy > 0) h.dizzy -= dt; if (h.actT > 0) h.actT -= dt; this.walk(h, move, dt);
    for (let i = this.timers.length - 1; i >= 0; i--) if (this.timers[i].at <= this.t) this.timers.splice(i, 1)[0].f();
    if (this.mill) { this.mill.next -= dt; if (this.mill.next <= 0) { this.mill.next = tune.mill_every; this.mill.rung = this.t; this.sound(this.mill.x, this.mill.y, tune.mill_reach, 1, 0, 'mill', { n: 0 }); } }
    if (this.up > 0) { this.up -= dt; this.upNext -= dt; if (this.upNext <= 0) { this.upNext = tune.uproar_every; const root = { n: 0 }; for (const o of this.towers) { o.mute = 0; o.ready = Math.min(o.ready, this.t); this.ring(o, 1.3, 6, root, 'up'); } } }
    for (const s of this.sounds) { s.r += tune.sound_speed * dt; for (const o of this.towers) { if (o === s.src || s.hit.has(o)) continue; const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy); if (d > s.r || d > this.carry(s.R, dx / (d || 1))) continue; s.hit.add(o); if (s.p >= tune.sound_ends && s.depth < tune.depth_end) this.ring(o, s.p, s.depth + 1, s.root, s.src); } } this.sounds = this.sounds.filter(s => s.r < s.R * (this.wind ? 1 + tune.wind : 1) + .2);
    for (const r of this.rolls) { if ((r.in -= dt) > 0) continue; const v = 7.5 * dt; r.d -= v; r.left -= v; if (r.d <= 0 || r.left <= 0) { r.done = true; this.hooks.rolled?.(r); continue; } const p = r.road.at(r.d, Battle.P); r.x += (p.x - r.x) * .3; r.y += (p.y - r.y) * .3; for (const e of [...this.crowd]) if (!r.seen.has(e) && !e.air && Math.hypot(e.x - r.x, e.y - r.y) < .8) { r.seen.add(e); if (!e.boss) e.push = Math.max(e.push, .55); this.hurt(e, r.hit, r.depth); this.hooks.bump?.(r); } } this.rolls = this.rolls.filter(r => !r.done);
    while (this.queue.length && this.queue[0].at <= this.t) { const q = this.queue.shift(); this.spawn(q.kind, q.road); }
    for (const e of [...this.crowd]) {
      if (e.burn > this.t) this.hurt(e, tune.burn * e.burnBy * dt, 9, 'burn'); if (e.hp <= 0 && e.kind !== 'goyo') continue; const C = CROWD[e.kind]; if (e.boss) this.bossActs(e); if (e.kind === 'kkul' && !e.ate && this.t - e.born > 5) { this.gulp(e, 2.1); if (e.holds) e.ate = 1; } if (e.holds && (this.t > e.hold || e.took > (e.boss ? 120 : 34))) this.free(e);
      let v = C.v * tune.crowd_speed; if (e.wet > this.t) v *= e.boss ? .85 : tune.wet_slow; if (e.stun > this.t || (e.holds && !e.boss)) v = 0; if (e.push > 0) { const q = Math.min(e.push, 6 * dt); e.push -= q; e.d -= q; v = 0; } e.d = Math.max(0, e.d + v * dt); this.place(e);
      if (e.go >= 1) { this.crowd.splice(this.crowd.indexOf(e), 1); this.free(e); this.lamps = Math.max(0, this.lamps - C.bite); this.hooks.leak?.(e, C.bite); if (this.lamps <= 0 && !this.lost) { this.lost = true; this.hooks.lost?.(); } continue; }
      if (!e.air && h.dizzy <= 0 && !(h.safe > this.t) && Math.hypot(e.x - h.x, e.y - h.y) < (e.boss ? .95 : .5)) { h.dizzy = tune.stun; h.safe = this.t + tune.stun + 1.6; h.goto = null; this.hooks.dizzy?.(); }
    }
    if (this.phase === 'wave' && !this.queue.length && !this.crowd.length) { this.phase = 'rest'; this.rest = tune.rest_time; const pay = Math.round(tune.wave_pay + tune.wave_pay_more * Math.min(12, this.wave)); this.money += pay; if (!this.plan.endless && this.wave >= this.plan.waves.length) this.won = true; this.hooks.cleared?.(this.wave, pay); }
    else if (this.phase === 'rest' && !this.won) { this.rest -= dt; if (this.rest <= 0) this.call(false); }
  }
  open(x, y) { const k = this.map.at(Math.floor(x), Math.floor(y)); return x > .3 && y > 1.2 && x < MW - .3 && y < MH - .6 && k !== WATER && k !== this.map.wall; }
  walk(h, m, dt) {
    let dx = m?.x || 0, dy = m?.y || 0; if (dx || dy) h.goto = null; else if (h.goto) { dx = h.goto.x - h.x; dy = h.goto.y - h.y; if (Math.hypot(dx, dy) < .12) { h.goto = null; dx = dy = 0; } } const l = Math.hypot(dx, dy); h.moving = l > 0 && h.dizzy <= 0; if (!h.moving) return; dx /= l; dy /= l; h.fx = dx; h.fy = dy; h.view = Math.abs(dx) > Math.abs(dy) * .9 ? 's' : dy < 0 ? 'b' : 'f'; if (Math.abs(dx) > .2) h.flip = dx < 0 ? -1 : 1; const v = Math.min(tune.walk * dt, h.goto ? l : 9); let ok = false; if (this.open(h.x + dx * v, h.y)) { h.x += dx * v; ok = true; } if (this.open(h.x, h.y + dy * v)) { h.y += dy * v; ok = true; }
    if (!ok || (h.goto && Math.hypot(h.x - (h.px ?? -9), h.y - (h.py ?? -9)) < v * .2)) { h.stuck = (h.stuck || 0) + dt; if (h.stuck > .25) { h.goto = null; h.stuck = 0; } } else h.stuck = 0; h.px = h.x; h.py = h.y;
  }
  /** Everything needed to try the same wave again. */
  snap() { return { wave: this.wave, money: this.money, lamps: this.lamps, gauge: this.gauge, bead: this.bead, best: this.best, wind: this.wind, closed: [...this.closed], towers: this.towers.map(o => [o.kind, o.tx, o.ty, o.lv, o.spent]) }; }
  restore(s) { Object.assign(this, { wave: s.wave, money: s.money, lamps: s.lamps, gauge: s.gauge, bead: s.bead, best: s.best, wind: s.wind, closed: new Set(s.closed), towers: [], phase: 'rest', rest: tune.rest_time }); for (const [k, x, y, lv, spent] of s.towers) { const o = this.build(k, x, y, true); if (o) { o.lv = lv; o.spent = spent; } } }
}
Battle.P = { x: 0, y: 0, ux: 0, uy: 0 };
