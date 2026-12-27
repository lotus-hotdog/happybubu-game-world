// PROTOTYPE - NOT FOR PRODUCTION
// Question: 발차기를 아끼고 물살을 타는 것만으로 한 숨의 욕심 싸움이 재미있는가?
// Date: 2026-12-27
// The game: breath is spent by kicking, not by the clock, and the streams carry for free.
'use strict';
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }); // live: tune.kick_speed is CONFIG.kick_speed.value
const STEP = 1 / 60;
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 }; // a check may inject one
const CHEAP = params.get('render') === 'cheap';
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = '"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
const WORLD = 1500, R = 22; // the sea's width, the diver's radius
const { C, gouge, shape } = ART, $ = id => document.getElementById(id);
const cube = (x, y) => Math.cbrt(Math.abs(x) ** 3 + Math.abs(y) ** 3); // rocks are blocks with round corners, not eggs
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u;
let seed, runs = 0;
function rng() { // mulberry32; every gameplay random call reads this, never Math.random
  seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const events = []; const log = (k, v) => { events.push({ t: +state.t.toFixed(2), k, v }); if (events.length > 400) events.shift(); };

// ---- Screen: fills the window; the world shows at least 520 across and 720 down ------------
const canvas = $('game'), ctx = canvas.getContext('2d');
let CW, CH, K, VW, VH, DPR, grainPat;
function fit() {
  CW = innerWidth; CH = innerHeight; DPR = CHEAP ? 1 : Math.min(2, devicePixelRatio || 1); K = Math.min(CH / 720, CW / 520); VW = CW / K; VH = CH / K;
  canvas.width = Math.round(CW * DPR); canvas.height = Math.round(CH * DPR); canvas.style.width = CW + 'px'; canvas.style.height = CH + 'px';
  if (state) { aimCamera(1); }
}
addEventListener('resize', fit);

// ---- Input ---------------------------------------------------------------------------------
const down = new Set(), hit = new Set(), pressed = c => hit.has(c);
const ptr = { id: null, x: 0, y: 0, q: [] };
addEventListener('keydown', e => {
  SND.start(); if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'Space' || e.code.startsWith('Arrow') || (e.code === 'Enter' && document.activeElement?.tagName === 'BUTTON')) e.preventDefault();
});
addEventListener('keyup', e => { down.delete(e.code); if (e.code === 'Space') e.preventDefault(); });
canvas.addEventListener('pointerdown', e => { SND.start(); if (e.button > 0 || ptr.id !== null) return; ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.q.push('down'); try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('pointermove', e => { if (ptr.id === null || e.pointerId === ptr.id) { ptr.x = e.clientX; ptr.y = e.clientY; } });
canvas.addEventListener('pointerup', e => { if (e.pointerId === ptr.id) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.id = null; ptr.q.push('up'); } });
canvas.addEventListener('pointercancel', () => { ptr.id = null; ptr.q.push('cancel'); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => down.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden && scene === 'play') go('pause'); });

// ---- The place ------------------------------------------------------------------------------
let LV = null; // the built level: pictures and stream samples, never in state
const wallL = y => 34 + Math.sin(y * .0062) * 16 + Math.sin(y * .021) * 7, wallR = y => WORLD - 34 - Math.sin(y * .0055 + 1) * 16 - Math.sin(y * .024) * 7;
const floorY = (x, d) => d - 14 - Math.sin(x * .0068 + d) * 15 - Math.sin(x * .021) * 6;
function buildStream(s) { // a smooth line through the points, sampled every `gap`
  const P = s.p, raw = [], q = i => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 40; j++) {
    const u = j / 40, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
    raw.push([f(0), f(1)]);
  }
  raw.push(P[P.length - 1]);
  const gap = 22, o = { w: s.w, v: s.v, gap, x: [], y: [], tx: [], ty: [], len: 0 }; let left = 0;
  for (let i = 1; i < raw.length; i++) { const dx = raw[i][0] - raw[i - 1][0], dy = raw[i][1] - raw[i - 1][1], l = Math.hypot(dx, dy) || 1; let at = left; while (at < l) { o.x.push(raw[i - 1][0] + dx * at / l); o.y.push(raw[i - 1][1] + dy * at / l); at += gap; } left = at - l; }
  const n = o.x.length; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = o.x[b] - o.x[a], dy = o.y[b] - o.y[a], l = Math.hypot(dx, dy) || 1; o.tx.push(dx / l); o.ty.push(dy / l); }
  o.len = (n - 1) * gap; return o;
}
function flow(x, y) { // the water's own speed here: along the stream, with a little pull to its middle
  let bx = 0, by = 0, best = 0;
  for (const s of LV.streams) {
    let m = 1e9, k = 0; for (let i = 0; i < s.x.length; i++) { const d = (s.x[i] - x) ** 2 + (s.y[i] - y) ** 2; if (d < m) { m = d; k = i; } }
    const d = Math.sqrt(m); if (d >= s.w) continue;
    const f = Math.min(1, 1.5 * (1 - (d / s.w) ** 2)); if (f > best) { best = f; bx = s.tx[k] * s.v * f + (s.x[k] - x) * .55; by = s.ty[k] * s.v * f + (s.y[k] - y) * .55; }
  }
  return { x: bx, y: by, f: best };
}
function loadLevel(n) {
  const L = LEVELS[n], D = L.depth, art = CHEAP ? 1 : 1.6;
  LV = { D, streams: L.streams.map(buildStream), rocks: L.rocks.map((r, i) => ({ cx: r[0], cy: r[1], rx: r[2], ry: r[3], pic: ART.rock(r[2], r[3], n * 100 + i * 17 + 3, undefined, undefined, art) })), kelp: [], fish: [], crags: [] };
  for (let i = 0; i < 24; i++) { const x = 60 + i * 60 + ART.h(i + n * 50) * 34; LV.kelp.push([x, floorY(x, D) + 6, 70 + ART.h(i + 7) * 90, i]); }
  LV.rocks.forEach((r, i) => { for (const u of [-.55, .3, .62]) if (ART.h(i * 9 + u * 100 | 0) > .35) LV.kelp.push([r.cx + r.rx * u, r.cy - r.ry * Math.cbrt(1 - Math.abs(u) ** 3) + 8, 38 + ART.h(i + 3) * 42, i + u * 10]); });
  for (let i = 0; i < 9; i++) LV.fish.push([ART.h(i + n) * WORLD, 160 + ART.h(i + 20 + n) * (D - 260), 24 + ART.h(i) * 26, i % 2 ? 1 : -1, 2 + (ART.h(i + 5) * 4 | 0)]);
  for (let i = 0; i < 9; i++) LV.crags.push([i * 230 - 200 + ART.h(i + 31) * 90, 260 + ART.h(i + 44) * D * .62, 90 + ART.h(i) * 90, 50 + ART.h(i + 9) * 70]);
  LV.cragPic = [0, 1].map(i => ART.rock(150, 95, 900 + i, '#2a6872', '#3a7f86', 1, '#32747c'));
  const s = state; s.level = n; s.quota = tune['quota' + (n + 1)]; s.time = s.tide = tune['tide' + (n + 1)]; s.got = 0; s.black = 0;
  s.items = L.items.map(([k, on, at]) => { // the place shifts a little with the run
    let x, y, rot = 0;
    if (on === 'f') { x = at + (rng() - .5) * 70; y = floorY(x, D) - (k === 'octopus' ? 4 : 15); }
    else { const r = L.rocks[on], a = (at + (rng() - .5) * 16) * Math.PI / 180, e = k === 'sora' ? 15 : 12; const q = cube(Math.cos(a), Math.sin(a)), ca = Math.cos(a) / q, sa = Math.sin(a) / q; x = r[0] + ca * (r[2] + e); y = r[1] + sa * (r[3] + e); rot = Math.atan2(sa * Math.abs(sa) / r[3], ca * Math.abs(ca) / r[2]) + Math.PI / 2; }
    return { k, x, y, rot, ph: rng() * 6, on: true, back: 0, pry: 0, out: 1 };
  });
  s.jellies = L.jellies.map(([x, y, a]) => ({ x0: x, y0: y, x, y, a, ph: rng() * 6 }));
  s.morays = L.morays.map(([ri, deg]) => { const r = L.rocks[ri], d = deg ? -1 : 1; return { x: r[0] + d * (r[2] - 5), y: r[1], d, st: 'hide', q: 0, out: 6 }; });
  s.nets = L.nets.map(([x, y, w, h]) => ({ x, y, w, h, torn: 0, left: tune.net_kicks }));
  Object.assign(s.me, { x: 480, y: 0, vx: 0, vy: 0, ang: .1, face: 1, breath: tune.breath_max, long: false, surf: true, deep: 0, crouch: 0, snap: 0, hurt: 0, safe: 0, pry: 0, caught: -1 });
  s.bag = []; s.charge = -1; s.whistle = -1; s.float = 598; s.phase = 'dive'; s.phaseT = 0; bits.length = 0; aimCamera(1); say(`${['첫', '둘째', '셋째'][n]} 물때 · ${L.name}`, `망사리에 담아 몫 ${s.quota} 채우기`);
}
let scene, state;
function reset() {
  seed = (Number(params.get('seed')) || CONFIG.seed) + runs * 101; runs++;
  state = { t: 0, score: 0, level: 0, quota: 0, got: 0, time: 0, tide: 0, black: 0, dives: 0, kicks: 0, bestHaul: 0, count: { sora: 0, abalone: 0, octopus: 0 }, longs: 0, won: false, why: '',
    learn: { kick: 0, ride: 0, pick: 0, pry: 0, up: 0, beat: 0 }, items: [], jellies: [], morays: [], nets: [], bag: [], charge: -1, aim: { x: 0, y: 1 }, whistle: -1, whistleGood: 0, float: 400, phase: 'dive', phaseT: 0, cool: 0,
    me: { x: 480, y: 0, vx: 0, vy: 0 }, stream: 0, warnT: 0 };
  events.length = 0; loadLevel(clamp(Number(params.get('level')) || 0, 0, 2));
}

