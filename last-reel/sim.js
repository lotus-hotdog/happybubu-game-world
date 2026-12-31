// PROTOTYPE - NOT FOR PRODUCTION
// Question: 필름 칸을 잘라 순서를 바꾸면 길이 바뀌고, 불꽃의 빛이 발판이 되어 칸과 함께 옮겨 가는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-31
// The rules of one reel: frames in slots, one girl, fireworks, light, shadow. No drawing, no clock, no randomness.
// Lengths are tiles, y grows downwards, a figure's y is its feet. Everything that moves belongs to a frame and rides with it.
'use strict';
(root => {
const HW = .28, TALL = 1.05, EPS = 1e-4;
const CODE = { '#': 1, 'H': 2, '-': 3, '^': 4 };
class Reel {
  constructor(def, tune) {
    this.def = def; this.tune = tune; this.FW = def.maps[0][0].length; this.FH = def.maps[0].length; this.ev = null;
    this.grid = []; this.pots = []; this.stars = []; this.exit = null; this.start = null; this.foes = []; this.frag = null; this.lamps = [];
    def.maps.forEach((m, f) => {
      const g = new Uint8Array(this.FW * this.FH);
      m.forEach((row, y) => { for (let x = 0; x < this.FW; x++) { const c = row[x]; g[y * this.FW + x] = CODE[c] || 0; const p = { f, x: x + .5, y: y + 1 };
        if (c === 'R' || c === 'B') this.pots.push({ ...p, k: c === 'B' ? 1 : 0 }); else if (c === 'S') this.start = p; else if (c === 'D') this.exit = p; else if (c === 'F') this.frag = p; else if (c === 'L') this.lamps.push({ ...p, y: y + .5, on: 0 }); else if (c === '*') this.stars.push({ ...p, y: y + .5, off: 0 });
        else if (c === 'w' || c === 'f' || c === 'm') this.foes.push({ f, k: c, x: p.x, y: c === 'w' ? p.y : p.y - .5, x0: p.x, y0: p.y - .5, d: 1, t: x * .7 }); } });
      this.grid.push(g);
    });
    this.still = def.still || []; this.slots = (def.order || def.maps.map((_, i) => i)).map(s => Array.isArray(s) ? s.slice() : [s]);
    this.where = new Int8Array(def.maps.length).fill(-1); this.burn = new Float64Array(def.maps.length); this.index();
    this.me = { f: this.start.f, x: this.start.x, y: this.start.y, vx: 0, vy: 0, on: true, face: 1, coy: 0, buf: 0, climb: false, cut: false };
    this.safe = { f: this.start.f, x: this.start.x, y: this.start.y };
    this.ammo = def.ammo ?? 0; this.kind = def.kind || 0; this.cap = def.cap || tune.embers; this.shot = null; this.lights = []; this.hearts = tune.lives; this.inv = 0; this.t = 0; this.got = false; this.done = false; this.dead = false; this.cuts = 0; this.shots = 0;
    this.ash = def.crumble ? {} : null; this.tide = def.tide ? this.FH + 2.5 : 1e9; this.boss = def.boss ? { hp: def.boss.hp, t: 0, eye: 0, hands: { 1: { s: 0, t: 0, x: 4 }, 2: { s: 0, t: 0, x: 4 } }, turn: 0, hurt: 0, wave: def.boss.wave || 0, n: 0 } : null;
  }
  clone() {
    const c = Object.create(Reel.prototype); c.def = this.def; c.tune = this.tune; c.FW = this.FW; c.FH = this.FH; c.ev = null; c.grid = this.grid; c.pots = this.pots; c.exit = this.exit; c.start = this.start; c.frag = this.frag; c.still = this.still;
    c.stars = this.stars.length ? this.stars.map(s => ({ ...s })) : this.stars; c.foes = this.foes.length ? this.foes.map(s => ({ ...s })) : this.foes; c.lamps = this.lamps.map(l => ({ ...l })); c.slots = this.slots.map(s => s.slice()); c.where = this.where.slice(); c.burn = this.burn.slice(); c.me = { ...this.me }; c.safe = { ...this.safe };
    c.ammo = this.ammo; c.kind = this.kind; c.cap = this.cap; c.shot = this.shot && { ...this.shot }; c.lights = this.lights.map(l => ({ ...l })); c.hearts = this.hearts; c.inv = this.inv; c.t = this.t; c.got = this.got; c.done = this.done; c.dead = this.dead; c.cuts = this.cuts; c.awake = this.awake; c.shots = this.shots; c.tide = this.tide;
    c.ash = this.ash && { ...this.ash }; c.boss = this.boss && { ...this.boss, hands: { 1: { ...this.boss.hands[1] }, 2: { ...this.boss.hands[2] } } }; return c;
  }
  say(...e) { if (this.ev) this.ev.push(e); }
  index() { this.where.fill(-1); this.slots.forEach((s, i) => s.forEach(f => { this.where[f] = i; })); }
  gx(o) { return this.where[o.f] * this.FW + o.x; }
  /** puts something at strip position gx, handing it to the frame now under it */
  put(o, gx) { const n = this.slots.length; let s = Math.floor(gx / this.FW); s = s < 0 ? 0 : s >= n ? n - 1 : s; if (this.where[o.f] !== s) o.f = this.slots[s][0]; o.x = gx - s * this.FW; }
  one(f, x, y) { if (this.ash && this.ash[y * this.FW + x] > this.tune.char) return 0; if (this.burn[f] > 0 && x + .5 < this.burn[f] * this.FW) return 0; return this.grid[f][y * this.FW + x]; }
  /** what stands at a tile of the whole strip: 0 air, 1 card, 2 shadow, 3 plank, 4 thorn */
  tile(X, y) {
    const n = this.slots.length; if (X < 0 || X >= n * this.FW || y < 0) return 1; if (y >= this.FH) return 0;
    const s = Math.floor(X / this.FW), x = X - s * this.FW, S = this.slots[s]; let v = this.one(S[0], x, y);
    if (S.length > 1) { const w = this.one(S[1], x, y); v = !v || !w ? 0 : v === w ? v : v === 3 || w === 3 ? 3 : v === 2 || w === 2 ? 2 : 1; } // double exposure: only what is dark in both stays dark
    if (v === 2 && this.lit(X + .5, y + .5)) return 0; return v;
  }
  lit(gx, y) { const r = this.tune.lit; for (const l of this.lights) { const dx = this.gx(l) - gx, dy = l.y - (l.k ? Math.max(l.y, Math.min(y, l.y + l.len)) - l.y : 0) - y, ey = l.k ? (y < l.y ? l.y - y : y > l.y + l.len ? y - l.y - l.len : 0) : dy; if (dx * dx + ey * ey < r * r) return true; } return false; }
  wall(X, y) { const v = this.tile(X, y); return v === 1 || v === 2; }
  free(gx, y) { const a = Math.floor(gx - HW + EPS), b = Math.floor(gx + HW - EPS), c = Math.floor(y - TALL + EPS), d = Math.floor(y - EPS); for (let Y = c; Y <= d; Y++) for (let X = a; X <= b; X++) if (this.wall(X, Y)) return false; return true; }
  /** cuts the film into a new order; time stands still while it happens */
  cut(order) {
    this.slots = order.map(s => s.slice()); this.index(); this.cuts++; const m = this.me; m.x = Math.min(this.FW - HW - EPS, Math.max(HW + EPS, m.x));
    if (!this.free(this.gx(m), m.y)) this.unstick(); this.say('cut');
  }
  unstick() { const m = this.me, g = this.gx(m); for (let r = .25; r < 9; r += .25) for (let a = 0; a < 16; a++) { const x = g + Math.cos(a * Math.PI / 8) * r, y = m.y + Math.sin(a * Math.PI / 8) * r; if (x < HW || x > this.slots.length * this.FW - HW || y < TALL || y > this.FH) continue; if (this.free(x, y)) { this.put(m, x); m.y = y; m.vx = m.vy = 0; return true; } } return false; }
  hurt(why) {
    if (this.inv > 0 && why !== 'fall' && why !== 'tide' && why !== 'burn') return; this.hearts--; this.inv = this.tune.safe_time; this.say('hurt', why); const m = this.me, s = this.safe;
    if (this.hearts <= 0) { this.dead = true; this.say('dead'); return; }
    if (this.where[s.f] < 0) { this.dead = true; this.say('dead'); return; }
    if (why === 'tide' || this.def.tide) this.tide = Math.max(this.tide, s.y + this.tune.tide_back);
    m.f = s.f; m.x = s.x; m.y = s.y; m.vx = m.vy = 0; m.climb = false; if (!this.free(this.gx(m), m.y)) this.unstick(); if (this.ash) this.ash = {}; if (this.boss) this.ammo = Math.max(this.ammo, 1);
  }
  fire(dir) {
    const m = this.me; if (this.shot) { this.burst(); return; } if (this.ammo <= 0) { this.say('empty'); return; } this.ammo--; this.shots++;
    const c = this.tune.slope, d = dir === 3 ? [0, -1] : dir === 1 ? [m.face, 0] : [m.face * Math.sqrt(1 - c * c), -c]; this.shot = { f: m.f, x: m.x, y: m.y - .62, vx: d[0], vy: d[1], left: this.tune.range, k: this.kind }; this.say('fire', dir);
  }
  burst() {
    const s = this.shot; this.shot = null; const l = { f: s.f, x: s.x, y: s.y, k: s.k, t: this.def.light || this.tune.light, age: 0, len: 0 }; const g = this.gx(l);
    if (s.k) { let n = 0; const X = Math.floor(g); while (n < this.tune.willow && !this.wall(X, Math.floor(l.y + n + .5)) && l.y + n + .5 < this.FH + 1) n += .5; l.len = n; }
    this.lights.push(l); if (this.lights.length > 3) this.lights.shift(); this.say('burst', l.f, l.x, l.y, l.k);
    for (const e of this.foes) if (!e.off) { const dx = this.gx(e) - g, dy = e.y - l.y; if (dx * dx + dy * dy < this.tune.blast ** 2) { e.off = 1; this.say('foe', e.f, e.x, e.y); } }
    for (const p of this.lamps) if (!p.on && this.where[p.f] >= 0) { const dx = this.gx(p) - g, dy = p.y - l.y; if (dx * dx + dy * dy < this.tune.kindle ** 2) { p.on = 1; this.say('lamp', p.f, p.x, p.y); if (this.open()) this.say('open'); } }
    const B = this.boss; if (B && B.eye > 0 && this.where[0] >= 0) { const ex = this.where[0] * this.FW + 4, dx = ex - g, dy = 2.6 - l.y; if (dx * dx + dy * dy < this.tune.eye_reach ** 2) { B.hp--; B.eye = 0; B.hurt = 1.6; B.t = -1.6; B.n++; for (const k of [1, 2]) B.hands[k].s = 0; this.say('bosshit', B.hp); if (B.hp <= 0) { this.done = true; this.say('exit'); } } }
  }
  step(dt, I) {
    if (this.done || this.dead) return; const T = this.tune, m = this.me, FW = this.FW; this.t += dt; if (this.inv > 0) this.inv -= dt; m.fell = false;
    // light burns down, except in a still frame
    for (let i = this.lights.length - 1; i >= 0; i--) { const l = this.lights[i]; l.age += dt; if (this.where[l.f] < 0) { this.lights.splice(i, 1); continue; } if (!this.slots[this.where[l.f]].some(f => this.still[f])) l.t -= dt; if (l.t <= 0) { this.lights.splice(i, 1); this.say('out'); } }
    // the shot flies across seams
    if (I.fire) this.fire(I.fire); const s = this.shot;
    if (s) { let d = T.shot_speed * dt; const st = .1; while (d > 0 && this.shot) { const k = Math.min(st, d, s.left), g = this.gx(s) + s.vx * k, y = s.y + s.vy * k; if (this.wall(Math.floor(g), Math.floor(y)) || y > this.FH) { this.burst(); break; } this.put(s, g); s.y = y; s.left -= k; d -= k; if (s.left <= 1e-6) this.burst(); } }
    // walking
    const want = ((I.r ? 1 : 0) - (I.l ? 1 : 0)) * T.walk; if (want) m.face = Math.sign(want); m.vx += (want - m.vx) * Math.min(1, dt * (m.on ? T.grip : T.air_grip)); if (Math.abs(m.vx) < .02 && !want) m.vx = 0;
    if (I.jh) m.buf = T.buffer; else m.buf -= dt; if (m.on) m.coy = T.coyote; else m.coy -= dt;
    // strands of willow light: caught when falling into them, or on purpose
    let strand = null; if (T) for (const l of this.lights) if (l.k && Math.abs(this.gx(l) - this.gx(m)) < .62 && m.y - .4 > l.y - .3 && m.y - .7 < l.y + l.len) strand = l;
    if (m.let > 0) m.let -= dt;
    if (strand && !m.climb && !(m.let > 0) && (I.u || (m.vy > 1 && !m.on) || (I.j && m.vy > -2 && !m.on))) { m.climb = true; m.vy = 0; }
    if (!strand) { if (m.climb && m.vy < 0) m.vy = -T.hop; m.climb = false; }
    let g = this.gx(m);
    if (m.climb) {
      if (I.jh && (I.l || I.r)) { m.climb = false; m.let = .28; m.vy = -Math.sqrt(2 * T.gravity * T.jump); m.vx = want; this.say('jump'); m.buf = 0; }
      else { m.vy = I.u || I.j ? -T.climb : I.d ? T.climb : 0; m.vx = want * .45; m.buf = 0; }
    } else {
      if (m.buf > 0 && m.coy > 0) { m.vy = -Math.sqrt(2 * T.gravity * T.jump); m.buf = m.coy = 0; m.on = false; m.hop = true; this.say('jump'); }
      if (m.hop && !I.j && m.vy < 0) { m.vy *= .5; m.hop = false; } if (m.vy >= 0) m.hop = false; m.vy = Math.min(T.fall_max, m.vy + T.gravity * dt);
    }
    // sideways
    let nx = g + m.vx * dt; const r0 = Math.floor(m.y - TALL + EPS), r1 = Math.floor(m.y - EPS);
    if (m.vx > 0) { const X = Math.floor(nx + HW); for (let y = r0; y <= r1; y++) if (this.wall(X, y) && !this.wall(Math.floor(g + HW - EPS), y)) { nx = Math.min(nx, X - HW - EPS); m.vx = 0; } }
    else if (m.vx < 0) { const X = Math.floor(nx - HW); for (let y = r0; y <= r1; y++) if (this.wall(X, y) && !this.wall(Math.floor(g - HW + EPS), y)) { nx = Math.max(nx, X + 1 + HW + EPS); m.vx = 0; } }
    this.put(m, nx); g = nx;
    // up and down
    let ny = m.y + m.vy * dt; const a = Math.floor(g - HW + EPS), b = Math.floor(g + HW - EPS), was = m.on; m.on = false; m.floor = 0;
    if (m.vy < 0) { const Y = Math.floor(ny - TALL); for (let X = a; X <= b; X++) if (this.wall(X, Y)) { ny = Math.max(ny, Y + 1 + TALL); m.vy = 0; } }
    else {
      const Y = Math.floor(ny); let top = 1e9;
      for (let X = a; X <= b; X++) { const v = this.tile(X, Y); if ((v === 1 || v === 2 || (v === 3 && !I.dr)) && m.y <= Y + EPS && Y < top) { top = Y; m.floor = v; } }
      if (!m.climb && !I.dr) for (const l of this.lights) if (!l.k && Math.abs(this.gx(l) - g) < T.cloud + HW * .6 && m.y <= l.y + .06 && ny >= l.y && l.y < top) { top = l.y; m.floor = 9; }
      if (top < 1e9 && ny >= top) { ny = top; if (!was && m.vy > 3) this.say('land', m.vy); m.vy = 0; m.on = true; if (m.climb) m.climb = false; }
    }
    m.y = ny; if (this.ash && m.on && m.floor === 3) for (let X = a; X <= b; X++) { const k = Math.round(ny) * FW + X; this.ash[k] = (this.ash[k] || 0) + dt; }
    if (m.on && ((m.floor === 1 && this.tile(a, Math.round(ny)) === 1 && this.tile(b, Math.round(ny)) === 1) || (this.def.sky && m.floor === 3))) { this.safe.f = m.f; this.safe.x = m.x; this.safe.y = m.y; }
    // things to touch
    for (let y = Math.floor(m.y - .8); y <= Math.floor(m.y - EPS); y++) if (this.tile(Math.floor(g), y) === 4) { this.hurt('thorn'); if (this.dead) return; break; }
    if (m.y > this.FH + 1.2) { this.hurt('fall'); return; }
    if (!this.free(this.gx(m), m.y) && !this.unstick()) { this.hurt('fall'); return; }
    for (const p of this.pots) if (this.where[p.f] >= 0 && Math.abs(this.gx(p) - g) < .7 && Math.abs(p.y - m.y) < 1 && (this.ammo < this.cap || this.kind !== p.k)) { this.ammo = this.cap; this.kind = p.k; this.say('pot', p.k); }
    if (this.def.sky) { if (m.on && (m.floor === 1 || m.floor === 3) && this.ammo < this.cap) { this.ammo = this.cap; this.say('pot', this.kind); } for (const p of this.stars) { if (p.off > 0) { p.off -= dt; continue; } if (Math.abs(this.gx(p) - g) < .8 && Math.abs(p.y - m.y + .5) < .9) { p.off = 7; this.ammo = Math.min(this.cap + 1, this.ammo + 1); this.say('star', p.x, p.y); } } }
    if (this.frag && !this.got && this.where[this.frag.f] >= 0 && Math.abs(this.gx(this.frag) - g) < .75 && Math.abs(this.frag.y - m.y) < 1) { this.got = true; this.say('frag'); }
    if (this.exit && this.where[this.exit.f] >= 0 && this.open() && Math.abs(this.gx(this.exit) - g) < .5 && Math.abs(this.exit.y - m.y) < .8) { this.done = true; this.say('exit'); return; }
    if (this.foes.length) this.creep(dt, g); if (this.dead) return;
    if (I.l || I.r || I.j || I.fire || this.cuts) this.awake = true; if (this.def.burn && this.awake) this.scorch(dt); if (this.dead) return;
    if (this.def.tide) { const k = Math.min(1, this.t / 4); this.tide -= this.def.tide * k * dt; if (this.tide > m.y + 9.5) this.tide = m.y + 9.5; if (m.y > this.tide + .35) this.hurt('tide'); }
    if (this.boss) this.loom(dt, g);
  }
  creep(dt, g) {
    const T = this.tune, m = this.me;
    for (const e of this.foes) {
      if (e.off || this.where[e.f] < 0) continue; const still = this.slots[this.where[e.f]].some(f => this.still[f]);
      if (!still) { e.t += dt;
        if (e.k === 'w') { const h = this.gx(e), n = h + e.d * T.crawl * dt, X = Math.floor(n + e.d * .4), Y = Math.round(e.y); if (this.wall(X, Y - 1) || !this.wall(X, Y)) e.d = -e.d; else this.put(e, n); }
        else if (e.k === 'f') { e.y = e.y0 + Math.sin(e.t * 1.5) * 1.35; }
        else { let best = null, bd = 49; for (const l of this.lights) { const dx = this.gx(l) - this.gx(e), dy = l.y - e.y, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = l; } } const tx = best ? this.gx(best) : this.where[e.f] * this.FW + e.x0, ty = best ? best.y - .3 : e.y0 + Math.sin(e.t * 2) * .3, dx = tx - this.gx(e), dy = ty - e.y, d = Math.hypot(dx, dy); if (d > .1) { const v = Math.min(d, (best ? T.moth : 1) * dt); this.put(e, this.gx(e) + dx / d * v); e.y += dy / d * v; } if (best && d < .7) best.t -= dt * 2; } }
      const dx = this.gx(e) - g, dy = (e.k === 'w' ? e.y - .4 : e.y) - (m.y - .5); if (dx * dx + dy * dy < .5) { this.hurt('foe'); if (this.dead) return; }
    }
  }
  scorch(dt) {
    const S = this.slots[0]; for (const f of S) this.burn[f] = Math.min(1, this.burn[f] + dt / this.def.burn); const f = S[0], m = this.me;
    if (this.where[m.f] === 0 && m.x - .1 < this.burn[f] * this.FW) { this.say('hurt', 'burn'); this.hearts = 0; this.dead = true; this.say('dead'); return; }
    if (this.burn[f] >= 1) { for (const q of S) this.where[q] = -1; const lost = S.slice(); this.slots.shift(); this.index(); this.say('burnt', f); if ((this.exit && lost.includes(this.exit.f)) || this.lamps.some(l => !l.on && lost.includes(l.f))) { this.dead = true; this.say('dead', 'exit'); } else if (lost.includes(this.safe.f)) { this.safe = { f: m.f, x: m.x, y: m.y }; } }
  }
  // the great shadow is spread over the strip: head on frame 0, hands on 1 and 2. A hand only moves while its frame touches the head's.
  /** the gate opens once every lantern in the room burns */
  open() { return this.lamps.every(l => l.on); }
  joined(k) { return Math.abs(this.where[k] - this.where[0]) === 1; }
  loom(dt, g) {
    const B = this.boss, T = this.tune, m = this.me; B.t += dt; if (B.hurt > 0) { B.hurt -= dt; if (B.hurt <= 0) this.shake(); } if (B.eye > 0) { B.eye -= dt; if (B.eye <= 0) { B.eye = 0; B.t = 0; this.say('eyeshut'); } }
    if (B.t > T.boss_gap && B.eye === 0) { B.t = 0; B.turn++; const arms = [1, 2].filter(k => this.joined(k)), k = arms.length ? arms[B.turn % arms.length] : 0; if (k) { const H = B.hands[k]; H.s = 1; H.t = 0; this.say('raise', k); } else if (B.turn % 3 === 0) this.shake(); else if (this.foes.filter(e => !e.off).length < 2) { const x = g > (this.where[0] + .5) * this.FW ? 1.5 : 6.5; this.foes.push({ f: 0, k: 'f', x, y: 5, x0: x, y0: 5, d: 1, t: 0 }); this.say('spawn', x, 5); } B.eye = -1; }
    if (B.eye === -1 && B.t > T.boss_warn + .5) { B.eye = T.boss_eye + (this.joined(1) || this.joined(2) ? 0 : 1.6); this.say('eyeopen'); }
    for (const k of [1, 2]) { const H = B.hands[k]; if (!H.s) continue; H.t += dt; if (!this.joined(k) && H.s === 1) { H.s = 0; this.say('sever', k); continue; }
      const near = Math.abs(this.where[k] * this.FW + 4 - g) < this.FW * 1.5; if (H.s === 1) { if (H.t < T.boss_warn - .45 && near) H.x += (Math.max(-7, Math.min(15, g - this.where[k] * this.FW)) - H.x) * Math.min(1, dt * 5); if (H.t > T.boss_warn) { H.s = 2; H.t = 0; this.say('slam', k); if (Math.abs(this.where[k] * this.FW + H.x - g) < 1.35) this.hurt('hand'); } } else if (H.t > .9) { H.s = 0; H.x = 4; } }
  }
  /** he jerks the film: both arms are joined again, whoever stands where */
  shake() { const P = [[1, 0, 2, 3], [3, 1, 0, 2], [2, 0, 1, 3], [3, 2, 0, 1]], B = this.boss; B.mix = ((B.mix || 0) + 1) % 4; const c = this.cuts; this.cut(P[B.mix].map(f => [f])); this.cuts = c; for (const k of [1, 2]) B.hands[k].s = 0; this.say('shake'); }
}
/** every way to splice n frames; with pairs, also every way to lay one frame over another */
function orders(ids, pairs) { const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); const out = perm(ids.map(i => [i])); if (pairs) for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push(...perm([[ids[i], ids[j]], ...ids.filter(k => k !== ids[i] && k !== ids[j]).map(k => [k])])); return out; }
root.Reel = Reel; root.orders = orders; if (typeof module !== 'undefined') module.exports = { Reel, orders };
})(typeof window !== 'undefined' ? window : globalThis);
