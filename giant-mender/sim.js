// PROTOTYPE - NOT FOR PRODUCTION
// Question: 몸속 신경을 두드리면 거인이 돌아눕고 몸속의 위아래가 뒤집히는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-30
// One room of the giant's body. No drawing and no clock in here: step(input) moves it one sixtieth of a second.
// Everything lives in the screen's frame, where down is always down; when Maru rolls over, the room turns under it.
// Pose k: 0 standing, 1 face down, 2 on her hands, 3 on her back. The room is turned k quarter turns clockwise.
'use strict';
const DT = 1 / 60, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]; // directions: 0 right, 1 down, 2 left, 3 up
const turnCell = (x, y, k, N) => k === 0 ? [x, y] : k === 1 ? [N - 1 - y, x] : k === 2 ? [N - 1 - x, N - 1 - y] : [y, N - 1 - x];
const turnPos = (x, y, k, N) => k === 0 ? [x, y] : k === 1 ? [N - y, x] : k === 2 ? [N - x, N - y] : [y, N - x];
class Room {
  constructor(def, T) {
    this.def = def; this.T = T; const m = def.map, N = this.N = m.length; this.k = def.pose || 0; this.t = 0; this.ev = []; this.turnT = 0; this.turnD = 0; this.done = false; this.hearts = T.warmth; this.beats = 0;
    const cell = this.cell = Array.from({ length: N }, () => new Array(N).fill(0)); // body frame: 0 air, 1 wall, 2 thin ice, 3 thick ice, 4 valve A, 5 valve B
    this.nodes = []; this.sockets = []; this.weights = []; this.spikes = []; this.pads = []; this.foes = []; this.beads = []; this.cup = []; this.button = null; this.door = null; this.twin = null; this.twinDoor = null; this.latched = !def.need;
    const at = (x, y) => (m[y] || '')[x] || '#', B = []; let me = [1, 1], tw = null;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = at(x, y), side = () => { const w = (def.side || {})[x + ',' + y]; if (w != null) return w; for (const d of [1, 3, 2, 0]) if ('#tTAB'.includes(at(x + DX[d], y + DY[d]))) return d; return 1; };
      if (c === '#') cell[y][x] = 1; else if (c === 't') cell[y][x] = 2; else if (c === 'T') cell[y][x] = 3; else if (c === 'A') cell[y][x] = 4; else if (c === 'B') cell[y][x] = 5;
      else if ('0123'.includes(c)) this.nodes.push({ x, y, to: +c, side: side(), hit: 0 }); else if ('aegl'.includes(c)) this.nodes.push({ x, y, act: c, side: side(), hit: 0 });
      else if (c === 'O') this.sockets.push({ x, y, on: 0 }); else if (c === 'W') this.weights.push({ x, y }); else if (c === '^') this.spikes.push({ x, y, side: side() }); else if (c === 'c') this.pads.push({ x, y, side: side(), sq: 0 });
      else if (c === 'm' || c === 'h' || c === 'f') this.foes.push({ kind: c, x, y }); else if (c === '~') B.push([x, y]); else if (c === 'S') { this.cup.push([x, y]); } else if (c === 'b') this.button = { x, y, got: 0 }; else if (c === 'D') this.door = { x, y, open: 0 }; else if (c === 'Y') this.twinDoor = { x, y }; else if (c === '@') me = [x, y]; else if (c === 'y') tw = [x, y];
    }
    const k = this.k, P = (x, y) => turnPos(x + .5, y + .5, k, N); this.turnGrid();
    const body = (x, y, g) => { const p = P(x, y); return { x: p[0], y: p[1], vx: 0, vy: 0, g, face: 1, on: 0, air: 9, buf: 9, w: .31, h: .45, sub: 0, wet: 0 }; };
    this.me = body(me[0], me[1], 1); if (tw) this.twin = body(tw[0], tw[1], -1); this.swing = 0; this.safe = 0; this.hurtT = 0;
    this.weights = this.weights.map(w => { const p = P(w.x, w.y); return { x: p[0], y: p[1], vy: 0, vx: 0, set: 0, roll: 0 }; });
    this.foes = this.foes.map((f, i) => { const p = P(f.x, f.y); return { kind: f.kind, x: p[0], y: p[1], ax: p[0], ay: p[1], vy: 0, dir: i % 2 ? 1 : -1, d: (def.fly || [0])[0], span: (def.fly || [0, 2])[1], ph: i * 1.7, dead: 0, stun: 0 }; });
    for (const [x, y] of B) for (let i = 0; i < 8; i++) { const p = turnPos(x + .18 + (i % 3) * .32 + (i > 5 ? .16 : 0), y + .18 + Math.floor(i / 3) * .32, k, N); this.beads.push({ x: p[0], y: p[1], px: p[0], py: p[1] }); }
    if (!this.sockets.length && !def.need && !this.twin && this.door) this.door.open = 1;
  }
  clone() { const o = Object.create(Room.prototype); Object.assign(o, this); o.ev = []; o.me = { ...this.me }; if (this.twin) o.twin = { ...this.twin }; for (const q of ['nodes', 'sockets', 'weights', 'pads', 'foes', 'beads']) o[q] = this[q].map(v => ({ ...v })); if (this.button) o.button = { ...this.button }; if (this.door) o.door = { ...this.door }; o._h = o._n = null; if (this.held) o.held = new Set(this.held); return o; }
  turnGrid() { const { N, k } = this, g = this.grid = Array.from({ length: N }, () => new Array(N).fill(1)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [a, b] = turnCell(x, y, k, N); g[b][a] = this.cell[y][x]; } const z = this.def.wind || []; this.wind = z.map(([x, y, w, h, d]) => { const a = turnPos(x, y, k, N), b = turnPos(x + w, y + h, k, N); return { x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]), d: (d + k) & 3 }; }); }
  at(o) { const p = turnPos(o.x + .5, o.y + .5, this.k, this.N); return p; } // where a thing fixed in the body is on the screen
  sideOf(o) { return (o.side + this.k) & 3; }
  valveShut(c) { return (c === 4) === (this.beats % 2 === 0); }
  solid(x, y) { const c = x < 0 || y < 0 || x >= this.N || y >= this.N ? 1 : this.grid[y][x]; return c === 0 ? false : c < 4 ? true : this.valveShut(c) ? !(this.held && this.held.has(x + ',' + y)) : false; }
  hitBox(x, y, w, h) { const e = 1e-4; for (let j = Math.floor(y - h + e); j <= Math.floor(y + h - e); j++) for (let i = Math.floor(x - w + e); i <= Math.floor(x + w - e); i++) if (this.solid(i, j)) return true; return false; }
  hitWeight(x, y, w, h, skip) { for (const q of this.weights) if (q !== skip && !q.set && Math.abs(q.x - x) < .45 + w - 1e-4 && Math.abs(q.y - y) < .45 + h - 1e-4) return q; return null; }
  push(n, a, b) { this.ev.push([n, a, b]); }
  // ---- Maru rolls over ----
  roll(to) {
    const d = (to - this.k + 4) & 3; if (!d) { this.push('stay'); return; } const { N } = this, mv = o => { [o.x, o.y] = turnPos(o.x, o.y, d, N); };
    this.k = to; this.turnGrid(); for (const o of [this.me, this.twin].filter(Boolean)) { mv(o); o.vx = o.vy = 0; o.on = 0; o.air = 9; this.unstick(o); }
    for (const w of this.weights) { mv(w); w.vy = w.vx = 0; } for (const f of this.foes) { mv(f); [f.ax, f.ay] = turnPos(f.ax, f.ay, d, N); f.d = (f.d + d) & 3; f.vy = 0; } for (const b of this.beads) { mv(b); b.px = b.x; b.py = b.y; }
    this.turnT = this.T.turn; this.turnD = d; this.safe = Math.max(this.safe, this.T.turn + .1); this.push('roll', to, d);
  }
  unstick(o) { if (!this.hitBox(o.x, o.y, o.w, o.h)) return; for (let r = .05; r < 1.2; r += .05) for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) if (!this.hitBox(o.x + a * r, o.y + b * r, o.w, o.h)) { o.x += a * r; o.y += b * r; return; } }
  hurt(o, why, up) { if (this.safe > 0 || this.done) return; this.hearts--; this.safe = this.T.safe_time; this.hurtT = .4; this.push('hurt', why); if (up) o.vy = -9 * o.g; if (this.hearts <= 0) { this.dead = 1; this.push('dead', why); } }
  breath() { const T = this.T, p = T.breath, r = T.breath_rest, c = this.t % (2 * (p + r)); return c < p ? 1 : c < p + r ? 0 : c < 2 * p + r ? -1 : 0; } // 1 out, -1 in
  breathLeft() { const T = this.T, p = T.breath, r = T.breath_rest, c = this.t % (p + r); return c < p ? 1 - c / p : 0; }
  // ---- One step ----
  step(I) {
    const T = this.T; if (this.done || this.dead) return; if (this.turnT > 0) { this.turnT -= DT; return; } this.t += DT; this.safe -= DT; this.hurtT -= DT;
    if (this.def.beat) { const b = Math.floor(this.t / T.beat); if (b !== this.beats) { this.beats = b; this.held = null; const h = new Set(); for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) { const c = this.grid[y][x]; if (c > 3 && this.valveShut(c)) { const near = o => o && Math.abs(o.x - x - .5) < .5 + (o.w || .45) && Math.abs(o.y - y - .5) < .5 + (o.h || .45); if (near(this.me) || near(this.twin) || this.weights.some(w => !w.set && near(w))) h.add(x + ',' + y); } } if (h.size) this.held = h; this.push('beat'); } if (this.held) for (const q of [...this.held]) { const [x, y] = q.split(',').map(Number), near = o => o && Math.abs(o.x - x - .5) < .5 + (o.w || .45) && Math.abs(o.y - y - .5) < .5 + (o.h || .45); if (!near(this.me) && !near(this.twin) && !this.weights.some(w => !w.set && near(w))) this.held.delete(q); } }
    if (this.def.cough) { const c = this.def.cough, i = Math.floor((this.t - c.first) / c.every), f = (this.t - c.first) / c.every - i; if (this.t > c.first - c.warn && f > 1 - c.warn / c.every && this.warned !== i) { this.warned = i; this.push('coughwarn', c.seq[(i + 1) % c.seq.length]); } if (this.t >= c.first && this.coughed !== i) { this.coughed = i; this.push('cough'); this.roll(c.seq[i % c.seq.length]); return; } }
    this.walker(this.me, I); if (this.twin) this.walker(this.twin, I);
    if (I.hit && this.swing <= 0) { this.swing = T.swing; this.struck = 0; this.push('swing'); } if (this.swing > 0) { this.swing -= DT; if (!this.struck && this.swing < T.swing * .62) { this.struck = 1; if (this.strike()) return; } }
    this.stepWeights(); this.stepFoes(); if (this.beads.length) this.stepBeads(); this.touch(); for (const p of this.pads) p.sq = Math.max(0, p.sq - DT); for (const n of this.nodes) n.hit = Math.max(0, n.hit - DT);
  }
  walker(o, I) {
    const T = this.T, dir = (I.right ? 1 : 0) - (I.left ? 1 : 0), stun = this.hurtT > .15; if (dir) o.face = dir; let want = stun ? 0 : dir * T.walk, g = T.gravity;
    let wx = 0, wy = null; if (this.wind.length) { const b = this.breath(); if (b) for (const z of this.wind) if (o.x > z.x0 && o.x < z.x1 && o.y > z.y0 && o.y < z.y1) { const d = b > 0 ? z.d : (z.d + 2) & 3; if (DX[d]) wx = DX[d] * T.wind; else wy = DY[d] * T.wind; } } o.blown = wy != null || wx ? 1 : 0;
    let sub = 0; if (this.beads.length) { let n = 0; for (const b of this.beads) if (Math.abs(b.x - o.x) < .8 && b.y - o.y < .75 && b.y - o.y > -.55) n++; sub = Math.min(1, n / 17); } o.sub += (sub - o.sub) * .3; const wet = o.sub > .28;
    if (wx && !o.on) want = dir * T.walk * .6 + wx; else if (wx) want += wx * .72; if (wet) want *= .7;
    o.vx += (want - o.vx) * Math.min(1, T.grip * (o.on ? 1 : .75) * DT); if (I.jumpHit) o.buf = 0; else o.buf += DT; o.air += DT;
    if (wet) { const k = Math.max(0, o.sub - .1); o.vy -= o.g * g * T.bead_lift * k * DT; o.vy *= 1 - 3.2 * o.sub * DT; if (o.buf < T.buffer && !stun) { o.vy = -o.g * T.swim; o.buf = 9; o.air = 9; this.push('swim'); } }
    else if (o.buf < T.buffer && o.air < T.coyote && !stun) { o.vy = -o.g * Math.sqrt(2 * g * T.jump); o.buf = 9; o.air = 9; o.cut = 1; this.push('jump'); }
    if (o.cut && !I.jump && o.vy * o.g < 0 && !wet) { o.vy *= .55; o.cut = 0; }
    if (wy != null) { const t = wy, a = g * 2.1 * DT; o.vy += o.g * g * DT * (t * o.g < 0 ? .0 : .6); o.vy += Math.max(-a, Math.min(a, t - o.vy)); } else o.vy += o.g * g * DT * (Math.abs(o.vy) < 1.6 && I.jump ? .62 : 1);
    const mx = T.fall_max; o.vy = Math.max(-mx * 1.3, Math.min(mx * 1.3, o.vy)); if (o.vy * o.g > mx) o.vy = mx * o.g;
    // across, then down, in small bites
    let dx = o.vx * DT, x = o.x + dx; if (dx) { const w = this.hitWeight(x, o.y, o.w, o.h - .04); if (w && !this.hitWeight(o.x, o.y, o.w, o.h - .04)) { const s = Math.sign(dx); if (o.on && this.restsW(w) && dir === s) { w.shove = s; } x = w.x - s * (.45 + o.w); } if (this.hitBox(x, o.y, o.w, o.h)) { x = dx > 0 ? Math.floor(x + o.w) - o.w : Math.ceil(x - o.w) + o.w; if (this.hitBox(x, o.y, o.w, o.h)) x = o.x; o.vx = 0; } o.x = x; }
    const vy0 = o.vy, dy = o.vy * DT; let y = o.y + dy, hit = this.hitBox(o.x, y, o.w, o.h), w = null; if (hit) { y = dy > 0 ? Math.floor(y + o.h) - o.h : Math.ceil(y - o.h) + o.h; if (this.hitBox(o.x, y, o.w, o.h)) y = o.y; }
    w = this.hitWeight(o.x, y, o.w, o.h); if (w && !this.hitWeight(o.x, o.y, o.w, o.h)) { y = dy > 0 ? w.y - .45 - o.h : w.y + .45 + o.h; hit = true; }
    o.y = y; const was = o.on; o.on = 0; if (hit) { if (vy0 * o.g > 0) { o.on = 1; o.air = 0; if (!was && vy0 * o.g > 5) this.push('land', vy0); } o.vy = 0; }
    for (const p of this.pads) { if (this.sideOf(p) !== (o.g > 0 ? 1 : 3)) continue; const [px, py] = this.at(p); if (Math.abs(o.x - px) < .62 && Math.abs(o.y - py) < .5 && vy0 * o.g > 1.5) { o.vy = -o.g * Math.sqrt(2 * g * T.bounce); o.on = 0; o.air = 9; o.cut = 0; p.sq = .22; this.push('bounce'); } }
  }
  restsW(w) { return this.hitBox(w.x, w.y + .02, .45, .45) || this.hitWeight(w.x, w.y + .02, .45, .45, w); }
  strike() {
    const T = this.T, m = this.me, near = (x, y, r = T.reach) => Math.abs(x - m.x) < r && Math.abs(y - m.y) < r; let any = 0;
    for (const f of this.foes) if (!f.dead && near(f.x, f.y, T.reach + .15)) { any = 1; if (f.kind === 'h') { f.dir = Math.sign(f.x - m.x) || 1; f.stun = .5; this.push('tink'); } else { f.dead = .01; this.push('pop', f.x, f.y); } }
    let best = null, bd = 9; for (const n of this.nodes) { const [x, y] = this.at(n); if (near(x, y)) { const d = Math.hypot(x - m.x - m.face * .3, y - m.y); if (d < bd) { bd = d; best = n; } } }
    if (best) { best.hit = .3; if (best.act) { this.push('act', best.act); return false; } this.push('nerve', best.to); this.roll(best.to); return this.turnT > 0; }
    let ice = null, id = 9; for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) if (this.grid[y][x] === 2 && near(x + .5, y + .5, T.reach + .1)) { const d = Math.hypot(x + .5 - m.x - m.face * .5, y + .5 - m.y); if (d < id) { id = d; ice = [x, y]; } }
    if (ice) { this.breakIce(...ice); any = 1; } if (!any) this.push('whiff'); return false;
  }
  breakIce(x, y) { const [a, b] = turnCell(x, y, (4 - this.k) & 3, this.N); this.cell = this.cell.map(r => r.slice()); this.grid = this.grid.map(r => r.slice()); this.cell[b][a] = 0; this.grid[y][x] = 0; this.push('ice', x + .5, y + .5); }
  stepWeights() {
    const T = this.T; for (const w of this.weights) {
      if (w.set) continue; const s = w.shove || 0; w.shove = 0; const c = Math.floor(w.x) + .5, rest = this.restsW(w);
      if (s && rest) { const nx = w.x + s * T.push * DT; if (!this.hitBox(nx, w.y, .45, .44) && !this.hitWeight(nx, w.y, .45, .44, w)) { w.x = nx; w.roll += s * T.push * DT; w.pushed = s; } } else if (Math.abs(w.x - c) > .004) { const g = (w.pushed && rest ? (w.pushed > 0 ? Math.ceil(w.x - .5) : Math.floor(w.x - .5)) + .5 : c); let nx = w.x + Math.max(-2.4 * DT, Math.min(2.4 * DT, g - w.x)); if (this.hitBox(nx, w.y, .45, .44)) { nx = w.x; w.pushed = 0; } w.roll += nx - w.x; w.x = nx; if (Math.abs(w.x - g) < .01) { w.x = g; w.pushed = 0; } }
      if (!rest || w.vy) { w.vy = Math.min(T.fall_max, w.vy + T.gravity * DT); let y = w.y + w.vy * DT; if (this.hitBox(w.x, y, .45, .45)) { const cy = Math.floor(y + .45), v = w.vy; y = cy - .45; let broke = 0; if (v > 4.5) for (let x = Math.floor(w.x - .44); x <= Math.floor(w.x + .44); x++) if (cy < this.N && (this.grid[cy][x] === 2 || this.grid[cy][x] === 3)) { this.breakIce(x, cy); broke = 1; } w.vy = broke ? v * .7 : 0; if (!broke && v > 3) this.push('clang', v); } else { const q = this.hitWeight(w.x, y, .45, .45, w); if (q && q.y > w.y) { y = q.y - .9; if (w.vy > 3) this.push('clang', w.vy); w.vy = 0; } } w.y = y; }
      for (const f of this.foes) if (!f.dead && w.vy > 3 && Math.abs(f.x - w.x) < .7 && Math.abs(f.y - w.y) < .75) { f.dead = .01; this.push('pop', f.x, f.y); }
      for (const q of this.sockets) { const [x, y] = this.at(q); if (!q.on && Math.abs(w.x - x) < .3 && Math.abs(w.y - y) < .34) { q.on = 1; w.set = 1; w.x = x; w.y = y; this.push('socket', x, y); } }
    }
    this.weights = this.weights.filter(w => !w.set);
  }
  stepFoes() {
    const T = this.T, m = this.me; for (const f of this.foes) {
      if (f.dead) { f.dead += DT; continue; } f.ph += DT; f.stun -= DT;
      if (f.kind === 'f') { const a = Math.sin(f.ph * T.flake_speed) * f.span, d = f.d; f.x = f.ax + DX[d] * a; f.y = f.ay + DY[d] * a; f.dir = Math.sign(m.x - f.x) || 1; }
      else { const v = (f.kind === 'h' ? T.hog_speed : T.mite_speed) * f.dir, w = .36, h = f.kind === 'h' ? .42 : .3; f.vy = Math.min(T.fall_max, f.vy + T.gravity * DT); let y = f.y + f.vy * DT; const on = this.hitBox(f.x, y, w, h) || this.hitWeight(f.x, y, w, h); if (on) { y = Math.floor(y + h) - h; if (this.hitBox(f.x, y, w, h)) y = f.y; f.vy = 0; } f.y = y;
        if (on && f.stun < 0) { const nx = f.x + v * DT; if (this.hitBox(nx, f.y - .02, w, h - .02) || this.hitWeight(nx, f.y, w, h - .05) || (f.kind === 'm' && !this.solid(Math.floor(nx + f.dir * w), Math.floor(f.y + h + .1)))) f.dir *= -1; else f.x = nx; } }
      for (const o of [m, this.twin]) if (o && f.stun < 0 && Math.abs(o.x - f.x) < o.w + .26 && Math.abs(o.y - f.y) < o.h + .22) { if (this.safe <= 0) o.vx = Math.sign(o.x - f.x || 1) * 7; this.hurt(o, f.kind, 0); }
    } this.foes = this.foes.filter(f => !(f.dead > .5));
  }
  stepBeads() {
    const B = this.beads, r = .165, D = r * 2, g = 26 * DT * DT, m = this.me, n = B.length, C = .35, W = Math.ceil(this.N / C) + 2; let mv = 0;
    for (const b of B) { let vx = (b.x - b.px) * .985, vy = (b.y - b.py) * .985 + g; const s = Math.hypot(vx, vy); if (s > .2) { vx *= .2 / s; vy *= .2 / s; } b.px = b.x; b.py = b.y; b.x += vx; b.y += vy; }
    const head = this._h && this._h.length === W * W ? this._h : (this._h = new Int32Array(W * W)), next = this._n && this._n.length === n ? this._n : (this._n = new Int32Array(n));
    for (let it = 0; it < 3; it++) {
      head.fill(-1); for (let i = 0; i < n; i++) { const c = Math.max(0, Math.min(W - 1, (B[i].x / C | 0))) + W * Math.max(0, Math.min(W - 1, (B[i].y / C | 0))); next[i] = head[c]; head[c] = i; }
      for (let i = 0; i < n; i++) { const a = B[i], cx = a.x / C | 0, cy = a.y / C | 0; for (let v = cy - 1; v <= cy + 1; v++) for (let u = cx - 1; u <= cx + 1; u++) { if (u < 0 || v < 0 || u >= W || v >= W) continue; for (let j = head[u + W * v]; j >= 0; j = next[j]) if (j > i) { const b = B[j], dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy; if (q < D * D && q > 1e-9) { const l = Math.sqrt(q), p = (D - l) / l * .5; a.x -= dx * p; a.y -= dy * p; b.x += dx * p; b.y += dy * p; } else if (q <= 1e-9) { a.x -= .01; b.x += .01; } } } }
      for (const o of [m, ...this.weights]) { const R = o === m ? .36 + r : .45 + r; for (const b of B) { const dx = b.x - o.x, dy = b.y - o.y, q = dx * dx + dy * dy; if (q < R * R) { const l = Math.sqrt(q) || .01, p = (R - l) / l * (o === m ? .6 : 1); b.x += dx * p; b.y += dy * p; } } }
      for (const b of B) this.beadWall(b, r);
    }
    for (const b of B) mv += Math.abs(b.x - b.px) + Math.abs(b.y - b.py); this.flow = mv / n;
    if (!this.latched && this.cup.length) { let c = 0; const cells = new Set(this.cup.map(([x, y]) => turnCell(x, y, this.k, this.N).join())); for (const b of B) if (cells.has(Math.floor(b.x) + ',' + Math.floor(b.y))) c++; this.cupN = c; this.cupT = c >= this.def.need ? (this.cupT || 0) + DT : 0; if (this.cupT > .5) { this.latched = 1; this.push('scale'); } }
  }
  beadWall(b, r) {
    const X = Math.floor(b.x), Y = Math.floor(b.y); if (this.solid(X, Y)) { let best = null, bd = 9; for (let d = 0; d < 4; d++) if (!this.solid(X + DX[d], Y + DY[d])) { const q = d === 0 ? X + 1 - b.x : d === 2 ? b.x - X : d === 1 ? Y + 1 - b.y : b.y - Y; if (q < bd) { bd = q; best = d; } } if (best != null) { b.x += DX[best] * (bd + r); b.y += DY[best] * (bd + r); } else { b.x = b.px; b.y = b.py; } return; }
    const fx = b.x - X, fy = b.y - Y; if (fx < r && this.solid(X - 1, Y)) b.x = X + r; else if (fx > 1 - r && this.solid(X + 1, Y)) b.x = X + 1 - r; if (fy < r && this.solid(X, Y - 1)) b.y = Y + r; else if (fy > 1 - r && this.solid(X, Y + 1)) { b.y = Y + 1 - r; b.px += (b.x - b.px) * .08; }
  }
  touch() {
    const m = this.me, near = (o, q, r) => { const [x, y] = this.at(q); return Math.abs(o.x - x) < r && Math.abs(o.y - y) < r; };
    if (this.button && !this.button.got && near(m, this.button, .75)) { this.button.got = 1; this.push('button'); }
    for (const s of this.spikes) for (const o of [m, this.twin]) if (o) { const [x, y] = this.at(s), d = this.sideOf(s), ex = DX[d] * .22, ey = DY[d] * .22; if (Math.abs(o.x - x - ex) < (DX[d] ? .28 : .36) + o.w && Math.abs(o.y - y - ey) < (DY[d] ? .28 : .36) + o.h - .12) this.hurt(o, 'ice', d === (o.g > 0 ? 1 : 3)); }
    if (this.door) { const ok = this.sockets.every(s => s.on) && this.latched && (!this.twin || (this.twinDoor && near(this.twin, this.twinDoor, .7))); if (ok && !this.door.open) { this.door.open = 1; this.push('door'); } else if (!ok && this.twin) this.door.open = 0; if (this.door.open && near(m, this.door, .62) && !this.def.stay) { this.done = true; this.push('exit'); } }
  }
}
globalThis.Room = Room; globalThis.turnCell = turnCell; globalThis.turnPos = turnPos;