// ---- Bits that only show: cuts of water, bubbles, words -----------------------------------------
const bits = []; let bitN = 0, shake = 0, banner = null;
const vr = () => ART.h(bitN++ % 50000);
function bubbles(x, y, n, sp = 50) { for (let i = 0; i < n; i++) bits.push({ k: 'b', x: x + (vr() - .5) * 26, y: y + (vr() - .5) * 20, vx: (vr() - .5) * sp, vy: -30 - vr() * 50, r: 2.5 + vr() * 5, t: 0, d: .9 + vr() * .9 }); }
function burst(x, y, n, col, sp = 220) { for (let i = 0; i < n; i++) { const a = vr() * 6.3, s = sp * (.4 + vr() * .8); bits.push({ k: 'g', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a, col, r: 12 + vr() * 14, t: 0, d: .3 + vr() * .3 }); } }
function word(x, y, s, col = C.paper, size = 24) { bits.push({ k: 'w', x, y, vx: 0, vy: -46, s, col, r: size, t: 0, d: 1.25 }); }
function say(a, b, d = 2.2) { banner = { a, b, t: 0, d }; }
function stepBits(dt) {
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t >= b.d || (b.k === 'b' && b.y < 4)) { bits.splice(i, 1); continue; }
    if (b.k === 'f') { const u = b.t / b.d; b.x = lerp(b.x0, state.float, u); b.y = lerp(b.y0, 12, u) - Math.sin(u * 3.14) * 90; continue; }
    b.x += b.vx * dt; b.y += b.vy * dt; if (b.k === 'g') { b.vx *= .92; b.vy *= .92; } }
  shake = Math.max(0, shake - dt * 3); if (banner && (banner.t += dt) > banner.d) banner = null;
}

// ---- Camera ----------------------------------------------------------------------------------
const cam = { x: 0, y: 0 };
function aimCamera(k) {
  const m = state.me, tall = VH > VW; let x, y;
  if (scene === 'play' || scene === 'pause' || scene === undefined) { x = m.x + m.vx * .32 - VW / 2; y = m.y + m.vy * .34 - VH * (m.y < 60 ? .4 : .5); }
  else if (tall) { x = m.x - VW * .46; y = -VH * .2; } else { x = m.x - VW * .76; y = -VH * .4; }
  x = VW >= WORLD ? (WORLD - VW) / 2 : clamp(x, 0, WORLD - VW); if (scene !== 'play' && scene !== 'pause' && scene !== undefined) x = m.x - VW * (tall ? .5 : .76);
  y = clamp(y, -VH * .4, LV.D + (tall ? 130 : 46) - VH);
  cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k;
}

// ---- The dive ----------------------------------------------------------------------------------
const VAL = k => tune[k + '_value'], WGT = k => tune[k + '_weight'];
const weight = () => state.bag.reduce((a, k) => a + WGT(k), 0), worth = () => state.bag.reduce((a, k) => a + VAL(k), 0);
const mult = v => v >= tune.bonus2_at ? tune.bonus2 : v >= tune.bonus1_at ? tune.bonus1 : 1;
const power = () => clamp(tune.kick_min + (1 - tune.kick_min) * state.charge / tune.charge_time, 0, 1);
const kickCost = p => tune.breath_kick * p ** tune.breath_kick_pow;
function lose(n, x, y) { const m = state.me; m.breath = Math.max(0, m.breath - n); word(x, y, `숨 -${n}`, '#ff8f8f', 25); }
function kick() {
  const s = state, m = s.me, p = power(), a = { ...s.aim }; s.charge = -1; s.cool = tune.kick_gap;
  if (m.surf && a.y < .12) { a.y = 0; a.x = Math.sign(a.x || m.face); }
  if (!m.surf) m.breath = Math.max(0, m.breath - kickCost(p));
  s.kicks++; s.learn.kick++; m.snap = 1; m.pry = 0;
  if (m.caught >= 0) { const n = s.nets[m.caught]; n.left--; SND.fx.snag(); burst(m.x, m.y, 6, C.danger); shake = .3;
    if (n.left > 0) return; n.torn = 1; m.caught = -1; m.safe = 1; SND.fx.rip(); word(m.x, m.y - 50, '그물이 찢어졌다!'); log('torn'); }
  const v = tune.kick_speed * p; m.vx = m.vx * .35 + a.x * v; m.vy = m.vy * .35 + a.y * v;
  if (m.surf && a.y > 0) { m.surf = false; m.y = Math.max(m.y, 8); s.dives++; m.deep = 0; burst(m.x, 6, 8, C.paper, 160); }
  SND.fx.kick(p); bubbles(m.x - a.x * 46, m.y - a.y * 46, 3 + p * 5 | 0); log('kick', +p.toFixed(2));
}
function take(it) {
  const s = state; it.on = false; it.back = tune.respawn; it.pry = 0; s.bag.push(it.k); s.learn.pick++; if (it.k === 'abalone') s.learn.pry++;
  SND.fx[it.k === 'abalone' ? 'pop' : 'pick'](s.bag.length - 1); burst(it.x, it.y, 9, C.gold); word(it.x, it.y - 34, `${{ sora: '소라', abalone: '전복', octopus: '문어' }[it.k]} +${VAL(it.k)}`, C.gold); log('take', it.k);
  const w = worth(); if (w >= tune.bonus1_at && w - VAL(it.k) < tune.bonus1_at) word(s.me.x, s.me.y - 76, `한 숨 값 ${tune.bonus1}배!`, C.paper, 27); if (w >= tune.bonus2_at && w - VAL(it.k) < tune.bonus2_at) word(s.me.x, s.me.y - 76, `한 숨 값 ${tune.bonus2}배!`, C.paper, 30);
}
function dropOne() { // the heaviest goes first
  const s = state; if (!s.bag.length || s.phase !== 'dive' || s.me.surf) return; let k = 0; s.bag.forEach((b, i) => { if (WGT(b) > WGT(s.bag[k])) k = i; });
  const it = s.bag.splice(k, 1)[0]; bits.push({ k: 'd', it, x: s.me.x, y: s.me.y + 20, vx: 0, vy: 110, t: 0, d: 1.2, r: 1 }); SND.fx.drop(); log('drop', it);
}
function hitBy(cost, dx, dy, loseOne) {
  const s = state, m = s.me, l = Math.hypot(dx, dy) || 1; lose(cost, m.x, m.y - 48); m.vx = dx / l * 330; m.vy = dy / l * 330; m.safe = 1.5; m.hurt = 1; s.charge = -1; m.pry = 0; shake = .8; burst(m.x, m.y, 12, C.danger); bubbles(m.x, m.y, 9, 120);
  if (loseOne) dropOne();
}
function surfaced() {
  const s = state, m = s.me; m.surf = true; m.y = 0; m.vy = 0; m.pry = 0; s.charge = -1; burst(m.x, 0, 12, C.paper, 230); SND.fx.surface();
  if (s.bag.length) {
    const w = worth(), k = mult(w), gain = Math.round(w * k); s.got += gain; s.score += gain; s.bestHaul = Math.max(s.bestHaul, gain); s.learn.up++;
    s.bag.forEach((b, i) => { s.count[b]++; bits.push({ k: 'f', it: b, x0: m.x, y0: m.y, x: m.x, y: m.y, t: -i * .07, d: .5, r: 1 }); SND.fx.deposit(i); }); s.bag = [];
    word(m.x, -66, k > 1 ? `${w} × ${k} = +${gain}` : `+${gain}`, C.ink, 34); log('deposit', gain);
  }
  if (s.got >= s.quota) { const b = Math.round(s.time * tune.time_bonus); s.score += b; s.phase = 'clear'; s.phaseT = 0; s.whistle = -1; SND.fx.clear(); say('몫을 다 채웠다!', b ? `남은 물때 +${b}점` : '', 2.4); log('clear', s.level); return; }
  if (m.deep > 130) s.whistle = 0;
}
function whistleHit() {
  const s = state, u = s.whistle / tune.whistle_time, good = u >= tune.whistle_from && u <= tune.whistle_to; s.whistle = -1; s.whistleGood = good ? 1 : 0; SND.fx.whistle(good); log('whistle', good);
  if (good) { s.me.breath = tune.breath_long; s.me.long = true; s.longs++; s.learn.beat++; word(s.me.x, -104, '호오이! 긴 숨', C.ink, 30); burst(s.me.x + 30, -20, 12, C.gold, 200); } else word(s.me.x, -104, '숨이 엇갈렸다', C.ink, 24);
}
function finish(won, why) { state.won = won; state.why = why; if (won) SND.fx.win(); else SND.fx.lose(); showEnd(); go(won ? 'results' : 'over'); }

function stepPlay(dt) {
  const s = state, m = s.me; s.t += dt; s.phaseT += dt; stepBits(dt); m.snap = Math.max(0, m.snap - dt * 2.6); m.hurt = Math.max(0, m.hurt - dt * 1.6); m.safe = Math.max(0, m.safe - dt);
  s.float += clamp((m.surf ? m.x + m.face * 118 : s.float) - s.float, -170 * dt, 170 * dt);
  // the sea's own life goes on in every phase
  for (const j of s.jellies) { j.x = j.x0 + Math.sin(s.t * .42 + j.ph) * j.a; j.y = j.y0 + Math.sin(s.t * .8 + j.ph * 2) * j.a * .7; }
  for (const it of s.items) {
    if (!it.on) { it.back -= dt; if (it.back <= 0 && Math.hypot(it.x - m.x, it.y - m.y) > 420) it.on = true; continue; }
    if (it.k === 'octopus') { const T = tune.octopus_out + tune.octopus_in, q = (s.t + it.ph) % T; it.out = clamp(Math.min(q / .35, (tune.octopus_out - q) / .35), 0, 1); }
  }
  if (s.phase === 'clear') { m.crouch = 0; if (s.phaseT > 2.5) { if (s.level < LEVELS.length - 1) loadLevel(s.level + 1); else finish(true, ''); } aimCamera(.06); return; }
  if (s.phase === 'black') {
    m.vx *= .97; m.vy = lerp(m.vy, -20, .03); m.x += m.vx * dt; m.y = Math.max(20, m.y + m.vy * dt); m.limp = 1; aimCamera(.06);
    if (s.phaseT > 2.3) { m.limp = 0; if (s.black >= tune.blackouts) { finish(false, '물숨을 두 번 먹었어요. 오늘 바다는 여기까지.'); return; }
      Object.assign(m, { y: 0, vx: 0, vy: 0, surf: true, breath: tune.breath_max, long: false, ang: 0, caught: -1, safe: 2, deep: 0 }); s.float = m.x + 118; s.phase = 'dive'; s.phaseT = 0; cam.y = -VH * .4; say('다시 숨을 고르고', '한 번 더 물숨이면 끝나요'); }
    return;
  }
  s.time = Math.max(0, s.time - dt); if (s.time < 10 && Math.floor(s.time) !== Math.floor(s.time + dt)) SND.fx.tick();
  if (s.time <= 0) { finish(false, `물때가 지났어요. 몫까지 ${s.quota - s.got} 남았어요.`); return; }

  // the kick: hold to gather, let go to go
  const ax = (down.has('ArrowRight') || down.has('KeyD') ? 1 : 0) - (down.has('ArrowLeft') || down.has('KeyA') ? 1 : 0), ay = (down.has('ArrowDown') || down.has('KeyS') ? 1 : 0) - (down.has('ArrowUp') || down.has('KeyW') ? 1 : 0);
  if (ax || ay) { const l = Math.hypot(ax, ay); s.aim = { x: ax / l, y: ay / l }; }
  let rel = false; s.cool = Math.max(0, s.cool - dt);
  const begin = by => { if (s.whistle >= 0) { whistleHit(); return; } s.charge = 0; s.by = by; };
  if (pressed('Space')) begin('key');
  for (const q of ptr.q) { if (q === 'down') begin('ptr'); else if (s.charge >= 0 && s.by === 'ptr') { if (q === 'up') rel = true; else s.charge = -1; } } ptr.q.length = 0;
  if (s.charge >= 0) {
    if (s.by === 'ptr') { const dx = ptr.x / K + cam.x - m.x, dy = ptr.y / K + cam.y - m.y, l = Math.hypot(dx, dy); if (l > 14) s.aim = { x: dx / l, y: dy / l }; }
    else if (!down.has('Space') && !pressed('Space')) rel = true;
    s.charge = Math.min(tune.charge_time, s.charge + dt); if (rel && s.cool <= 0) kick(); else if (rel) s.charge = -1;
  }
  if (pressed('KeyX')) dropOne();
  m.crouch = lerp(m.crouch, s.charge >= 0 ? .35 + .65 * s.charge / tune.charge_time : m.pry ? .4 : 0, .22);

  // the water
  const f = m.surf ? { x: 0, y: 0, f: 0 } : flow(m.x, m.y), w = weight(), was = s.stream;
  if (m.caught >= 0) { m.vx *= Math.exp(-7 * dt); m.vy *= Math.exp(-7 * dt); s.stream = 0; }
  else {
    const buoy = m.surf ? 0 : clamp(-tune.float_up + w * tune.sink_per_weight, -tune.float_up, tune.sink_max), k = 1 - Math.exp(-tune.water_drag * dt);
    m.vx += (f.x - m.vx) * k; m.vy += (f.y + buoy - m.vy) * k; s.stream = f.f;
  }
  if (f.f > .4 && was <= .4) { SND.fx.ride(); } if (f.f > .4) s.learn.ride += dt;
  // prying: hold on and keep still
  m.pry = 0;
  if (!m.surf && s.cool <= 0 && m.caught < 0) for (const it of s.items) {
    if (!it.on) continue; const d = Math.hypot(it.x - m.x, it.y - m.y);
    if (it.k === 'sora' && d < 50) take(it);
    else if (it.k === 'octopus' && it.out > .75 && Math.hypot(it.x - m.x, it.y - 24 - m.y) < 58) take(it);
    else if (it.k === 'abalone') { if (d < 66 && Math.hypot(m.vx, m.vy) < 330 && s.charge < 0) { m.vx *= Math.exp(-9 * dt); m.vy *= Math.exp(-9 * dt); m.pry = 1; const b = it.pry; it.pry += dt / tune.pry_time; if (Math.floor(b * 4) !== Math.floor(it.pry * 4)) { SND.fx.pry(); burst(it.x, it.y, 2, C.paper, 90); } if (it.pry >= 1) take(it); } else if (it.pry > 0) it.pry = Math.max(0, it.pry - dt); }
  }
  m.x += m.vx * dt; m.y += m.vy * dt;
  // rocks, walls, the floor, the surface
  for (const r of LV.rocks) { const rx = r.rx + R, ry = r.ry + R, px = (m.x - r.cx) / rx, py = (m.y - r.cy) / ry, q = cube(px, py); if (q < 1 && q > 0) { m.x = r.cx + px / q * rx; m.y = r.cy + py / q * ry; let nx = px * Math.abs(px) / rx, ny = py * Math.abs(py) / ry; const l = Math.hypot(nx, ny); nx /= l; ny /= l; const v = m.vx * nx + m.vy * ny; if (v < 0) { m.vx -= v * nx * 1.15; m.vy -= v * ny * 1.15; } } }
  const L = wallL(m.y) + R, Rr = wallR(m.y) - R, F = floorY(m.x, LV.D) - R; if (m.x < L) { m.x = L; m.vx = Math.abs(m.vx) * .3; } if (m.x > Rr) { m.x = Rr; m.vx = -Math.abs(m.vx) * .3; } if (m.y > F) { m.y = F; m.vy = Math.min(0, m.vy); }
  if (m.surf) { m.y = 0; m.vy = 0; } else { m.deep = Math.max(m.deep, m.y); if (m.y < 6 && m.vy <= 0) { surfaced(); if (s.phase !== 'dive') return; } }

  // dangers
  if (!m.surf && m.safe <= 0) {
    for (const j of s.jellies) if (Math.hypot(j.x - m.x, (j.y + 12 - m.y) * .8) < 52) { hitBy(tune.jelly_cost, m.x - j.x, m.y - j.y, false); SND.fx.sting(); log('jelly'); break; }
    if (m.caught < 0) s.nets.forEach((n, i) => { if (!n.torn && m.x > n.x - 6 && m.x < n.x + n.w + 6 && m.y > n.y && m.y < n.y + n.h) { m.caught = i; m.vx *= .2; m.vy *= .2; s.charge = -1; SND.fx.snag(); shake = .4; word(m.x, m.y - 54, '그물이다! 차서 찢어요', '#ff8f8f'); log('net'); } });
  }
  for (const e of s.morays) {
    e.q += dt; const dx = (m.x - e.x) * e.d, dy = m.y - e.y, near = !m.surf && dx > -10 && dx < tune.moray_see && Math.abs(dy) < 105;
    if (e.st === 'hide') { e.out = lerp(e.out, near ? 20 : 6, .1); if (near && e.q > .3) { e.st = 'warn'; e.q = 0; SND.fx.warn(); log('warn'); } }
    else if (e.st === 'warn') { e.out = 22 + Math.sin(e.q * 40) * 2; if (e.q > tune.moray_warn) { e.st = 'lunge'; e.q = 0; SND.fx.bite(); } }
    else if (e.st === 'lunge') { e.out = lerp(22, tune.moray_reach, Math.min(1, e.q / .13)); if (e.q > .42) { e.st = 'back'; e.q = 0; } if (m.safe <= 0 && dx > -10 && dx < e.out + 44 && Math.abs(dy) < 44) { hitBy(tune.moray_cost, e.d * 1, dy < 0 ? -.8 : .8, true); log('moray'); } }
    else { e.out = lerp(e.out, 6, .08); if (e.q > 2.6) { e.st = 'hide'; e.q = 0; } }
  }

  // breath
  if (m.surf) {
    if (s.whistle >= 0) { s.whistle += dt; if (s.whistle > tune.whistle_time) { s.whistle = -1; } }
    else if (m.breath < tune.breath_max) { m.breath = Math.min(tune.breath_max, m.breath + tune.breath_refill * dt); m.long = false; }
  } else {
    m.breath -= (tune.breath_idle + (m.caught >= 0 ? tune.net_drain : 0)) * dt; if (m.breath <= tune.breath_max) m.long = false;
    if (m.breath < tune.breath_low) { s.warnT -= dt; if (s.warnT <= 0) { s.warnT = lerp(.55, 1.05, m.breath / tune.breath_low); SND.fx.heart(); } }
    if (m.breath <= 0) { m.breath = 0; s.black++; s.phase = 'black'; s.phaseT = 0; s.charge = -1; s.bag = []; s.items.forEach(it => { if (!it.on) it.back = Math.min(it.back, 6); }); bubbles(m.x, m.y, 24, 160); SND.fx.blackout(); say('물숨', '욕심에 숨이 졌다. 망사리를 놓쳤어요', 2.3); log('black'); }
    if ((s.t * 1.1 | 0) !== ((s.t - dt) * 1.1 | 0)) bubbles(m.x + m.face * 40, m.y - 10, 1, 10);
  }
  // heading: turn toward the kick while gathering, else toward the way she moves
  const sp = Math.hypot(m.vx, m.vy), hx = s.charge >= 0 ? s.aim.x : m.pry ? Math.cos(m.ang) : m.vx, hy = s.charge >= 0 ? s.aim.y : m.pry ? Math.sin(m.ang) : m.vy;
  if (m.surf && s.charge < 0) { turn(m, m.face > 0 ? 0 : Math.PI, .1); if (Math.abs(m.vx) > 30) m.face = Math.sign(m.vx); }
  else if (sp > 40 || s.charge >= 0) { turn(m, Math.atan2(hy, hx), s.charge >= 0 ? .16 : .08); if (Math.abs(Math.cos(m.ang)) > .28) m.face = Math.sign(Math.cos(m.ang)); }
  aimCamera(.075);
}
function turn(m, to, k) { let d = to - m.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); m.ang += d * k; }

// ---- Drawing --------------------------------------------------------------------------------------
function text(s, x, y, size, col, align = 'left', w = 800) { ctx.font = `${w} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); }
function textCut(s, x, y, size, col, align = 'center') { ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = col === C.ink ? C.paper : C.ink; ctx.lineWidth = size * .26; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
function scrap(x, y, w, h, face = C.paper) { // the HUD's paper, cut like the panels
  const p = (o) => [[x - o, y + h * .06 - o], [x + w * .14, y - o], [x + w * .4, y + 2 - o], [x + w * .63, y - o], [x + w * .9, y + 2 - o], [x + w + o, y - o], [x + w - 1 + o, y + h * .5], [x + w + o, y + h - 1 + o], [x + w * .7, y + h + o], [x + w * .45, y + h - 2 + o], [x + w * .2, y + h + o], [x + 1 - o, y + h - 1 + o], [x + 2 - o, y + h * .5]];
  ctx.fillStyle = C.ink; ctx.save(); ctx.translate(1.5, 2); ART.poly(ctx, p(2.5)); ctx.fill(); ctx.restore(); ctx.fillStyle = face; ART.poly(ctx, p(0)); ctx.fill();
}
const ITEM = { sora: ART.sora, abalone: ART.abalone, octopus: (c, t) => { c.save(); c.scale(.7, .7); c.translate(0, 20); ART.octopus(c, t, 1, false); c.restore(); } };
function drawWorld() {
  const s = state, m = s.me, t = s.t, D = LV.D, v = { x: cam.x, y: cam.y, w: VW, h: VH }, c = ctx, jx = CALM ? 0 : Math.sin(t * 71) * shake * 9, jy = CALM ? 0 : Math.cos(t * 83) * shake * 7;
  const see = (x, y, r) => x > v.x - r && x < v.x + v.w + r && y > v.y - r && y < v.y + v.h + r;
  c.setTransform(DPR * K, 0, 0, DPR * K, (-cam.x + jx) * K * DPR, (-cam.y + jy) * K * DPR);
  ART.water(c, v, t);
  ART.ridge(c, v, D);
  c.globalAlpha = .22; LV.crags.forEach((q, i) => { const x = q[0] + cam.x * .35, y = q[1] + cam.y * .3; if (see(x, y, 240)) c.drawImage(LV.cragPic[i % 2].img, x - q[2] * 1.2, y - q[3] * 1.2, q[2] * 2.6, q[3] * 2.6); }); c.globalAlpha = 1;
  for (const q of LV.fish) for (let i = 0; i < q[4]; i++) { const x = ((q[0] + t * q[2] * q[3] + i * 38) % (WORLD + 200) + WORLD + 200) % (WORLD + 200) - 100, y = q[1] + Math.sin(t + i) * 8 + (i % 2) * 24; if (!see(x, y, 40)) continue; c.save(); c.translate(x, y); c.scale(q[3], 1); ART.fish(c, t + i, y > 700 ? '#2f7480' : '#2c7079'); c.restore(); }
  for (const st of LV.streams) ART.stream(c, st, v, t);
  ART.sky(c, v, s.time / s.tide);
  // walls and floor
  const y0 = Math.max(20, v.y - 30), y1 = Math.min(D + 60, v.y + v.h + 30), A = [], B = []; for (let y = y0; y <= y1 + 26; y += 26) { A.push([wallL(y), y]); B.push([wallR(y), y]); }
  if (v.x < 80) { ART.bank(c, A, [[-900, y1 + 26], [-900, y0]], 1); c.fillStyle = '#3f8d90'; A.forEach((p, i) => gouge(c, p[0] - 8, p[1], 2.7 + ART.h(i + (y0 / 26 | 0)) * .5, 22, 2.4)); }
  if (v.x + v.w > WORLD - 80) ART.bank(c, B, [[WORLD + 900, y1 + 26], [WORLD + 900, y0]], 2);
  for (const k of LV.kelp) if (see(k[0], k[1] - 60, 130)) ART.kelp(c, k[0], k[1], k[2], CALM ? 0 : t, k[3], k[1] > 1100 ? '#2c7078' : '#236069');
  if (v.y + v.h > D - 70) {
    const P = []; for (let x = Math.floor(v.x / 30) * 30 - 30; x <= v.x + v.w + 30; x += 30) P.push([x, floorY(x, D)]); ART.bank(c, P, [[v.x + v.w + 60, D + 400], [v.x - 60, D + 400]], 3);
    P.forEach((p, i) => { const k = p[0] / 30 | 0; c.fillStyle = k % 3 ? '#2d7078' : C.paperDim; gouge(c, p[0], p[1] + 12 + ART.h(k + 9) * 24, .1, 24 + ART.h(k + 2) * 26, 2.4, 2); });
  }
  for (const r of LV.rocks) if (see(r.cx, r.cy, r.rx + 60)) ART.stone(c, r, LV.rocks.indexOf(r));
  for (const it of s.items) {
    if (!see(it.x, it.y, 90)) continue; c.save(); c.translate(it.x, it.y);
    if (it.k === 'octopus') { ART.den(c); if (it.on) ART.octopus(c, t + it.ph, it.out); }
    else if (it.on) { c.rotate(it.rot + (it.pry > 0 ? Math.sin(t * 30) * .07 : 0)); ART[it.k](c, t + it.ph); if (it.pry > 0) { c.rotate(-it.rot); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - 1.57; c.fillStyle = i / 12 < it.pry ? C.paper : 'rgba(20,32,42,.8)'; gouge(c, Math.cos(a) * 52, Math.sin(a) * 52, a + 3.14, 15, 3.6); } } }
    c.restore();
  }
  for (const n of s.nets) if (see(n.x + n.w / 2, n.y + n.h / 2, 160)) { c.save(); c.translate(n.x, n.y); ART.ghostNet(c, n.w, n.h, t, n.torn, m.caught >= 0 && s.nets[m.caught] === n ? 1 : 0); c.restore(); }
  for (const e of s.morays) if (see(e.x, e.y, 260)) { c.save(); c.translate(e.x, e.y); c.scale(e.d, 1); ART.moray(c, t, e.out, e.st === 'lunge' ? 1 : e.st === 'warn' ? .6 : .12, e.st === 'warn' ? e.q + .01 : 0); c.restore(); }
  for (const j of s.jellies) if (see(j.x, j.y, 90)) { c.save(); c.translate(j.x, j.y); ART.jelly(c, t, j.ph); c.restore(); }
  c.save(); c.translate(s.float, 2 + Math.sin(t * 1.4) * 3); ART.taewak(c, t, clamp(s.got / s.quota, 0, 1)); c.restore();
  if (s.charge >= 0) { // where this kick goes, as a row of cuts
    const p = power(), len = p * tune.kick_speed / tune.water_drag * .72, a = Math.atan2(s.aim.y, s.aim.x); c.save(); c.translate(m.x, m.y); c.rotate(a);
    for (let q = 70; q < 70 + len; q += 27) { c.fillStyle = C.ink; gouge(c, q + 22, 0, Math.PI, 27, 8); c.fillStyle = C.paper; gouge(c, q + 20, 0, Math.PI, 22, 5); }
    shape(c, [[len + 104, 0], [len + 74, -16], [len + 81, 0], [len + 74, 16]], C.hero, { smooth: false, line: 3 }); c.restore();
  }
  c.save(); const bob = m.surf ? Math.sin(t * 1.5) * 3 - 9 : 0; c.translate(m.x, m.y + bob); if (!(m.safe > 0 && m.hurt <= 0 && Math.sin(t * 26) > .5) || CALM) { c.rotate(m.ang - (m.surf && s.charge < 0 ? m.face * .2 : 0)); c.scale(1, m.face); ART.diver(c, { crouch: m.crouch, snap: m.snap, t, load: clamp(weight() / 14, 0, 1), items: s.bag.length, hurt: m.hurt, limp: m.limp || 0, pry: m.pry }); } c.restore();
  if (!m.surf && (m.breath < 45 || s.charge >= 0) && s.phase === 'dive') { // the breath ring round her
    const u = m.breath / tune.breath_max, g = s.charge >= 0 ? (m.breath - kickCost(power())) / tune.breath_max : u; for (let i = 0; i < 24; i++) { const q = i / 24, a = q * 6.283 - 1.57; c.fillStyle = q < g ? (u < .28 ? '#ff8f8f' : C.paper) : q < u ? C.hero : 'rgba(20,32,42,.55)'; gouge(c, m.x + Math.cos(a) * 84, m.y + Math.sin(a) * 84, a + 3.14, 13, 3.2); } }
  ART.surface(c, v, t);
  for (const b of bits) { if (b.t < 0) continue; const u = b.t / b.d; c.save(); c.translate(b.x, b.y); if (b.k === 'b') { ART.bubble(c, b.r); } else if (b.k === 'g') { c.fillStyle = b.col; gouge(c, 0, 0, Math.atan2(b.vy, b.vx) + 3.14, b.r, 3.4 * (1 - u)); } else if (b.k === 'f' || b.k === 'd') { c.scale(.8, .8); c.rotate(u * 4); ITEM[b.it](c, t, false); } else { c.globalAlpha = Math.min(1, (1 - u) * 3); textCut(b.s, 0, 0, b.r * (CALM ? 1 : 1 + Math.max(0, .12 - b.t) * 3), b.col); } c.restore(); }
  if (s.whistle >= 0) { // the sumbisori beat: press while the float is on the bright cuts
    const W = 250, x = m.x - W / 2, y = -92, u = s.whistle / tune.whistle_time; shape(c, [[x - 14, y - 19], [x + W + 16, y - 21], [x + W + 13, y + 21], [x - 16, y + 19]], C.ink, { smooth: false, line: 5, stroke: C.paper });
    for (let i = 0; i < 21; i++) { const q = (i + .5) / 21, on = q >= tune.whistle_from && q <= tune.whistle_to; c.fillStyle = on ? C.gold : '#5d8a86'; gouge(c, x + q * W, y + (on ? 16 : 9), -1.57, on ? 32 : 18, 4); }
    shape(c, [[x + u * W, y + 14], [x + u * W - 14, y + 38], [x + u * W + 14, y + 38]], C.hero, { smooth: false, line: 3, stroke: C.paper }); textCut('금빛에서 누르면 긴 숨', m.x, y - 42, 24 / Math.min(1, K * 1.35), C.ink);
  }
  // the last of the breath: the dark closes in
  c.setTransform(DPR, 0, 0, DPR, 0, 0); const low = s.phase === 'black' ? 1 + Math.min(1, s.phaseT) : m.surf ? 0 : clamp(1 - m.breath / tune.breath_low, 0, 1);
  if (low > 0) { const cx = (m.x - cam.x) * K, cy = (m.y - cam.y) * K, far = Math.hypot(CW, CH), r = far * lerp(.62, s.phase === 'black' ? .1 : .3, Math.min(1, low / 1.4)); c.fillStyle = '#081820'; for (let i = 0; i < 54; i++) { const a = i / 54 * 6.283, q = r * (1 + ART.h(i) * .4 + (CALM ? 0 : Math.sin(t * 5 + i) * .02)); c.beginPath(); c.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); c.lineTo(cx + Math.cos(a - .1) * far * 1.5, cy + Math.sin(a - .1) * far * 1.5); c.lineTo(cx + Math.cos(a + .1) * far * 1.5, cy + Math.sin(a + .1) * far * 1.5); c.fill(); } }
  if (!grainPat) grainPat = c.createPattern(ART.grain(), 'repeat'); c.save(); const gx = -(cam.x * K) % 320, gy = -(cam.y * K) % 320; c.translate(gx, gy); c.fillStyle = grainPat; c.fillRect(-320, -320, CW + 640, CH + 640); c.restore();
}
function hint() {
  const s = state, m = s.me, l = s.learn; if (s.phase !== 'dive' || banner && banner.a === '물숨') return '';
  if (m.caught >= 0) return `그물에 걸렸어요. 발차기 ${s.nets[m.caught].left}번이면 찢어져요`;
  if (s.level > 0) return s.level === 1 && s.phaseT < 9 && s.t && !m.surf && m.deep < 400 ? '바위굴에서 붉은 표시가 뜨면 곰치가 튀어나와요' : s.level === 2 && s.phaseT < 9 && !m.surf ? '붉은 폐그물은 피하고, 문어는 나왔을 때 잡아요' : '';
  if (!l.kick) return '내려갈 쪽을 꾹 눌렀다 떼세요';
  if (m.breath < 40 && !m.surf) return '숨이 얼마 없어요. 수면으로!';
  if (!l.pick) return '금빛 소라에 몸이 닿으면 주워요';
  if (l.ride < 1.6) return '줄무늬 물살에 들어가 가만히 있어 보세요';
  if (!l.pry) return '전복 옆에서 가만히 있으면 따져요';
  if (!l.up) return '물 위로 올라가면 몫이 돼요. 많이 담을수록 값이 뛰어요';
  return '';
}
function drawHud() {
  const s = state, m = s.me, c = ctx, wide = CW > 700, u = clamp(CH / 720, 1, 1.5), pad = 14, top = 12; c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const bw = wide ? 330 * u : CW - 148, bh = 44 * u; scrap(pad, top, bw, bh); text('숨', pad + 14, top + bh / 2 + 1, 20 * u, C.ink, 'left', 900);
  const x0 = pad + 44 * u, W = bw - 56 * u, N = 25, full = tune.breath_long, g = s.charge >= 0 && !m.surf ? m.breath - kickCost(power()) : m.breath;
  for (let i = 0; i < N; i++) { const q = (i + .5) / N * full, x = x0 + (i + .5) / N * W; if (q > tune.breath_max && !m.long && m.breath <= tune.breath_max) { c.fillStyle = 'rgba(20,32,42,.13)'; gouge(c, x, top + bh * .66, -1.5, bh * .3, 2 * u); continue; } c.fillStyle = q < g ? (m.breath < tune.breath_low ? C.danger : q > tune.breath_max ? C.goldDark : '#1f6f78') : q < m.breath ? C.hero : 'rgba(20,32,42,.2)'; gouge(c, x, top + bh * .84, -1.5, bh * .68, W / N * .5); }
  // the share and the tide
  const w2 = wide ? 176 * u : (CW - pad * 2 - 10) / 2, y2 = wide ? top : top + bh + 12, x2 = wide ? pad + bw + 14 : pad; scrap(x2, y2, w2, bh); text('몫', x2 + 14, y2 + bh / 2 + 1, 18 * u, C.ink, 'left', 800); const v = worth(), k = mult(v);
  text(`${s.got}`, x2 + w2 - 60 * u, y2 + bh / 2 + 1, 25 * u, C.ink, 'right', 900); text(`/ ${s.quota}`, x2 + w2 - 12, y2 + bh / 2 + 2, 18 * u, C.ink, 'right', 800);
  const x3 = x2 + w2 + 12, w3 = wide ? 168 * u : w2 - 2; scrap(x3, y2, w3, bh, s.time < 12 ? '#ffb3a8' : C.paper); text('물때', x3 + 13, y2 + bh / 2 + 1, 18 * u, C.ink, 'left', 800); text(`${Math.ceil(s.time)}초`, x3 + w3 - 12, y2 + bh / 2 + 1, 23 * u, C.ink, 'right', 900);
  if (s.black) { const x = wide ? x3 + w3 + 30 : CW - 34, y = wide ? top + bh / 2 : y2 + bh + 28; c.save(); c.translate(x, y); c.scale(.62, .62); ART.figure(c, () => shape(c, [[0, -26], [16, -4], [20, 12], [9, 25], [-9, 25], [-20, 12], [-16, -4]], C.danger, { smooth: false }), 9); c.fillStyle = C.paper; gouge(c, -9, 14, -1.1, 18, 3); c.restore(); }
  if (v) { // what this breath is carrying
    const str = `망사리 ${v}${k > 1 ? ` × ${k}` : ''}`; c.font = `900 ${21 * u}px ${FONT}`; const w = c.measureText(str).width + 30, y = CH - 64 - (wide ? 0 : 2); scrap(pad, y, w, 46, k > 1 ? C.gold : C.paper); text(str, pad + 15, y + 24, 21 * u, C.ink, 'left', 900); }
  const h = hint(); if (h && !(banner && banner.t < banner.d)) { const size = 18 * u; c.font = `800 ${size}px ${FONT}`; const max = Math.min(CW - 60, 620 * u), rows = []; let r = ''; for (const p of h.split(' ')) { const q = r ? r + ' ' + p : p; if (c.measureText(q).width > max) { rows.push(r); r = p; } else r = q; } rows.push(r); const w = Math.max(...rows.map(q => c.measureText(q).width)) + 40, hh = rows.length * size * 1.4 + 18, y = wide ? CH - hh - 18 : 134; scrap((CW - w) / 2, y, w, hh); rows.forEach((q, i) => text(q, CW / 2, y + 9 + size * 1.4 * (i + .5) + 1, size, C.ink, 'center', 800)); }
  if (banner) { const q = Math.min(1, banner.t * 6, (banner.d - banner.t) * 6), w = Math.min(CW - 30, 460 * u), hh = (banner.b ? 104 : 74) * u, y = wide ? 78 * u : 140; c.save(); c.globalAlpha = clamp(q, 0, 1); c.translate((CW - w) / 2, y); scrap(0, 0, w, hh, banner.a === '물숨' ? '#e9b0a4' : C.paper); text(banner.a, w / 2, 38 * u, 30 * u, C.ink, 'center', 900); if (banner.b) text(banner.b, w / 2, 77 * u, 18 * u, C.ink, 'center', 800); c.restore(); }
}

// ---- Scenes ----------------------------------------------------------------------------------------
const SHEET = { title: 'title', pause: 'pause', over: 'end', results: 'end' };
function go(n) {
  scene = n; for (const id of ['title', 'pause', 'end']) $(id).hidden = SHEET[n] !== id;
  $('pau').hidden = n !== 'play'; ptr.q.length = 0; ptr.id = null; if (n !== 'play' && state) state.charge = -1; if (n === 'play') document.activeElement?.blur?.();
  if (n !== 'play' && n !== 'pause') { const m = state.me; Object.assign(m, { y: 0, vx: 0, vy: 0, surf: true, ang: 0, face: -1, limp: 0, crouch: 0, hurt: 0, safe: 0, pry: 0 }); m.ang = Math.PI; state.phase = 'rest'; m.breath = tune.breath_max; state.float = m.x - 118; aimCamera(1); }
}
function begin() { SND.start(); SND.fx.ui(); reset(); go('play'); aimCamera(1); }
const store = { get() { try { return +localStorage.getItem('sumbisori-best') || 0; } catch { return 0; } }, set(v) { try { localStorage.setItem('sumbisori-best', v); } catch {} } };
function showEnd() {
  const s = state, best = store.get(), rank = !s.won ? (s.level ? '하군' : '새내기') : s.score >= tune.rank_top ? '상군' : s.score >= tune.rank_mid ? '중군' : '하군';
  s.rank = rank; if (s.score > best) store.set(s.score);
  $('endh').textContent = s.won ? '세 물때를 다 채웠다!' : '오늘 물질은 여기까지'; $('endp').textContent = s.won ? { 상군: '깊은 바다가 먼저 길을 내주는 해녀.', 중군: '물살을 읽을 줄 아는 해녀.', 하군: '숨 고르는 법을 익힌 해녀.' }[rank] : s.why;
  $('rank').textContent = rank; $('best').textContent = `${s.score}점 · ${s.score > best && s.score ? '새 기록!' : `최고 ${best}점`}`;
  $('rows').innerHTML = [['소라 · 전복 · 문어', `${s.count.sora} · ${s.count.abalone} · ${s.count.octopus}`], ['한 숨 최고', `${s.bestHaul}`], ['긴 숨', `${s.longs}번`]].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
}
function idle(dt) { const s = state; s.t += dt; stepBits(dt); for (const j of s.jellies) { j.x = j.x0 + Math.sin(s.t * .42 + j.ph) * j.a; j.y = j.y0 + Math.sin(s.t * .8 + j.ph * 2) * j.a * .7; } aimCamera(1); }
const back = () => { drawWorld(); };
const scenes = {
  title: { update(dt) { idle(dt); if (pressed('Enter') || pressed('Space')) begin(); }, draw: back },
  play: { update(dt) { if (pressed('KeyP') || pressed('Escape')) { go('pause'); return; } stepPlay(dt); SND.tick(dt, state.me.y, state.time < 15); const show = state.bag.length > 0 && !state.me.surf && state.phase === 'dive'; if ($('drop').hidden === show) $('drop').hidden = !show; }, draw() { drawWorld(); drawHud(); } },
  pause: { update() { if (pressed('KeyP') || pressed('Escape') || pressed('Enter')) go('play'); if (pressed('KeyR')) begin(); }, draw() { drawWorld(); } },
  over: { update(dt) { idle(dt); if (pressed('KeyR') || pressed('Enter')) begin(); }, draw: back },
  results: { update(dt) { idle(dt); if (pressed('KeyR') || pressed('Enter')) begin(); }, draw: back },
  figures: { // every figure in play's look, side by side
    update(dt) { state.t += dt; },
    draw() {
      const t = state.t, c = ctx, k = Math.min(CW / 1280, CH / 720); c.setTransform(DPR * k, 0, 0, DPR * k, 0, 0); ART.water(c, { x: 0, y: 420, w: 1280, h: 720 }, t); c.fillStyle = '#1f5c69'; c.fillRect(0, 0, 1280, 720);
      const put = (x, y, name, f, z = 1.35) => { c.save(); c.translate(x, y); c.scale(z, z); f(); c.restore(); text(name, x, y + (name === '해파리' ? 150 : 108), 22, C.paper, 'center', 800); };
      put(150, 110, '해녀: 미끄러짐', () => ART.diver(c, { t })); put(400, 110, '모으기', () => ART.diver(c, { t, crouch: 1 })); put(650, 110, '차기', () => ART.diver(c, { t, snap: 1, load: .6, items: 5 })); put(900, 110, '따기', () => ART.diver(c, { t, pry: 1, crouch: .4, load: 1, items: 9 })); put(1140, 110, '물숨', () => ART.diver(c, { t, limp: 1, hurt: 0 }));
      put(130, 350, '소라', () => ART.sora(c, t)); put(330, 350, '전복', () => ART.abalone(c, t)); put(560, 380, '문어', () => { ART.den(c); ART.octopus(c, t, 1); }); put(800, 350, '태왁', () => ART.taewak(c, t, .7), 1.1); put(1060, 340, '바위', () => { ART.stone(c, { cx: 0, cy: 0, rx: 95, ry: 42, pic: ART.rock(95, 42, 5) }, 0); });
      put(170, 545, '해파리', () => ART.jelly(c, t, 0)); put(420, 590, '곰치', () => ART.moray(c, t, 130, 1, 0), 1.2); put(760, 590, '곰치 경고', () => ART.moray(c, t, 22, .6, .1), 1.2); put(1060, 590, '폐그물', () => { c.translate(-60, -60); ART.ghostNet(c, 120, 110, t); });
      c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = c.createPattern(ART.grain(), 'repeat'); c.fillRect(0, 0, CW, CH);
    },
  },
};

// ---- Buttons and the pictures on the sheets ------------------------------------------------------------
function setMuted(m) { SND.setMuted(m); $('snd').innerHTML = m ? ART.ICON.mute : ART.ICON.sound; $('snd').setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기'); }
setMuted(false); $('pau').innerHTML = ART.ICON.pause; $('drop').innerHTML = ART.ICON.drop + '<span>하나 버리기</span>';
const tap = (id, f) => $(id).addEventListener('click', e => { SND.start(); f(); e.currentTarget.blur(); });
tap('snd', () => { setMuted(!SND.muted); SND.fx.ui(); }); tap('pau', () => { SND.fx.ui(); go('pause'); }); tap('drop', dropOne); tap('go', begin); tap('retry', begin); tap('again', begin); tap('resume', () => { SND.fx.ui(); go('play'); });
function sheets() {
  const n = ART.title('숨비소리', 150), e = $('name'); e.width = n.width; e.height = n.height; e.getContext('2d').drawImage(n, 0, 0);
  for (const q of document.querySelectorAll('[data-how]')) {
    q.width = 312; q.height = 198; const c = q.getContext('2d'); c.scale(1.5, 1.5); ART.poly(c, [[2, 6], [60, 2], [140, 5], [206, 1], [204, 70], [207, 128], [130, 130], [60, 127], [3, 131]]); c.clip(); ART.water(c, { x: 0, y: q.dataset.how === 'home' ? 0 : 260, w: 208, h: 1 }, 0); c.fillStyle = '#2f7b83'; c.fillRect(0, 0, 208, 132);
    if (q.dataset.how === 'kick') { c.save(); c.translate(66, 66); c.rotate(.3); c.scale(.85, .85); ART.diver(c, { crouch: 1, t: 1 }); c.restore(); c.save(); c.translate(66, 66); c.rotate(.3); for (let i = 0; i < 3; i++) { c.fillStyle = C.paper; gouge(c, 90 + i * 20, 0, 3.14, 17, 5); } shape(c, [[150, 0], [124, -14], [130, 0], [124, 14]], C.hero, { smooth: false }); c.restore(); }
    if (q.dataset.how === 'ride') { const s = buildStream({ w: 52, v: 100, p: [[-60, 100], [40, 90], [130, 60], [270, 30]] }); ART.stream(c, s, { x: 0, y: 0, w: 208, h: 132 }, .7); c.save(); c.translate(104, 66); c.rotate(-.3); c.scale(.8, .8); ART.diver(c, { t: 1 }); c.restore(); }
    if (q.dataset.how === 'home') { c.save(); c.translate(0, 40); ART.sky(c, { x: 0, y: -40, w: 208, h: 60 }, 1); ART.surface(c, { x: 0, y: -40, w: 208, h: 60 }, 0); c.translate(150, 2); c.scale(.9, .9); ART.taewak(c, 0, .9); c.restore(); c.save(); c.translate(74, 88); c.rotate(-.9); c.scale(.72, .72); ART.diver(c, { t: 1, load: .8, items: 7 }); c.restore(); }
  }
}
sheets(); Promise.all(Object.values(ART.IMG).map(i => i.decode().catch(() => {}))).then(sheets); // drawn again once the prints are in

// ---- Loop: fixed step, frame time clamped ----------------------------------------------------------------
function step() { if (pressed('KeyM')) { setMuted(!SND.muted); hit.delete('KeyM'); } scenes[scene].update(STEP); if (scene !== 'play') $('drop').hidden = true; hit.clear(); }
let last, acc = 0;
function tick() { const now = clock.now(); acc += Math.min(now - last, .25); last = now; while (acc >= STEP) { step(); acc -= STEP; } drawFrame(); }
function drawFrame() { scenes[scene].draw(); }
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > .1) tick(); }
window.game = {
  get scene() { return scene; }, get state() { return state; }, get events() { return events; },
  press(code) { hit.add(code); }, hold(code, on) { on ? down.add(code) : down.delete(code); },
  step(n = 1, draw = true) { for (let i = 0; i < n; i++) step(); if (draw) drawFrame(); },
};
fit(); reset(); runs = 0; go(params.get('scene') || 'title'); if (scene === 'figures') { document.querySelector('.tools').hidden = true; }
last = clock.now();
if (params.get('manual') === '1') drawFrame(); else { requestAnimationFrame(frame); setInterval(timer, 50); }
