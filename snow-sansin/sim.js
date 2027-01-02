// PROTOTYPE - NOT FOR PRODUCTION
// Question: 눈덩이를 키울지 깨뜨릴지 고르며 눈 덮인 산에 봄 길을 내는 일이 네 장 내내 새롭고 신나는가?
// Date: 2027-01-02
// The rules, with no drawing: snow, the ball, soldiers, bosses, loops. newRun() starts a road, stepRun() moves it one step.
'use strict';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, angTo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
/** gifts of the mountain. tags: snow 눈, bloom 봄, tiger 범, wind 바람, sun 해 */
const GIFTS = {
  sticky: { n: '찰진 눈', d: '눈덩이가 세 배 가까운 눈을 끌어모아요. 빨리 크지만 맨땅에서도 빨리 녹아요.', t: ['snow'] },
  core: { n: '무거운 심지', d: '찬 눈덩이가 두 배 멀리 구르고 눈병정을 줄줄이 꿰뚫어요.', t: ['snow', 'wind'] },
  three: { n: '눈 세 송이', d: '눈덩이를 깨뜨리면 작은 눈덩이 셋이 사방으로 굴러가요.', t: ['snow', 'wind'] },
  tough: { n: '단단한 속', d: '고드름이 눈덩이를 조금밖에 못 깎아요. 눈 이름표마다 더 단단해져요.', t: ['snow'] },
  wide: { n: '넓은 고리', d: '훨씬 큰 고리도 한꺼번에 피어나요. 봄 이름표마다 더 넓어져요.', t: ['bloom'] },
  steps: { n: '꽃잎 발걸음', d: '봄 땅에서 훨씬 빨리 달리고, 봄 땅에서는 눈덩이가 안 녹아요.', t: ['bloom', 'wind'] },
  pollen: { n: '꽃샘바람', d: '고리를 이을 때마다 둘레의 눈병정이 모두 멎어요. 범 이름표가 있으면 달범도 덮쳐요.', t: ['bloom', 'tiger'] },
  orchard: { n: '뿌리 깊은 나무', d: '꽃씨를 심은 자리의 나무가 둘레 눈병정에게 꽃잎을 쏘아요.', t: ['bloom', 'sun'] },
  paw: { n: '큰 발자국', d: '봄바람이 훨씬 멀리 닿고 더 세게 밀어내요. 범 이름표마다 커져요.', t: ['tiger'] },
  prowl: { n: '범 꼬리', d: '달범이 7초마다 가까운 눈병정 하나를 스스로 덮쳐요.', t: ['tiger'] },
  stripe: { n: '줄무늬 숨결', d: '봄바람을 부르면 다음 차기가 저절로 완벽해져요.', t: ['tiger', 'snow'] },
  ember: { n: '해 품은 눈', d: '찬 눈덩이가 눈장승과 고드름병까지 녹이며 넓은 길을 내요.', t: ['sun', 'snow'] },
  pocket: { n: '볕 주머니', d: '봄기운을 한 번 더 담고, 온기를 채울 때 두 칸이 차요.', t: ['sun', 'bloom'] },
  dawn: { n: '이른 아침', d: '아침 해가 자주 뜨고 4초 더 머물러요.', t: ['sun'] },
  palm: { n: '따뜻한 손바닥', d: '완벽한 때가 넓어지고, 완벽하게 차면 봄기운이 더 차요.', t: ['sun', 'tiger'] },
  curl: { n: '회오리 차기', d: '찬 눈덩이가 가까운 눈병정 쪽으로 휘어 가요.', t: ['wind', 'snow'] },
};
const TAGS = { snow: '눈', bloom: '봄', tiger: '범', wind: '바람', sun: '해' };
const tagCount = (ups, t) => ups.reduce((n, u) => n + (GIFTS[u].t.includes(t) ? 1 : 0), 0);
/** three gifts of one tag multiply what that tag does */
const echo = (S, t) => tagCount(S.ups, t) >= 3 ? 1.5 : 1;

function newRun(L, opt = {}) {
  const S = { L, t: 0, seed: (opt.seed || CONFIG.seed) * 7919 + L.id.length * 31 + L.id.charCodeAt(0), ups: opt.ups || [], risk: !!opt.risk, roar: !!opt.roar, ev: [], marks: [], foes: [], shots: [], minis: [], kids: [], items: [], planted: [], trail: [], splits: [], score: 0, carry: 0, banked: 0, combo: 0, comboT: 0, comboKind: '', comboBest: 0, saved: 0, lost: 0, secret: 0, beaten: 0, sunT: 0, sunCool: 12, flowT: 5, calm: false, won: 0, dead: 0, bundle: opt.bundle || 0, pity: opt.pity || 0, gifts: [], msgT: 0, bloomed: 0, lastLoop: null, ring: 99, ringTo: 99, trailT: 0, windT: 6, wind: [0, 0], prowlT: 4, dirty: false, floodT: 0, stuckT: 0 };
  S.rng = () => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), S.seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const fails = Math.min(3, opt.fails || 0), ride = L.ride; S.fails = fails;
  if (ride) { S.lay = layRide(L, S.rng, S.risk); S.caps = [[0, 30, 0, -L.len - 30, L.half]]; } else S.caps = L.caps;
  const cell = S.cell = L.cell || 0.5; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b, c, d, r] of S.caps) { x0 = Math.min(x0, a - r, c - r); x1 = Math.max(x1, a + r, c + r); z0 = Math.min(z0, b - r, d - r); z1 = Math.max(z1, b + r, d + r); }
  const pad = ride ? 12 : 9; S.x0 = Math.floor(x0 - pad); S.z0 = Math.floor(z0 - pad); S.nx = Math.ceil((x1 + pad - S.x0) / cell); S.nz = Math.ceil((z1 + pad - S.z0) / cell);
  const N = S.nx * S.nz; S.snow = new Float32Array(N); S.kind = new Uint8Array(N); S.perm = new Uint8Array(N); // kind: 0 outside, 1 ground, 2 ice, 3 spring water
  S.ice = L.ice || []; S.spa = ride ? S.lay.spa : L.spa || []; S.isles = L.isles || [];
  S.rocks = (ride ? S.lay.rocks : L.rocks || []).map(([x, z, r], i) => ({ x, z, r, i })); S.gates = (ride ? S.lay.gates : L.gates || []).map(([x, z, w, need]) => ({ x, z, w, need, open: 0 })); S.gaps = (L.gaps || []).map(([x, z, w, need]) => ({ x, z, w, d: 2.1, need, full: 0 }));
  S.narrows = ride ? S.lay.narrows : []; S.ramps = ride ? S.lay.ramps : [];
  for (const [k, x, z] of L.props || []) { const r = { house: 1.75, shrine: 1.25, pot: 0.85, lantern: 0.42, wall: 0.95 }[k]; S.rocks.push({ x, z, r, prop: 1 }); }
  S.trees = (L.trees || []).map(([x, z]) => ({ x, z, on: 0, r: 0.5 })); S.shrines = (L.shrines || []).map(([x, z]) => ({ x, z, r: 1.7, on: 0 })); S.shrineFar = L.shrine ? { x: L.shrine[0], z: L.shrine[1], r: 1.7 } : null; const c = ride ? S.lay.crack : L.crack; S.crack = c ? { x: c[0], z: c[1], r: 1.15, on: 0 } : null;
  for (const [x, z] of ride ? S.lay.kids : L.kids || []) S.kids.push({ x, z, on: 0, t: S.rng() * 6 });
  for (const [x, z] of ride ? S.lay.seeds : L.seeds || []) S.items.push({ k: 'seed', x, z, t: 0 });
  for (let j = 0; j < S.nz; j++) for (let i = 0; i < S.nx; i++) { const x = S.x0 + (i + 0.5) * cell, z = S.z0 + (j + 0.5) * cell, q = j * S.nx + i; if (sdf(S, x, z) > 0.1) { S.kind[q] = 0; S.snow[q] = 1; continue; } let k = 1; for (const [a, b, r] of S.ice) if (hyp(x - a, z - b) < r) k = 2; for (const [a, b, r] of S.isles) if (hyp(x - a, z - b) < r) k = 1; for (const [a, b, r] of S.spa) if (hyp(x - a, z - b) < r) k = 3; S.kind[q] = k; S.snow[q] = k === 1 ? 1 : 0; }
  const [sx, sz] = ride ? [0, 16] : L.start, hp = tune.warmth + (fails ? 1 : 0) + (fails > 2 ? 1 : 0);
  S.P = { x: sx, z: sz + 1, y: 0, dir: Math.PI, hp, max: hp, inv: 1, charge: 0, charging: false, state: 'idle', stT: 0, energy: fails ? 2 : 1, vx: 0, vz: 0, sure: 0 };
  const r0 = ride ? 1.3 : tune.ball_start + 0.25 * fails; S.B = { on: true, held: true, x: sx, z: sz, y: 0, vx: 0, vz: ride ? -8 : 0, vy: 0, r: r0, cool: 0, dmg: 1, roll: 0, air: 0, spent: 0 }; S.safe = [sx, sz]; S.P.y = height(S, sx, sz + 1); S.B.y = height(S, sx, sz) + r0;
  if (!ride) for (const [k, x, z] of L.foes || []) S.foes.push(mkFoe(S, k, x, z)); else { for (const [x, z] of S.lay.jars) S.foes.push(mkFoe(S, 'jar', x, z)); for (const [x, z] of S.lay.spikes) S.foes.push(mkFoe(S, 'spike', x, z)); S.slide = 60; }
  if (L.boss) { S.ring = S.ringTo = S.caps[0][4]; S.boss = mkFoe(S, L.boss, 0, L.boss === 'sobok' ? -15 : -7); S.foes.push(S.boss); }
  if (L.chase) S.chaseZ = 46; S.slideT = 9; S.total = S.trees.length + S.gates.length * (ride ? 0 : 1) + S.gaps.length + S.shrines.length + 1;
  return S;
}
const BOSS = { ttuksim: { hp: 3, r: 1.25 }, jaeng: { hp: 10, r: 0.8 }, hwiri: { hp: 5, r: 0.9 }, sobok: { hp: 3, r: 1.7 } };
function mkFoe(S, k, x, z) { const b = BOSS[k]; return { k, x, z, y: 0, r: b ? b.r : { jar: 0.55, spike: 0.4, block: 0.7 }[k], hp: b ? b.hp : 1, max: b ? b.hp : 1, st: 'idle', t: 0, cd: 1 + S.rng() * 1.5, dir: 0, vx: 0, vz: 0, bare: 0, stun: 0, awake: !!b, boss: !!b, phase: 0, n: 0, inv: 0, touch: 0, fenced: -9, hover: k === 'hwiri' ? 3 : 0, rise: 0 }; }

// ---- ground ---------------------------------------------------------------------------------
function sdf(S, x, z) { let m = 1e9; for (const [a, b, c, d, r] of S.caps) { const ux = c - a, uz = d - b, l = ux * ux + uz * uz, t = l ? clamp(((x - a) * ux + (z - b) * uz) / l, 0, 1) : 0, q = hyp(x - a - ux * t, z - b - uz * t) - r; if (q < m) m = q; } return m; }
function height(S, x, z) { let h = -z * S.L.tilt + 0.1 * Math.sin(x * 0.7 + 1) * Math.sin(z * 0.6); if (S.L.ride) { h = z * S.L.tilt + 0.5 * Math.sin(z * 0.05); for (const [a, b, r] of S.ramps) { const u = (b + 4 - z) / 8; if (u > 0 && u < 1 && Math.abs(x - a) < r) h += 2.1 * u * u * Math.min(1, (r - Math.abs(x - a)) / 0.8); } return h; } for (const [a, b, r, k] of S.L.hills || []) { const d = ((x - a) ** 2 + (z - b) ** 2) / (r * r); if (d < 4) h += k * Math.exp(-d * 1.6); } return h; }
const slope = (S, x, z) => [(height(S, x + 0.4, z) - height(S, x - 0.4, z)) / 0.8, (height(S, x, z + 0.4) - height(S, x, z - 0.4)) / 0.8];
const at = (S, x, z) => { const i = Math.floor((x - S.x0) / S.cell), j = Math.floor((z - S.z0) / S.cell); return i < 0 || j < 0 || i >= S.nx || j >= S.nz ? -1 : j * S.nx + i; };
const snowAt = (S, x, z) => { const q = at(S, x, z); return q < 0 ? 1 : S.snow[q]; }, kindAt = (S, x, z) => { const q = at(S, x, z); return q < 0 ? 0 : S.kind[q]; };
const isBare = (S, x, z) => { const q = at(S, x, z); return q >= 0 && S.kind[q] === 1 && S.snow[q] < 0.5; };
function cells(S, x, z, r, fn) { const c = S.cell, i0 = Math.max(0, Math.floor((x - r - S.x0) / c)), i1 = Math.min(S.nx - 1, Math.floor((x + r - S.x0) / c)), j0 = Math.max(0, Math.floor((z - r - S.z0) / c)), j1 = Math.min(S.nz - 1, Math.floor((z + r - S.z0) / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = S.x0 + (i + 0.5) * c - x, dz = S.z0 + (j + 0.5) * c - z; if (dx * dx + dz * dz <= r * r) fn(j * S.nx + i); } }
/** takes the snow off a disc and returns how much came away, in m2 */
function carve(S, x, z, r, keep) { let a = 0; cells(S, x, z, r, q => { if (S.kind[q] === 1 && S.snow[q] > 0) { a += S.snow[q]; S.snow[q] = 0; S.dirty = true; } if (keep && S.kind[q] === 1) S.perm[q] = 1; }); return a * S.cell * S.cell; }
function resnow(S, x, z, r) { cells(S, x, z, r, q => { if (S.kind[q] === 1) { S.snow[q] = 1; S.perm[q] = 0; } }); S.ev.push(['snow', x, z, r]); }

/** keeps a round thing on the ground that is open to it. Returns true when something stopped it */
function collide(S, e, rad, who) {
  let hit = null; const ball = who === 'ball';
  for (let n = 0; n < 2; n++) { const d = sdf(S, e.x, e.z) + rad * (ball ? 0.86 : 1); if (d > 0) { const g = 0.05, gx = sdf(S, e.x + g, e.z) - sdf(S, e.x - g, e.z), gz = sdf(S, e.x, e.z + g) - sdf(S, e.x, e.z - g), l = hyp(gx, gz) || 1; e.x -= gx / l * d; e.z -= gz / l * d; hit = hit || { k: 'wall', nx: -gx / l, nz: -gz / l }; } }
  const round = (o, k) => { const dx = e.x - o.x, dz = e.z - o.z, R = o.r + rad * (ball ? 0.8 : 1), d = hyp(dx, dz); if (d < R) { const l = d || 1; e.x = o.x + (d ? dx / l : 1) * R; e.z = o.z + dz / l * R; hit = { k, o, nx: dx / l, nz: dz / l }; } };
  for (const o of S.rocks) if (Math.abs(o.z - e.z) < 6 && (e.y || 0) < 1.6 + height(S, o.x, o.z)) round(o, 'rock');
  for (const o of S.trees) round(o, 'tree'); for (const o of S.shrines) round(o, 'shrine'); if (S.shrineFar) round(S.shrineFar, 'shrine'); if (S.crack && !S.crack.on) round(S.crack, 'crack');
  for (const g of S.gates) if (!g.open && Math.abs(e.x - g.x) < g.w + 0.5) { const dz = e.z - g.z, R = 0.35 + rad * (ball ? 0.9 : 1); if (Math.abs(dz) < R) { const s = Math.sign(dz) || 1; e.z = g.z + s * R; hit = { k: 'gate', o: g, nx: 0, nz: s }; } }
  for (const g of S.gaps) if (!g.full && Math.abs(e.x - g.x) < g.w + 1) { const dz = e.z - g.z, R = g.d + (ball ? 0 : rad); if (Math.abs(dz) < R) { const s = Math.sign(dz) || 1; if (!ball) e.z = g.z + s * R; hit = { k: 'gap', o: g, nx: 0, nz: s }; } }
  return hit;
}

// ---- points, combo, energy --------------------------------------------------------------------
function say(S, t) { if (S.msgT <= 0 || S.msg !== t) { S.msg = t; S.msgT = 2.6; S.ev.push(['say', t]); } }
function gain(S, n, x, z, kind) { if (kind) { if (kind !== S.comboKind || S.comboT <= 0) { S.combo = S.comboT > 0 ? S.combo + 1 : 1; S.ev.push(['combo', S.combo]); } S.comboKind = kind; S.comboT = tune.combo_time; S.comboBest = Math.max(S.comboBest, S.combo); } const m = (1 + Math.max(0, S.combo - 1) * tune.combo_step) * (S.risk ? tune.risk_seeds : 1), v = Math.round(n * m); S.carry += v; S.ev.push(['gain', x, z, v]); }
function power(S, n) { const P = S.P, cap = tune.energy_max + (S.ups.includes('pocket') ? 2 : 0), k = P.hp <= 2 ? 1.6 : 1; P.energy = Math.min(cap, P.energy + n * k * echo(S, 'sun')); S.energyCap = cap; }
function hurt(S, x, z, why) {
  const P = S.P; if (P.inv > 0 || S.sunT > 0 || S.won || S.dead) return false;
  P.hp--; P.inv = tune.hurt_rest; P.state = 'hurt'; P.stT = 0.5; P.charging = false; P.charge = 0; if (S.carry) S.ev.push(['drop', S.carry]); S.carry = 0; S.combo = 0; S.comboT = 0; S.ev.push(['hurt', P.x, P.z]); S.why = why;
  const d = hyp(P.x - x, P.z - z) || 1, o = S.B.on && S.B.held ? S.B : P; o.vx += (P.x - x) / d * 5; o.vz += (P.z - z) / d * 5; if (P.hp <= 0) { S.dead = 0.01; S.ev.push(['dead']); } return true;
}
function kill(S, f, how) {
  if (f.gone) return; f.gone = 1; S.beaten++; S.ev.push(['kill', f.x, f.z, f.k, how]); const P = S.P; gain(S, { jar: 6, spike: 9, block: 14 }[f.k] || 40, f.x, f.z, how);
  if (!f.boss) { const dry = 1 + (tune.warmth - P.hp) * 0.12, c = tune.sun_chance * (S.ups.includes('dawn') ? 2.2 : 1) * dry; if (!S.sunDone && S.t > 15 && S.combo >= 2 && S.rng() < c) { S.sunDone = 1; S.items.push({ k: 'sun', x: f.x, z: f.z, t: 0 }); S.ev.push(['sunup', f.x, f.z]); } }
}
/** one of the four ways to beat a soldier. Returns what happened, for the rules of shape */
function strike(S, f, how, pow = 1) {
  if (f.gone || f.rise > 0 && !f.boss) return 'miss'; if (f.boss) return strikeBoss(S, f, how, pow);
  if (S.sunT > 0 || how === 'sun') { kill(S, f, 'sun'); return 'kill'; }
  const em = S.ups.includes('ember') && how === 'kick';
  if (f.k === 'jar') { if (how === 'kick' || how === 'loop' || how === 'melt' || how === 'push') { kill(S, f, how); return 'kill'; } f.stun = Math.max(f.stun, 1.2); return 'stun'; }
  if (f.k === 'spike') { if (how === 'burst' || how === 'crash' || em) { kill(S, f, how); return 'kill'; } f.stun = Math.max(f.stun, how === 'loop' ? 2 : 0.9); return 'cut'; }
  if (how === 'loop' || how === 'melt' || em || pow >= 2.7) { kill(S, f, how); return 'kill'; } f.stun = Math.max(f.stun, 0.5); return 'stop';
}

// ---- the ball -----------------------------------------------------------------------------------
function ballTouches(S, B, speed, kicked) { // the ball meets soldiers, children and bosses
  for (const f of S.foes) { if (f.gone || f.rise > 0) continue; const reach = f.r + B.r * 0.92, dx = f.x - B.x, dz = f.z - B.z; if (dx * dx + dz * dz > reach * reach) continue; if (B.y - B.r * 0.2 > (f.y || 0) + 2.4 && !f.boss) continue;
    const d = hyp(dx, dz) || 1;
    if (f.boss) { bossTouch(S, f, B, kicked, dx / d, dz / d); continue; }
    if (f.hitCd > 0) continue; f.hitCd = 0.5; const was = f.k, res = f.k === 'jar' && !kicked && (B.r < 1.05 || speed < 2.5) ? 'nudge' : strike(S, f, kicked ? 'kick' : 'push', B.r);
    if (res === 'kill') { if (was === 'jar' && B.r < tune.ball_max) B.r += tune.ball_jar; if (!S.ups.includes('core')) { B.vx *= 0.9; B.vz *= 0.9; } }
    else if (res === 'nudge') { f.vx += dx / d * 5; f.vz += dz / d * 5; f.stun = Math.max(f.stun, 0.4); B.vx *= 0.4; B.vz *= 0.4; S.ev.push(['bump', f.x, f.z]); if (S.ups.length < 1) say(S, '눈덩이가 작아요. 키우거나 힘껏 차세요'); }
    else if (res === 'cut') { const k = S.ups.includes('tough') ? 1 - 0.14 / echo(S, 'snow') : 0.62; B.r = Math.max(0.4, B.r * k); f.vx += dx / d * 6; f.vz += dz / d * 6; B.vx *= -0.4; B.vz *= -0.4; S.ev.push(['cut', f.x, f.z]); say(S, '고드름은 눈덩이를 깎아요. 가까이에서 깨뜨리세요'); }
    else if (res === 'stop') { B.vx = -dx / d * 3; B.vz = -dz / d * 3; B.r = Math.max(0.4, B.r - 0.05); S.ev.push(['bump', f.x, f.z]); say(S, '눈장승은 꿈쩍도 안 해요. 고리로 둘러싸세요'); } }
  for (const k of S.kids) if (!k.on && hyp(k.x - B.x, k.z - B.z) < 0.35 + B.r * 0.85) { if (kicked && speed > 5) { k.on = 2; S.lost++; S.ev.push(['kidlost', k.x, k.z]); } else saveKid(S, k); }
}
function saveKid(S, k) { k.on = 1; S.saved++; S.ev.push(['kid', k.x, k.z]); gain(S, 10, k.x, k.z); }
function roll(S, B, dt, kicked) { // snow taken, bare ground and springs melting it, gates and gaps
  const sp = hyp(B.vx, B.vz), kind = kindAt(S, B.x, B.z); B.roll += sp * dt / B.r; const gy = height(S, B.x, B.z) + B.r;
  B.vy -= 22 * dt; B.y += B.vy * dt; if (B.y <= gy) { const was = B.air; if (B.vy < -6 && was) S.ev.push(['land', B.x, B.z, B.r]); B.y = gy; B.vy = B.up ? Math.max(0, B.up) : 0; B.air = 0; } else B.air = B.y > gy + 0.25; B.up = B.gy != null ? (gy - B.gy) / dt * 0.9 : 0; B.gy = gy; if (sp < 9) B.up = 0;
  if (!B.air) { const ember = S.sunT > 0 || (kicked && S.ups.includes('ember')), w = Math.max(0.62 * Math.max(1, S.cell), B.r * 0.85) * (ember ? 1.6 : 1), a = carve(S, B.x, B.z, w, ember), sticky = S.ups.includes('sticky'); S.took = a; if (a > 0) B.r = Math.min(tune.ball_max * (S.L.ride ? 0.62 : 1), B.r + a * tune.ball_grow * (S.L.ride ? 0.62 : 1) * (sticky ? 1.7 * echo(S, 'snow') : 1) / B.r ** (tune.ball_grow_fall - 1));
    else if (kind === 1 && !S.ups.includes('steps') && S.sunT <= 0) B.r = Math.max(0.4, B.r - sp * dt * tune.ball_melt * (sticky ? 1.8 : 1)); if (kind === 3) { B.r = Math.max(0.4, B.r - tune.spa_melt * dt * (S.L.ride ? 1.6 : 1)); if (!(S.t % 0.5 > dt)) S.ev.push(['steam', B.x, B.z]); } }
}
function ballHits(S, B, h, speed, kicked) { // returns true when the ball is used up
  const o = h.o; if (h.k === 'gate') { if (B.r >= o.need || S.sunT > 0) { o.open = 1; B.vx *= 0.7; B.vz *= 0.7; S.ev.push(['gate', o.x, o.z, o.w]); gain(S, 12, o.x, o.z); split(S); } else if (!(o.say > S.t)) { o.say = S.t + 1.5; S.ev.push(['thud', B.x, B.z]); say(S, '문에 새겨진 원만큼 눈덩이를 키워야 해요'); } }
  if (h.k === 'gap') { if (B.r >= o.need) { o.full = 1; o.fx = clamp(B.x, o.x - o.w + B.r, o.x + o.w - B.r); S.ev.push(['fill', o.x, o.z, B.r]); gain(S, 15, o.x, o.z); split(S); return true; } const s = Math.sign(B.z - o.z) || 1; if (kicked) { S.ev.push(['plop', B.x, o.z]); say(S, '골짜기에 퐁당! 더 큰 눈덩이로 메워야 해요'); return true; } B.z = o.z + s * (o.d + B.r * 0.5); B.vz = 0; if (!(o.say > S.t)) { o.say = S.t + 2; say(S, '골짜기 말뚝의 원만큼 커야 메울 수 있어요'); } }
  if (h.k === 'crack' && kicked && B.perfect && B.r >= 0.8) { S.crack.on = 1; S.secret = 1; S.ev.push(['crack', o.x, o.z]); gain(S, 30, o.x, o.z); const two = S.trees.filter(t => !t.on).sort((a, b) => hyp(a.x - o.x, a.z - o.z) - hyp(b.x - o.x, b.z - o.z)).slice(0, S.trees.length > 4 ? 2 : 1); for (const b of two) { carve(S, b.x, b.z, 4, true); wake(S, b); S.ev.push(['bloom', b.x, b.z, 40]); } if (!two.length) power(S, 2); say(S, '까치가 지키던 봄이 깨어났어요!'); } else if (h.k === 'crack' && kicked) say(S, '딱 맞는 순간에 힘껏 차면 깨질 것 같아요');
  return false;
}
const split = S => S.splits.push(+S.t.toFixed(1));
function wake(S, t) { if (t.on) return; t.on = S.t || 0.01; S.ev.push(['tree', t.x, t.z]); split(S); gain(S, 10, t.x, t.z); }
function goalsLeft(S) { return S.trees.filter(t => !t.on).length + S.shrines.filter(t => !t.on).length; }
function kick(S) {
  const P = S.P, B = S.B, t = P.charge, T = tune.charge_time, win = tune.perfect_window * (S.ups.includes('palm') ? 1.7 : 1), pf = P.sure || Math.abs(t - T) <= win / 2 + 1e-6, v = pf ? tune.kick_perfect : tune.kick_speed * clamp(0.35 + 0.65 * Math.min(1, t / T), 0.35, 1) * (t > T + win ? 0.85 : 1);
  P.charging = false; P.charge = 0; P.sure = 0; P.state = 'kick'; P.stT = 0.38; const c = Math.cos(P.dir), s = Math.sin(P.dir), w = 1 / (1 + Math.max(0, B.r - 1.2) * 0.12);
  B.held = false; B.cool = 0.45; B.perfect = pf; B.dmg = pf ? 3 : t / T > 0.6 ? 1.5 : 0.8; B.vx = s * v * w; B.vz = c * v * w; B.free = 0; B.n = 0; S.ev.push(['kick', B.x, B.z, pf, t / T]); if (pf) { S.perfects = (S.perfects || 0) + 1; power(S, tune.energy_perfect * (S.ups.includes('palm') ? 2 : 1)); }
}
function burst(S) {
  const P = S.P, B = S.B; if (!B.on || P.stT > 0.2 && P.state === 'hurt') return; if (B.r < 0.55) { say(S, '조금 더 키운 뒤에 깨뜨리세요'); return; }
  const R = (tune.burst_base + tune.burst_per * B.r) * (S.ups.includes('three') ? 1.1 : 1), r = B.r, x = B.x, z = B.z; S.ev.push(['burst', x, z, R, r]);
  resnow(S, x, z, Math.min(5, r * 1.5)); for (const f of S.foes) if (!f.gone && hyp(f.x - x, f.z - z) < R + f.r) { const d = hyp(f.x - x, f.z - z) || 1; if (strike(S, f, 'burst', r) !== 'kill' && !f.boss) { f.vx += (f.x - x) / d * 11; f.vz += (f.z - z) / d * 11; } } for (const q of S.shots) if (hyp(q.x - x, q.z - z) < R) q.dead = 1;
  if (S.ups.includes('three')) for (let i = 0; i < 3 * (echo(S, 'wind') > 1 ? 2 : 1); i++) { const a = P.dir + i * TAU / 3 + (i > 2 ? 1 : 0); S.minis.push({ x: x + Math.sin(a), z: z + Math.cos(a), vx: Math.sin(a) * 13, vz: Math.cos(a) * 13, r: 0.5, t: 1.3, roll: 0 }); }
  Object.assign(B, { r: tune.ball_start, held: true, perfect: false, vx: 0, vz: 0, cool: 0 }); P.inv = Math.max(P.inv, 0.5); P.charging = false; P.charge = 0; S.burstT = S.t;
}
function gust(S) { // spring wind; once the tiger is himself again, his roar
  const P = S.P, c = tune.energy_cost; if (P.energy < c) { say(S, '봄기운이 모자라요. 고리를 그리거나 완벽하게 차세요'); return; } P.energy -= c; const nT = tagCount(S.ups, 'tiger'), R = (S.roar ? tune.roar_radius : tune.gust_radius) * (S.ups.includes('paw') ? 1.35 + 0.1 * nT : 1); S.ev.push(['gust', P.x, P.z, R, S.roar]); P.state = 'call'; P.stT = 0.5; const a = carve(S, P.x, P.z, 3.2 * (S.roar ? 1.3 : 1), true); S.bloomed += a; if (a > 2) S.ev.push(['bloom', P.x, P.z, a]);
  for (const f of S.foes) if (!f.gone && !f.boss && hyp(f.x - P.x, f.z - P.z) < R) { const d = hyp(f.x - P.x, f.z - P.z) || 1, k = S.ups.includes('paw') ? 19 : 13; f.vx += (f.x - P.x) / d * k; f.vz += (f.z - P.z) / d * k; f.stun = Math.max(f.stun, S.roar ? 2.6 : 1.5); f.st = 'idle'; f.mark && (f.mark.off = 1); gain(S, 1, f.x, f.z, 'gust'); } for (const q of S.shots) if (hyp(q.x - P.x, q.z - P.z) < R) q.dead = 1;
  if (S.boss && hyp(S.boss.x - P.x, S.boss.z - P.z) < R) S.boss.stun = Math.max(S.boss.stun, 0.8);
  if (S.ups.includes('stripe')) P.sure = 1; if (S.roar) for (const t of S.shrines) if (!t.on && hyp(t.x - P.x, t.z - P.z) < R) { t.on = S.t || 0.01; split(S); S.ev.push(['shrine', t.x, t.z, S.shrines.filter(q => q.on).length]); gain(S, 20, t.x, t.z); }
}
function heal(S) { const P = S.P, c = tune.energy_cost; if (P.hp >= P.max) { say(S, '온기가 이미 가득해요'); return; } if (P.energy < c) { say(S, '봄기운이 모자라요. 고리를 그리거나 완벽하게 차세요'); return; } P.energy -= c; P.hp = Math.min(P.max, P.hp + (S.ups.includes('pocket') ? 2 : 1)); S.ev.push(['heal', P.x, P.z]); }
function plant(S) { // the seeds in the hat become a tree, and mine
  const P = S.P; if (!S.carry) { say(S, '모자에 꽃씨가 없어요'); return; } const bonus = S.carry >= 120 ? 1.5 : S.carry >= 60 ? 1.25 : 1, v = Math.round(S.carry * bonus); S.carry = 0; S.banked += v; S.bundle += v; S.planted.push({ x: P.x, z: P.z, t: S.t, cd: 1 }); const a = carve(S, P.x, P.z, 1.8, true); S.bloomed += a; S.ev.push(['plant', P.x, P.z, v, bonus]); P.state = 'call'; P.stT = 0.4;
  let n = 0; while (S.bundle >= tune.bundle_need && n++ < 3) { S.bundle -= tune.bundle_need; S.pity++; const big = S.rng() < tune.big_gift || S.pity >= tune.big_gift_by; if (big) S.pity = 0; const k = big ? 'big' : ['seeds', 'warm', 'power', 'sure'][Math.floor(S.rng() * 4)]; if (big) { P.hp = P.max; S.sunT = tune.sun_time; S.banked += 100; } if (k === 'seeds') S.banked += 15; if (k === 'warm') P.hp = Math.min(P.max, P.hp + 1); if (k === 'power') power(S, 1); if (k === 'sure') P.sure = 1; S.ev.push(['bundle', P.x, P.z, k]); }
}

// ---- loops: snow that is shut in by my own tracks turns to spring ---------------------------------
function flood(S) {
  const { nx, nz, snow, kind } = S, N = nx * nz, lab = S.lab || (S.lab = new Int32Array(N)), stack = S.stack || (S.stack = new Int32Array(N)); lab.fill(0); const size = [0], all = []; let id = 0, big = 0;
  for (let q = 0; q < N; q++) { if (lab[q] || kind[q] === 0 || (kind[q] === 1 && snow[q] < 0.5)) continue; id++; let n = 0, top = 0, area = 0; stack[top++] = q; lab[q] = id; const list = []; while (top) { const c = stack[--top]; list.push(c); if (kind[c] === 1) area++; const x = c % nx; for (const d of [x > 0 ? c - 1 : -1, x < nx - 1 ? c + 1 : -1, c - nx, c + nx]) if (d >= 0 && d < N && !lab[d] && kind[d] !== 0 && !(kind[d] === 1 && snow[d] < 0.5)) { lab[d] = id; stack[top++] = d; } } size[id] = area; all[id] = list; if (area > size[big] || !big) big = id; }
  const max = tune.loop_max * (S.ups.includes('wide') ? 1.5 + 0.2 * tagCount(S.ups, 'bloom') : 1) * echo(S, 'bloom'), c2 = S.cell * S.cell;
  for (let k = 1; k <= id; k++) { const a = size[k] * c2; if (k === big || a > max || a <= 0) continue; let sx = 0, sz = 0, iced = 0; for (const c of all[k]) { if (kind[c] !== 1) { iced++; continue; } snow[c] = 0; S.perm[c] = 1; sx += c % nx; sz += Math.floor(c / nx); } if (!size[k]) continue; const x = S.x0 + (sx / size[k] + 0.5) * S.cell, z = S.z0 + (sz / size[k] + 0.5) * S.cell, inside = e => { const q = at(S, e.x, e.z); return q >= 0 && lab[q] === k; };
    for (const t of S.trees) if (!t.on && inside(t)) wake(S, t); let caught = 0; for (const f of S.foes) if (!f.gone && !(f.rise > 0) && inside(f)) { if (strike(S, f, 'loop', 1) === 'kill') caught++; } for (const d of S.kids) if (!d.on && inside(d) && a > 3) { d.on = 2; S.lost++; S.ev.push(['kidlost', d.x, d.z]); }
    S.bloomed += a; if (a > 5) { gain(S, 2 + a * 0.16, x, z, 'loop'); power(S, a * tune.energy_area * echo(S, 'bloom')); S.loops = (S.loops || 0) + 1; S.ev.push(['bloom', x, z, a, caught]); S.lastLoop = { x, z, a, t: S.t }; if (S.ups.includes('pollen')) { for (const f of S.foes) if (!f.gone && hyp(f.x - x, f.z - z) < 13) f.stun = Math.max(f.stun, 2.5); if (tagCount(S.ups, 'tiger') > 1 || S.roar) pounce(S); } } }
  for (const t of S.trees) if (!t.on) { let w = 0; cells(S, t.x, t.z, 1, q => { if (kind[q] === 1 && snow[q] >= 0.5) w++; }); if (!w) wake(S, t); } // no snow left at its foot: awake, however that came about
}
function pounce(S) { let b = null, bd = 14; for (const f of S.foes) if (!f.gone && !f.boss && !(f.rise > 0)) { const d = hyp(f.x - S.P.x, f.z - S.P.z); if (d < bd) { bd = d; b = f; } } if (b) { S.ev.push(['pounce', b.x, b.z]); kill(S, b, 'tiger'); } }

// ---- soldiers -----------------------------------------------------------------------------------
function mark(S, m) { m.t = 0; S.marks.push(m); return m; }
const inMark = (m, x, z, pad = 0) => { const dx = x - m.x, dz = z - m.z; if (m.k === 'ring') return dx * dx + dz * dz < (m.r + pad) ** 2; const s = Math.sin(m.dir || 0), c = Math.cos(m.dir || 0), f = dx * s + dz * c, l = dx * c - dz * s; if (m.k === 'line') return f > -pad && f < m.len + pad && Math.abs(l) < m.w + pad; if (m.k === 'box') return Math.abs(f) < m.r + pad && Math.abs(l) < m.r + pad; return Math.abs(dx) < m.w + pad; };
function walk(S, f, dx, dz, sp, dt) { // snow soldiers will not step onto spring ground; icicles will
  const a0 = Math.atan2(dx, dz); f.dir += angTo(f.dir, a0) * Math.min(1, dt * 8); const ok = a => f.k === 'spike' || f.boss && f.k !== 'ttuksim' || !isBare(S, f.x + Math.sin(a) * 0.9, f.z + Math.cos(a) * 0.9) || isBare(S, f.x, f.z); for (const o of [0, 0.7, -0.7, 1.3, -1.3]) if (ok(a0 + o)) { f.x += Math.sin(a0 + o) * sp * dt; f.z += Math.cos(a0 + o) * sp * dt; f.walking = 1; return; } f.fenced = S.t;
}
function foeStep(S, f, dt) {
  const P = S.P, dx = P.x - f.x, dz = P.z - f.z, d = hyp(dx, dz) || 1; f.walking = 0; if (f.hitCd > 0) f.hitCd -= dt; if (f.rise > 0) { f.rise -= dt; return; }
  f.y = height(S, f.x, f.z); if (!f.awake) { if (d < 17) { f.awake = 1; S.ev.push(['seen', f.x, f.z]); } else return; }
  f.vx *= Math.exp(-dt * (kindAt(S, f.x, f.z) === 2 ? 1.2 : 4)); f.vz *= Math.exp(-dt * (kindAt(S, f.x, f.z) === 2 ? 1.2 : 4)); const g = slope(S, f.x, f.z); if (f.stun > 0) { f.vx -= g[0] * 5 * dt; f.vz -= g[1] * 5 * dt; } f.x += f.vx * dt; f.z += f.vz * dt;
  if (f.boss) { bossStep(S, f, dt, dx, dz, d); return; } const fast = hyp(f.vx, f.vz);
  if (f.k !== 'spike' && isBare(S, f.x, f.z)) { f.bare += dt; if (f.bare > 0.7) { strike(S, f, 'melt'); return; } } else f.bare = Math.max(0, f.bare - dt); if (kindAt(S, f.x, f.z) === 3) { f.bare += dt * 2.4; if (f.bare > 0.9) { kill(S, f, 'melt'); return; } }
  const h = collide(S, f, f.r, 'foe'); if (h && h.k === 'gap' && fast > 5) { kill(S, f, 'crash'); return; }
  if (f.st === 'dash') { f.t += dt; f.x += Math.sin(f.dir) * tune.dash_speed * dt; f.z += Math.cos(f.dir) * tune.dash_speed * dt; if (h && h.k !== 'wall') { kill(S, f, 'crash'); return; } if (d < f.r + 0.55) hurt(S, f.x, f.z, '고드름병의 돌진'); if (f.t > f.len / tune.dash_speed || h) { f.st = 'rest'; f.t = 0; f.cd = 1.5; } return; }
  if (f.stun > 0) { f.stun -= dt; if (f.mark) { f.mark.off = 1; f.mark = null; } f.st = 'idle'; return; } f.cd -= dt; f.t += dt;
  if (f.st === 'ready') { const T = f.mark ? f.mark.dur : 0.5; if (f.k === 'block') f.dir += angTo(f.dir, f.aim) * Math.min(1, dt * 6); if (f.t >= T) { f.st = 'act'; f.t = 0; f.mark = null; if (f.k === 'spike') { f.st = 'dash'; f.dir = f.aim; S.ev.push(['dash', f.x, f.z]); } } return; }
  if (f.st === 'act') { if (f.t > 0.6) { f.st = 'idle'; f.t = 0; } return; } if (f.st === 'rest') { if (f.t > 1.3) f.st = 'idle'; return; }
  const range = { jar: 10, spike: 8.5, block: 3.3 }[f.k];
  if (f.cd <= 0 && d < range && !S.won && S.t > 1.5 && S.t > (S.turn || 0)) { S.turn = S.t + tune.turn_gap * (S.risk ? 0.7 : 1); f.st = 'ready'; f.t = 0; f.aim = Math.atan2(dx, dz); f.dir = f.aim; const own = S.B.on && S.B.held ? S.B : P;
    if (f.k === 'jar') { f.cd = 3.4 + S.rng() * 1.4; const tx = P.x + own.vx * 0.35, tz = P.z + own.vz * 0.35, T = tune.tell_throw + 0.75; f.mark = mark(S, { k: 'ring', x: tx, z: tz, r: 1.35, dur: T, own: f, hit: m => land(S, m, 1.3, '눈병정의 눈뭉치') }); f.mark.dur = T; S.ev.push(['tellthrow', f.x, f.z]); const m = f.mark; f.mark = { dur: tune.tell_throw, set off(v) { if (!m.shot) m.off = 1; } }; m.from = f; m.arc = tune.tell_throw; }
    if (f.k === 'spike') { f.cd = 3; f.len = 10.5; f.mark = mark(S, { k: 'line', x: f.x, z: f.z, dir: f.aim, len: f.len, w: 0.75, dur: tune.tell_dash, own: f }); S.ev.push(['telldash', f.x, f.z]); }
    if (f.k === 'block') { f.cd = 2.8; f.mark = mark(S, { k: 'box', x: f.x + dx / d * 1.9, z: f.z + dz / d * 1.9, dir: f.aim, r: 2.1, dur: tune.tell_slam, own: f, hit: m => { S.ev.push(['slam', m.x, m.z, 2.1]); resnow(S, m.x, m.z, 3); if (inMark(m, P.x, P.z, 0.2)) hurt(S, f.x, f.z, '눈장승의 내려찍기'); if (S.B.on && inMark(m, S.B.x, S.B.z)) S.B.r = Math.max(0.4, S.B.r * 0.8); } }); S.ev.push(['tellslam', f.x, f.z]); }
    return; }
  const sp = tune.foe_speed * { jar: 1, spike: 1.25, block: 0.62 }[f.k], want = f.k === 'jar' ? 6.5 : f.k === 'spike' ? 6 : 1.5; if (d > want + 0.4) walk(S, f, dx, dz, sp, dt); else if (d < want - 2 && f.k !== 'block') walk(S, f, -dx, -dz, sp * 0.8, dt); else f.dir += angTo(f.dir, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
}
function land(S, m, r, why) { const P = S.P, B = S.B; S.ev.push(['splat', m.x, m.z, m.big]); if (B.on && B.held && hyp(B.x - m.x, B.z - m.z) < B.r * 0.9 + 0.5 && hyp(P.x - m.x, P.z - m.z) > 0.5) { B.r = Math.min(tune.ball_max, B.r + 0.05); S.blocked = (S.blocked || 0) + 1; return; } resnow(S, m.x, m.z, r * 0.9); if (hyp(P.x - m.x, P.z - m.z) < r + 0.25) hurt(S, m.x, m.z, why); }
function raise(S, k, x, z) { const f = mkFoe(S, k, x, z); f.awake = 1; f.rise = 1; S.foes.push(f); S.ev.push(['rise', x, z]); return f; }
function raiseNear(S, k, lo = 9, hi = 14) { for (let i = 0; i < 24; i++) { const a = S.rng() * TAU, q = lo + S.rng() * (hi - lo), x = S.P.x + Math.sin(a) * q, z = S.P.z + Math.cos(a) * q; if (sdf(S, x, z) < -1.2 && kindAt(S, x, z) === 1 && snowAt(S, x, z) > 0.5 && hyp(x, z) < S.ring - 1 && !S.gates.some(g => !g.open && (g.z - z) * (g.z - S.P.z) < 0) && !S.gaps.some(g => !g.full && (g.z - z) * (g.z - S.P.z) < 0)) return raise(S, k, x, z); } }

// ---- bosses --------------------------------------------------------------------------------------
function shrink(S) { S.ringTo = Math.max(12.5, S.ringTo - tune.ring_step); S.ringT = 3; S.ev.push(['ringsoon']); say(S, '눈보라가 마당을 좁혀 와요!'); }
function bossHit(S, f, n) { if (f.inv > S.t || S.won) return; f.hp = Math.max(0, f.hp - n); f.inv = S.t + 1.2; f.hurtT = 0.8; S.ev.push(['bosshit', f.x, f.z, f.hp]); split(S); gain(S, 20, f.x, f.z); if (S.marks.length) for (const m of S.marks) if (m.own === f) m.off = 1; f.st = 'idle'; f.t = 0; f.cd = 1.6; if (f.hp <= 0) { if (f.k === 'sobok' && f.phase < 2) { f.phase++; f.hp = f.max = f.phase === 1 ? 3 : 1; f.st = 'idle'; f.cd = 2.4; f.stun = 1.5; S.ev.push(['phase', f.phase]); shrink(S); resnow(S, 0, 0, S.ringTo); return; } endBoss(S); } else if (f.k !== 'jaeng' || f.hp % 2 === 0) shrink(S); }
function endBoss(S) { S.won = 0.01; S.ev.push(['bossend', S.boss.x, S.boss.z]); if (S.boss.k === 'sobok') { const f = S.boss, a = Math.atan2(-S.P.x, -S.P.z); f.st = 'end'; f.up = 0; f.stun = 0; f.x = S.P.x + Math.sin(a) * 2.6 + 1.6; f.z = S.P.z + Math.cos(a) * 1.5 - 3.4; f.dir = 0.1; } for (const q of S.foes) if (q !== S.boss && !q.gone) { q.gone = 1; S.ev.push(['kill', q.x, q.z, q.k, 'calm']); } S.marks.length = 0; }
function strikeBoss(S, f, how, pow) {
  if (f.inv > S.t || f.st === 'leap') return 'miss';
  if ((f.k === 'ttuksim' || f.k === 'sobok' && f.phase === 1) && how === 'loop') { bossHit(S, f, 1); resnow(S, f.x, f.z, 7); f.st = 'leap'; f.mark = null; f.t = 0; f.tx = 0; f.tz = 0; f.fx = f.x; f.fz = f.z; for (let i = 0; i < 2; i++) raiseNear(S, 'jar'); return 'hit'; }
  if (f.k === 'jaeng' && how === 'burst') { const n = f.stuck > 0 ? (pow >= 1.5 ? 2 : 1) : 0; if (n) { bossHit(S, f, n); f.stuck = Math.min(f.stuck, 0.3); return 'hit'; } say(S, '기둥에 박혔을 때 깨뜨려야 통해요'); return 'miss'; }
  return 'miss';
}
function bossTouch(S, f, B, kicked, nx, nz) {
  if (f.st === 'leap' || f.touch > S.t) return; f.touch = S.t + 0.5; const back = k => { B.vx = -nx * k; B.vz = -nz * k; };
  if (f.k === 'hwiri') { if (B.y + B.r < f.y + f.hover - 0.05) { f.touch = S.t + 0.1; if (kicked || S.t - (f.tip || 0) > 4) { f.tip = S.t; say(S, '할멈 그림자의 원만큼 커야 닿아요'); } return; } if (!kicked) { back(3); say(S, '닿았어요! 이제 힘껏 차세요'); return; } if (f.inv > S.t) return; bossHit(S, f, 1); f.hover = 3 + 0.4 * (5 - f.hp); S.ev.push(['burst', B.x, B.z, 3, B.r]); S.regrab = 1; resnow(S, f.x, f.z, 9); return; }
  if (f.k === 'sobok' && f.phase === 0) { if (kicked && B.r >= 1.35) { if (f.inv <= S.t) { bossHit(S, f, 1); S.ev.push(['burst', B.x, B.z, 3, B.r]); S.regrab = 1; } } else { back(5); if (kicked) say(S, '더 큰 눈덩이를 차야 임금이 흔들려요'); } return; }
  if (f.k === 'sobok' && f.phase === 2 && f.st === 'roll') { const win = B.r > f.size * 0.92; if (win && (kicked || B.r > f.size)) { f.size -= 0.75; S.ev.push(['clash', B.x, B.z, 1]); f.vx = nx * 10; f.vz = nz * 10; B.r = Math.max(0.6, B.r * 0.72); gain(S, 15, f.x, f.z, 'kick'); } else { B.r = Math.max(0.45, B.r * 0.6); back(8); S.ev.push(['clash', B.x, B.z, 0]); } return; }
  if (f.k === 'jaeng') { if (f.stuck > 0 && kicked && B.perfect) { bossHit(S, f, 2); return; } B.r = Math.max(0.45, B.r * (S.ups.includes('tough') ? 0.85 : 0.65)); back(4); S.ev.push(['cut', f.x, f.z]); return; }
  back(4); S.ev.push(['bump', f.x, f.z]); if (f.k === 'ttuksim' && kicked) say(S, '수문장은 밀리지 않아요. 둘레에 고리를 그리세요');
}
function bossStep(S, f, dt, dx, dz, d) {
  const P = S.P, k = f.max - f.hp, L = S.L; f.t += dt; f.cd -= dt; if (f.hurtT > 0) f.hurtT -= dt; if (S.won) return; collide(S, f, f.r, 'foe'); const hr = hyp(f.x, f.z), room = Math.min(S.ring, S.ringTo) - f.r - (f.k === 'ttuksim' || f.k === 'sobok' && f.phase === 1 ? 4.6 : 0); if (hr > room && f.st !== 'leap' && !(f.k === 'sobok' && f.phase === 0)) { const q = hr - Math.min(hr - room, (hr - room > 1 ? 9 : 60) * dt); f.x *= q / hr; f.z *= q / hr; } // there is always room to draw a loop round him
  if (f.stuck > 0) { f.stuck -= dt; if (f.stuck <= 0) { f.st = 'idle'; f.cd = 0.6; } return; } if (f.stun > 0) { f.stun -= dt; return; }
  const slam = (r, T, re, why) => { f.st = 'ready'; f.t = 0; f.aim = f.dir = Math.atan2(dx, dz); const q = Math.min(d, 2.6 + f.r); f.mark = mark(S, { k: 'box', x: f.x + dx / d * q, z: f.z + dz / d * q, dir: f.aim, r, dur: T, own: f, hit: m => { S.ev.push(['slam', m.x, m.z, r]); resnow(S, m.x, m.z, re); if (inMark(m, P.x, P.z, 0.2)) hurt(S, f.x, f.z, why); if (S.B.on && inMark(m, S.B.x, S.B.z)) S.B.r = Math.max(0.45, S.B.r * 0.75); f.st = 'act'; f.t = 0; } }); S.ev.push(['tellslam', f.x, f.z]); };
  const leap = (x, z, r, why) => { const e = hyp(x, z), m = S.ringTo - f.r - 4.6; if (e > m) { x *= m / e; z *= m / e; } f.st = 'leap'; f.t = 0; f.fx = f.x; f.fz = f.z; f.tx = x; f.tz = z; f.mark = mark(S, { k: 'box', x, z, dir: 0, r, dur: 1.25, own: f, hit: m => { S.ev.push(['slam', m.x, m.z, r]); resnow(S, m.x, m.z, r + 2); if (inMark(m, P.x, P.z, 0.2)) hurt(S, m.x, m.z, why); } }); S.ev.push(['leap', f.x, f.z]); };
  const toss = (n, sp) => { for (let i = 0; i < n; i++) { const a = S.rng() * TAU, q = i ? sp * (0.5 + S.rng()) : 0; mark(S, { k: 'ring', x: P.x + Math.sin(a) * q, z: P.z + Math.cos(a) * q, r: 1.5, dur: 1.3 + i * 0.22, own: f, from: f, arc: 0.5 + i * 0.22, hit: m => land(S, m, 1.45, '쏟아지는 눈뭉치') }); } S.ev.push(['tellthrow', f.x, f.z]); };
  if (f.st === 'leap') { const u = clamp(f.t / 1.25, 0, 1); f.x = f.fx + (f.tx - f.fx) * u; f.z = f.fz + (f.tz - f.fz) * u; f.up = Math.sin(Math.PI * u) * 5.5; if (u >= 1) { f.st = 'act'; f.t = 0; f.up = 0; f.cd = 1.5 - 0.2 * k; if (S.t > 3 && f.mark) { f.stun = tune.dizzy - 0.4 * k + 1.3 * S.fails; f.st = 'idle'; f.mark = null; if (!S.dizzySaid) { S.dizzySaid = 1; say(S, '뛰고 나면 어지러워해요. 지금 둘러싸세요!'); } } } return; }
  if (f.st === 'act') { if (f.t > 0.75) { f.st = 'idle'; f.t = 0; } return; } if (f.st === 'ready' && !['jaeng', 'sobok', 'hwiri'].includes(f.k)) { if (f.t > 3) f.st = 'idle'; return; }
  if (f.k === 'ttuksim') { if (f.cd <= 0) { f.n++; if (f.n % 2 === 0) { leap(P.x, P.z, 3.1, '수문장의 뛰어 찍기'); f.cd = 2.6; } else if (d < 6) { slam(2.9, 1.15 - 0.1 * k, 3.4, '수문장의 내려찍기'); f.cd = 3.2 - 0.3 * k; } else { toss(2 + k, 4); f.cd = 2.6; } if (f.n % 5 === 4 && S.foes.filter(q => !q.gone).length < 4) raiseNear(S, 'jar'); return; } if (d > 3.2) walk(S, f, dx, dz, 1.9 + 0.3 * k, dt); if (S.t - f.fenced < 0.1 && f.cd < 1) f.cd = Math.min(f.cd, 0.2); return; }
  if (f.k === 'jaeng') {
    if (f.st === 'ready') { f.dir += angTo(f.dir, f.aim) * Math.min(1, dt * 9); if (f.t >= f.T) { f.st = 'dash'; f.t = 0; f.dir = f.aim; S.ev.push(['dash', f.x, f.z]); } return; }
    if (f.st === 'dash') { const v = 18; f.x += Math.sin(f.dir) * v * dt; f.z += Math.cos(f.dir) * v * dt; if (d < f.r + 0.7) hurt(S, f.x, f.z, '장군의 돌진'); const h = collide(S, f, f.r, 'foe'); if (h && h.k === 'rock') { f.stuck = 3.6; f.left = 0; f.st = 'stuck'; f.t = 0; f.hitWall = S.t; S.ev.push(['stuck', f.x, f.z]); return; } if (hyp(f.x, f.z) > S.ring - f.r - 0.3 || f.t * v > f.len) { f.left = (f.left || 0) - 1; f.st = 'idle'; f.t = 0; f.cd = f.left > 0 ? 0.25 : 2.1; } return; }
    if (f.cd <= 0) { f.n++; if (!(f.left > 0) && f.n % 3 === 0) { toss(3 + Math.floor(k / 2), 5); f.cd = 1.6; if (S.foes.filter(q => !q.gone).length < 3) raiseNear(S, S.rng() < 0.6 ? 'jar' : 'spike'); return; } if (!(f.left > 0)) f.left = 1 + Math.floor(k / 2); f.st = 'ready'; f.t = 0; f.T = 0.95 - 0.07 * k; f.aim = Math.atan2(dx, dz); f.len = 30; f.mark = mark(S, { k: 'line', x: f.x, z: f.z, dir: f.aim, len: 30, w: 1, dur: f.T, own: f }); S.ev.push(['telldash', f.x, f.z]); return; } if (d > 9) walk(S, f, dx, dz, 2.4, dt); else f.dir += angTo(f.dir, Math.atan2(dx, dz)) * dt * 5; return; }
  if (f.k === 'hwiri') {
    f.ang = (f.ang || 0) + dt * (0.5 + 0.12 * k); const R = Math.min(9, S.ring - 3), tx = Math.sin(f.ang) * R * 0.8, tz = Math.cos(f.ang * 1.3) * R * 0.7, e = hyp(tx - f.x, tz - f.z) || 1, v = f.st === 'ready' ? 0.4 : 2.9; f.x += (tx - f.x) / e * Math.min(v * dt, e); f.z += (tz - f.z) / e * Math.min(v * dt, e); f.dir = Math.atan2(dx, dz);
    if (f.st === 'ready') { if (f.t > f.T) { f.st = 'act'; f.t = 0; } return; } if (f.cd <= 0) { f.n++; f.st = 'ready'; f.t = 0; f.T = 1.2; f.cd = 3.4 - 0.4 * k; if (f.n % 3 === 0) { const a = Math.atan2(dx, dz); for (const o of k ? [-0.5, 0, 0.5] : [0]) mark(S, { k: 'line', x: f.x, z: f.z, dir: a + o, len: 24, w: 1.5, wavy: 1, dur: 1.3, own: f, hit: m => { S.ev.push(['blow', m.x, m.z, m.dir]); for (let i = 1; i < 12; i++) resnow(S, m.x + Math.sin(m.dir) * i * 2, m.z + Math.cos(m.dir) * i * 2, 1.7); if (inMark(m, P.x, P.z, 0)) hurt(S, m.x, m.z, '할멈의 눈바람'); } }); S.ev.push(['tellslide', f.x, f.z]); } else { toss(2 + k, 4.5); if (f.n % 4 === 1 && S.foes.filter(q => !q.gone).length < 3 + k) raiseNear(S, k ? 'spike' : 'jar'); } } return; }
  // sobok: he throws, he stamps, and at last he rolls himself
  if (f.phase === 0) { const e = hyp(f.x, f.z + 15); if (e > 0.5) { f.x += (0 - f.x) / e * 4 * dt; f.z += (-15 - f.z) / e * 4 * dt; } f.dir = Math.atan2(dx, dz); if (f.cd <= 0) { f.n++; f.st = 'ready'; f.t = 0; f.cd = 2.9 - 0.3 * k; if (f.n % 4 === 0) raiseNear(S, 'jar'); const a = Math.atan2(dx, dz); for (const o of f.n % 3 === 0 && k ? [-0.35, 0.35] : [0]) mark(S, { k: 'line', x: f.x, z: f.z, dir: a + o, len: 34, w: 1.4, dur: 1.15, own: f, hit: m => { S.shots.push({ k: 'big', x: f.x + Math.sin(m.dir) * 2, z: f.z + Math.cos(m.dir) * 2, vx: Math.sin(m.dir) * 12, vz: Math.cos(m.dir) * 12, r: 1.25, t: 3.2, roll: 0 }); S.ev.push(['hurl', f.x, f.z]); f.st = 'act'; f.t = 0; } }); S.ev.push(['telldash', f.x, f.z]); } return; }
  if (f.phase === 1) { if (f.st === 'ready') { if (f.t > 2.5) f.st = 'idle'; return; } if (f.cd <= 0) { f.n++; if (f.n % 2 === 0 || d > 9) { leap(P.x, P.z, 3.4, '임금의 뛰어 찍기'); f.cd = 2.9; } else { slam(3.2, 1.05, 3.6, '임금의 내려찍기'); f.cd = 2.9; } if (f.n % 4 === 1) raiseNear(S, S.rng() < 0.5 ? 'spike' : 'jar'); return; } if (d > 4) walk(S, f, dx, dz, 2, dt); return; }
  if (f.st !== 'roll') { f.st = 'roll'; f.size = 3.0; f.t = 0; f.vx = f.vz = 0; S.ev.push(['curl', f.x, f.z]); say(S, '봄 땅으로 꾀어내면 임금의 눈덩이가 녹아요!'); }
  f.r = f.size * 0.85; if (f.t < 1.4) return; const a = Math.atan2(dx, dz), acc = 11, m = 6.6 + Math.max(0, 2.4 - f.size); f.vx += Math.sin(a) * acc * dt; f.vz += Math.cos(a) * acc * dt; const v = hyp(f.vx, f.vz); if (v > m) { f.vx *= m / v; f.vz *= m / v; } f.dir = Math.atan2(f.vx, f.vz); f.x += f.vx * dt * 0.6; f.z += f.vz * dt * 0.6; f.roll = (f.roll || 0) + v * dt / f.size;
  const bare = carve(S, f.x, f.z, f.size * 0.6) < 0.02; if (isBare(S, f.x, f.z) && bare) { f.size -= 0.2 * dt; if (!(S.t % 0.4 > dt)) S.ev.push(['steam', f.x, f.z]); } const hr2 = hyp(f.x, f.z); if (hr2 > S.ring - f.size - 0.2) { f.vx *= -0.5; f.vz *= -0.5; } if (d < f.size * 0.8 + 0.4) { if (hurt(S, f.x, f.z, '굴러온 눈임금')) { f.vx *= -0.6; f.vz *= -0.6; } } if (f.size <= 1.35) { f.hp = 0; S.ev.push(['bosshit', f.x, f.z, 0]); split(S); endBoss(S); }
}

// ---- one step -------------------------------------------------------------------------------------
/** I: {mx, mz} -1..1, act (held), burst, gust, heal, bank (pressed this step) */
function stepRun(S, I, dt) {
  const P = S.P, B = S.B; S.t += dt; S.took = 0; if (S.msgT > 0) S.msgT -= dt; if (P.inv > 0) P.inv -= dt; if (P.stT > 0) { P.stT -= dt; if (P.stT <= 0 && P.state !== 'idle') P.state = 'idle'; } if (S.dead) { S.dead += dt; return; } if (S.won) { S.won += dt; if (S.L.boss) return; }
  if (S.comboT > 0) { S.comboT -= dt; if (S.comboT <= 0) { S.combo = 0; S.ev.push(['comboend']); } } if (S.sunT > 0) { const was = S.sunT; S.sunT -= dt; if (was > 3 && S.sunT <= 3) S.ev.push(['sunlow']); if (S.sunT <= 0) S.ev.push(['sunoff']); }
  if (S.L.ride) { rideStep(S, I, dt); return; }
  if (I.gust) gust(S); if (I.heal) heal(S); if (I.bank) plant(S); if (I.burst) burst(S);
  let mx = I.mx || 0, mz = I.mz || 0; const ml = hyp(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; } const stunned = P.state === 'hurt' && P.stT > 0.15; if (stunned) mx = mz = 0;
  if (B.on && B.held) { // pushing: the ball is the one that moves, the child follows behind it
    const kind = kindAt(S, B.x, B.z), bare = isBare(S, B.x, B.z), g = slope(S, B.x, B.z), up = S.ups.includes('steps') && bare ? 1.35 * echo(S, 'bloom') : 1, v = tune.push_speed / (1 + tune.weight * B.r) * (bare ? tune.track_bonus * up : 1) * (P.charging ? 0.4 : 1) * (S.sunT > 0 ? 1.35 : 1), a = 30 / (1 + 0.55 * B.r) * (kind === 2 ? tune.ice_grip : 1), dx = mx * v - B.vx, dz = mz * v - B.vz, l = hyp(dx, dz), q = Math.min(l, a * dt); if (l > 1e-6) { B.vx += dx / l * q; B.vz += dz / l * q; } B.vx -= g[0] * tune.slope_pull * dt * 0.8; B.vz -= g[1] * tune.slope_pull * dt * 0.8;
    if (ml > 0.15) P.dir += angTo(P.dir, Math.atan2(mx, mz)) * Math.min(1, dt * 9 / (1 + 0.28 * B.r)); wind(S, B, dt);
    B.x += B.vx * dt; B.z += B.vz * dt; const sp = hyp(B.vx, B.vz), h = collide(S, B, B.r, 'ball'); if (h) { const vn = B.vx * h.nx + B.vz * h.nz; if (vn < 0) { B.vx -= h.nx * vn; B.vz -= h.nz * vn; } if (h.o && ballHits(S, B, h, sp, false)) { B.on = false; B.cool = 0.3; } if (h.k === 'wall' && B.r > 1.3 && sp > 2 && sdf(S, B.x + Math.sin(P.dir) * (B.r + 1.5), B.z + Math.cos(P.dir) * (B.r + 1.5)) < -0.6 && !S.narrowSaid) { S.narrowSaid = 1; say(S, '너무 커서 못 지나가요. 깨뜨리면 작아져요'); } }
    roll(S, B, dt, false); ballTouches(S, B, sp, false); const back = B.r * 0.86 + 0.4; P.x = B.x - Math.sin(P.dir) * back; P.z = B.z - Math.cos(P.dir) * back; P.vx = B.vx; P.vz = B.vz; const keep = { x: P.x, z: P.z }; if (sdf(S, P.x, P.z) > -0.3) { collide(S, keep, 0.3, 'foe'); P.x = keep.x; P.z = keep.z; } for (const [g, pad] of [...S.gates.filter(q => !q.open).map(q => [q, 0.75]), ...S.gaps.filter(q => !q.full).map(q => [q, q.d + 0.35])]) if (Math.abs(P.x - g.x) < g.w + 1 && Math.abs(P.z - g.z) < pad + 3) { const s = Math.sign(B.z - g.z) || 1; if ((P.z - g.z) * s < pad) P.z = g.z + s * pad; } // the child never ends up beyond a shut door
    if (P.state === 'idle' || P.state === 'push' || P.state === 'run') P.state = ml > 0.15 || sp > 1 ? 'push' : 'idle';
    if (I.act && !stunned) { if (!P.charging && !P.lock) { P.charging = true; P.charge = 0; S.ev.push(['charge']); } if (P.charging) { const was = P.charge; P.charge += dt; if (was < tune.charge_time && P.charge >= tune.charge_time) S.ev.push(['meet']); if (P.charge > tune.charge_time * 2.2) P.charge = tune.charge_time * 2.2; } } else { if (P.charging) { if (P.charge > 0.08) kick(S); else P.charging = false; } P.lock = false; }
  } else { // on foot
    const kind = kindAt(S, P.x, P.z), bare = isBare(S, P.x, P.z), v = tune.run_speed * (bare ? 1.15 : 1), a = 60 * (kind === 2 ? 0.3 : 1), dx = mx * v - P.vx, dz = mz * v - P.vz, l = hyp(dx, dz), q = Math.min(l, a * dt); if (l > 1e-6) { P.vx += dx / l * q; P.vz += dz / l * q; } wind(S, P, dt); P.x += P.vx * dt; P.z += P.vz * dt; collide(S, P, 0.38, 'kid'); if (ml > 0.15) P.dir += angTo(P.dir, Math.atan2(mx, mz)) * Math.min(1, dt * 14); if (['idle', 'push', 'run'].includes(P.state)) P.state = ml > 0.15 ? 'run' : 'idle'; P.charging = false;
    const fresh = () => { if (snowAt(S, P.x, P.z) > 0.5 || snowAt(S, P.x + Math.sin(P.dir), P.z + Math.cos(P.dir)) > 0.5 || S.regrab) { if (B.on) { S.ev.push(['crumble', B.x, B.z, B.r]); resnow(S, B.x, B.z, B.r * 1.1); } Object.assign(B, { on: true, held: true, r: tune.ball_start, x: P.x + Math.sin(P.dir) * 0.05, z: P.z + Math.cos(P.dir) * 0.05, vx: P.vx, vz: P.vz, vy: 0, perfect: false, gy: null }); B.y = height(S, B.x, B.z) + B.r; P.lock = true; S.ev.push(['scoop', P.x, P.z]); return true; } say(S, '여기는 눈이 없어요. 눈 있는 곳에서 뭉쳐요'); return false; };
    if (S.regrab && (B.cool -= dt) <= 0) { fresh(); S.regrab = 0; } else if (I.act && !P.lock) { P.lock = true; if (!stunned && B.cool <= 0) fresh(); } if (!I.act) P.lock = false; if (!B.on) B.cool -= dt;
  }
  if (B.on && !B.held) { // kicked away: it rolls by itself, takes snow, follows the slope
    B.cool -= dt; B.free += dt; let sp = hyp(B.vx, B.vz); const kind = kindAt(S, B.x, B.z), g = slope(S, B.x, B.z), dr = tune.kick_drag * (sp < 3.5 ? 0.2 : 1) * (kind === 2 ? 0.25 : isBare(S, B.x, B.z) ? 0.7 : 1) / (S.ups.includes('core') ? 2 * echo(S, 'wind') : 1), q = Math.max(0, sp - dr * dt) / (sp || 1); if (!B.air) { B.vx = B.vx * q - g[0] * tune.slope_pull * 1.3 * dt; B.vz = B.vz * q - g[1] * tune.slope_pull * 1.3 * dt; } wind(S, B, dt);
    if (S.ups.includes('curl') && sp > 4) { let b = null, bd = 9; for (const f of S.foes) if (!f.gone && !(f.rise > 0)) { const d = hyp(f.x - B.x, f.z - B.z); if (d < bd) { bd = d; b = f; } } if (b) { const a = Math.atan2(B.vx, B.vz), n = a + clamp(angTo(a, Math.atan2(b.x - B.x, b.z - B.z)), -2.6 * dt, 2.6 * dt); sp = hyp(B.vx, B.vz); B.vx = Math.sin(n) * sp; B.vz = Math.cos(n) * sp; } }
    const sub = Math.ceil(sp * dt / 0.3) || 1; for (let i = 0; i < sub && B.on; i++) { B.x += B.vx * dt / sub; B.z += B.vz * dt / sub; const h = collide(S, B, B.r, 'ball'); if (h) { const vn = B.vx * h.nx + B.vz * h.nz; if (h.o && ballHits(S, B, h, sp, true)) { B.on = false; B.cool = 0.2; } else if (vn < 0) { B.vx -= h.nx * vn * 1.5; B.vz -= h.nz * vn * 1.5; if (vn < -5) S.ev.push(['thud', B.x, B.z]); } } roll(S, B, dt / sub, true); ballTouches(S, B, hyp(B.vx, B.vz), true); }
    if (S.regrab) { B.on = false; B.cool = 0.25; } else if (B.on && B.cool <= 0 && hyp(P.x - B.x, P.z - B.z) < B.r * 0.86 + 0.75 && hyp(B.vx, B.vz) < 9) { B.held = true; B.perfect = false; P.dir = Math.atan2(B.x - P.x, B.z - P.z); P.lock = true; S.ev.push(['grab']); }
  }
  P.y = height(S, P.x, P.z); minis(S, dt); world(S, dt);
  const ok = sdf(S, P.x, P.z) < 0 && isFinite(P.x + P.z + B.x + B.z); if (ok && S.t % 1 < dt) S.safe = [P.x, P.z]; if (!ok && sdf(S, P.x, P.z) > 1.5 || !isFinite(P.x + P.z)) unstick(S); // a last resort: back to the last good place
  S.stuckT = ml > 0.5 && hyp(P.vx, P.vz) < 0.15 && !P.charging && !stunned ? S.stuckT + dt : 0; if (S.stuckT > 4 && !(S.B.on && S.B.held && S.B.r > 1.2)) unstick(S);
}
function unstick(S) { const [x, z] = S.safe; S.P.x = x; S.P.z = z; S.P.vx = S.P.vz = 0; if (!isFinite(S.P.dir)) S.P.dir = Math.PI; Object.assign(S.B, { x, z, vx: 0, vz: 0, on: true, held: true, r: clamp(S.B.r || 0.5, 0.4, 1) }); S.stuckT = 0; S.unstuck = (S.unstuck || 0) + 1; }
function wind(S, e, dt) { e.vx += S.wind[0] * dt; e.vz += S.wind[1] * dt; }
function minis(S, dt) { for (const m of S.minis) { m.t -= dt; m.x += m.vx * dt; m.z += m.vz * dt; m.roll += 20 * dt; carve(S, m.x, m.z, 0.5); const h = collide(S, m, m.r, 'foe'); if (h) m.t = Math.min(m.t, 0.05); for (const f of S.foes) if (!f.gone && !f.boss && hyp(f.x - m.x, f.z - m.z) < f.r + 0.6) { strike(S, f, f.k === 'spike' ? 'burst' : 'kick', 0.5); m.t = 0; } } S.minis = S.minis.filter(m => m.t > 0); }
function world(S, dt) { // soldiers, warnings, shots, children, wind, avalanches, the closing storm, the way out
  const P = S.P, B = S.B, L = S.L;
  for (const f of S.foes) if (!f.gone) foeStep(S, f, dt); S.foes = S.foes.filter(f => !f.gone);
  for (const m of S.marks) { m.t += dt; if (m.from && m.t >= m.arc) m.shot = 1; if (m.off && !(m.from && m.shot)) { m.dead = 1; continue; } if (m.own && m.own.gone && !m.shot) { m.dead = 1; continue; } if (m.t >= m.dur) { m.dead = 1; if (m.hit) m.hit(m); } } S.marks = S.marks.filter(m => !m.dead);
  for (const q of S.shots) { q.t -= dt; q.x += q.vx * dt; q.z += q.vz * dt; q.roll += 9 * dt; carve(S, q.x, q.z, q.r * 0.7); if (hyp(q.x - P.x, q.z - P.z) < q.r + 0.3) { hurt(S, q.x, q.z, '굴러온 눈덩이'); q.dead = 1; } if (B.on && hyp(q.x - B.x, q.z - B.z) < q.r + B.r * 0.9) { q.dead = 1; if (B.r >= q.r * 0.9) { B.r = Math.min(tune.ball_max, B.r + 0.18); gain(S, 6, q.x, q.z, 'kick'); } else B.r = Math.max(0.45, B.r * 0.6); S.ev.push(['splat', q.x, q.z, 1]); } if (sdf(S, q.x, q.z) > -0.5) q.dead = 1; if (q.t <= 0 || q.dead) { q.t = -1; S.ev.push(['splat', q.x, q.z, 1]); } } S.shots = S.shots.filter(q => q.t > 0);
  for (const k of S.kids) { k.t += dt; if (!k.on && hyp(k.x - P.x, k.z - P.z) < 1.5) saveKid(S, k); }
  for (const i of S.items) { i.t += dt; const o = B.on && B.held ? B : P, d = Math.min(hyp(i.x - P.x, i.z - P.z), hyp(i.x - o.x, i.z - o.z) - (o.r || 0)); if (d < 1.1) { i.got = 1; if (i.k === 'seed') { S.ev.push(['seed', i.x, i.z]); gain(S, 2, i.x, i.z); } else { S.sunT = tune.sun_time + (S.ups.includes('dawn') ? 4 : 0) * echo(S, 'sun'); S.ev.push(['sunon', i.x, i.z]); } } if (i.k === 'sun' && i.t > 14) i.got = 1; } S.items = S.items.filter(i => !i.got);
  if (S.sunT > 0) for (const f of S.foes) if (!f.gone && !f.boss && hyp(f.x - P.x, f.z - P.z) < 1.8) strike(S, f, 'sun');
  if (S.ups.includes('prowl') && (S.prowlT -= dt) <= 0) { S.prowlT = 7 / echo(S, 'tiger'); pounce(S); }
  if (S.ups.includes('orchard')) for (const t of S.planted) { t.cd -= dt; if (t.cd <= 0) for (const f of S.foes) if (!f.gone && !f.boss && hyp(f.x - t.x, f.z - t.z) < 7.5) { t.cd = 2.6 / echo(S, 'sun'); f.stun = Math.max(f.stun, 1); f.shotN = (f.shotN || 0) + 1; S.ev.push(['petalshot', t.x, t.z, f.x, f.z]); if (f.shotN > 2) kill(S, f, 'plant'); break; } }
  const left = goalsLeft(S); if (L.flow && left > 0 && !S.won) { const cap = (S.risk ? 5 : 3) + (L.ch > 2 ? 1 : 0) - (S.fails > 1 ? 1 : 0); S.flowT -= dt; if (S.flowT <= 0) { S.flowT = tune.flow_every * (S.risk ? 0.7 : 1) * (S.fails ? 1.3 : 1); if (S.foes.length < cap + 3 && S.foes.filter(f => f.awake).length < cap) raiseNear(S, L.flow[Math.floor(S.rng() * L.flow.length)]); } }
  if (L.trees && left === 0 && !S.calm) { S.calm = true; S.ev.push(['calm']); for (const f of S.foes) { f.gone = 1; S.ev.push(['kill', f.x, f.z, f.k, 'calm']); } S.foes = []; S.marks = []; say(S, '눈병정이 물러갔어요. 문으로 천천히 가요'); }
  if (!L.ride && (S.lowT = (S.lowT || 1) - dt) <= 0) { S.lowT = 1; let a = 0, n = 0; cells(S, B.x, B.z, 11, q => { if (S.kind[q] === 1) { n++; a += S.snow[q] > 0.5 ? 1 : 0; } }); if (n && a / n < 0.3 && (!S.calm || S.gates.some(g => !g.open) || S.gaps.some(g => !g.full)) && !(S.fall > 0)) { S.fall = 3; S.ev.push(['snowfall']); say(S, '눈구름이 지나가며 눈을 더 뿌려요'); } } // the snow never runs out for good
  if (S.fall > 0) { S.fall -= dt; cells(S, B.x, B.z, 13, q => { if (S.kind[q] === 1 && S.snow[q] < 1 && (!S.perm[q] || q * 7 % 5 < 2)) S.snow[q] = Math.min(1, S.snow[q] + dt * 0.45); }); }
  if (L.wind) { S.windT -= dt; if (S.windT < 1.6 && !S.windSaid) { S.windSaid = 1; S.ev.push(['windsoon']); } if (S.windT <= 0) { S.blow = 3.2; S.windT = 11; S.windSaid = 0; S.windDir = (S.windDir || 1) * -1; S.ev.push(['windon']); } if (S.blow > 0) { S.blow -= dt; S.wind = [S.windDir * 5.5, 1.5]; } else S.wind = [0, 0]; for (let n = 0, N = S.snow.length, k = dt * (S.blow > 0 ? 0.16 : 0.025); n < N; n++) if (S.kind[n] === 1 && !S.perm[n] && S.snow[n] < 1) { S.snow[n] = Math.min(1, S.snow[n] + k); } }
  if (S.risk && !L.boss && left > 0) { S.slideT -= dt; if (S.slideT <= 0) { S.slideT = 8 + S.rng() * 4; const x = P.x + (B.held ? B.vx : P.vx) * 0.8; mark(S, { k: 'wave', x, z: P.z, w: 2.6, dur: tune.tell_slide, hit: m => { S.ev.push(['slide', m.x, m.z, m.w]); for (let z = P.z - 26; z < P.z + 16; z += 2) if (sdf(S, m.x, z) < 0) resnow(S, m.x, z, m.w * 0.95); for (const f of S.foes) if (!f.boss && Math.abs(f.x - m.x) < m.w) { f.vz += 14; f.stun = 1.5; } if (Math.abs(P.x - m.x) < m.w + 0.2) { if (hurt(S, P.x, P.z - 2, '눈사태')) { const o = B.on && B.held ? B : P; o.vz += 8; } } } }); S.ev.push(['tellslide', x, P.z]); } }
  if (L.chase) { const near = S.chaseZ - P.z, sp = left ? 0.62 : 0.3; S.chaseZ = Math.min(S.chaseZ - sp * (S.fails ? 0.75 : 1) * dt * (near > 34 ? 2.2 : 1), P.z + 46); for (const o of [...S.trees.filter(q => !q.on).map(q => q.z + 6), ...S.gates.filter(q => !q.open).map(q => q.z + 9), ...S.gaps.filter(q => !q.full).map(q => q.z + 11)]) S.chaseZ = Math.max(S.chaseZ, o); /* it never cuts off what is still asleep */ if (near < 7 && !S.chaseSaid) { S.chaseSaid = 1; say(S, '눈보라가 등 뒤까지 왔어요!'); S.ev.push(['ringsoon']); } if (near > 12) S.chaseSaid = 0; if (near < 0) { S.coldT = (S.coldT || 0) + dt; if (S.coldT > 1) { S.coldT = 0; hurt(S, P.x, P.z + 2, '뒤따라온 눈보라'); } } else S.coldT = 0; }
  if (L.boss) { if (S.ringT > 0) S.ringT -= dt; else if (S.ring > S.ringTo) S.ring = Math.max(S.ringTo, S.ring - 1.3 * dt); if (hyp(P.x, P.z) > S.ring + 0.3) { S.coldT = (S.coldT || 0) + dt; if (S.coldT > 1.6) { S.coldT = 0; hurt(S, P.x * 1.1, P.z * 1.1, '좁아지는 눈보라'); } } else S.coldT = 0; }
  if (S.dirty && (S.floodT -= dt) <= 0) { S.dirty = false; S.floodT = 0.18; flood(S); }
  S.trailT -= dt; if (S.trailT <= 0) { S.trailT = 0.25; S.trail.push(+P.x.toFixed(1), +P.z.toFixed(1), +(B.on ? B.r : 0.3).toFixed(1)); }
  if (!L.boss && L.exit && !S.won && left === 0 && hyp(P.x - L.exit[0], P.z - L.exit[1]) < 2.4 + (B.held ? B.r : 0)) { S.won = 0.01; S.ev.push(['exit', P.x, P.z]); }
}
/** how far along the road, 0 to 1: trees, gates, gaps and shrines, a boss's life, or metres of slope */
function progress(S) { if (S.won) return 1; if (S.L.ride) return clamp((16 - S.B.z) / (S.L.len + 16), 0, 1); if (S.boss) { const f = S.boss; if (f.k === 'sobok') return clamp([0, 0.4, 0.7][f.phase] + [0.4, 0.3, 0.3][f.phase] * (f.phase === 2 ? clamp((3 - (f.size || 3)) / 1.65, 0, 1) : 1 - f.hp / f.max), 0, 0.99); return 1 - f.hp / f.max; } return (S.total - 1 - goalsLeft(S) - S.gates.filter(g => !g.open).length - S.gaps.filter(g => !g.full).length) / S.total; }

// ---- the avalanche: riding on top of the ball ---------------------------------------------------------
function rideStep(S, I, dt) {
  const P = S.P, B = S.B, L = S.L, u = clamp(-B.z / L.len, 0, 1), R = S.risk ? 1.12 : 1; let mx = clamp(I.mx || 0, -1, 1); if (I.burst) { if (B.r > 0.85) { S.ev.push(['burst', B.x, B.z, 2 + B.r * 1.7, B.r]); for (const f of S.foes) if (!f.gone && hyp(f.x - B.x, f.z - B.z) < 2.4 + B.r * 1.7) strike(S, f, f.k === 'spike' ? 'burst' : 'kick', B.r); B.r = 0.8; } } if (I.bank) plant(S); if (I.heal) heal(S); if (I.gust) { const e = P.energy; gust(S); if (P.energy < e) S.slide += 16; }
  if (I.act) { if (!P.charging && !P.lock) { P.charging = true; P.charge = 0; S.ev.push(['charge']); } if (P.charging) { const w = P.charge; P.charge = Math.min(P.charge + dt, tune.charge_time * 2.2); if (w < tune.charge_time && P.charge >= tune.charge_time) S.ev.push(['meet']); } } else { if (P.charging && P.charge > 0.08) { const pf = P.sure || Math.abs(P.charge - tune.charge_time) <= tune.perfect_window * (S.ups.includes('palm') ? 1.7 : 1) / 2 + 1e-6; S.boost = pf ? 1.5 : 0.5; S.boostP = pf; P.sure = 0; S.ev.push(['kick', B.x, B.z, pf, P.charge / tune.charge_time]); if (pf) { S.perfects = (S.perfects || 0) + 1; power(S, tune.energy_perfect); } } P.charging = false; P.charge = 0; P.lock = false; }
  if (S.boost > 0) S.boost -= dt; const bare = isBare(S, B.x, B.z), v = (tune.ride_speed + tune.ride_gain * u) * R * (S.boost > 0 ? (S.boostP ? 1.55 : 1.2) : 1) * (S.slowT > 0 ? 0.55 : 1) * (S.fails ? 0.94 : 1); if (S.slowT > 0) S.slowT -= dt; B.vz += (-v - B.vz) * Math.min(1, dt * 2.5); const st = tune.ride_steer / (1 + 0.1 * B.r); B.vx += (mx * st - B.vx) * Math.min(1, dt * (B.air ? 1.5 : 5)); if (S.won) B.vz *= 0.97;
  const z0 = B.z; B.x += B.vx * dt; B.z += B.vz * dt; const lim = L.half - B.r * 0.8; if (Math.abs(B.x) > lim) { B.x = Math.sign(B.x) * lim; B.vx *= -0.3; }
  const crash = (why, x, z, soft) => { if (S.sunT > 0) return; B.r = Math.max(0.6, B.r * 0.7); S.slowT = 0.5; if (!soft) hurt(S, x, z, why); S.ev.push(['clash', x, z, 0]); };
  if (!B.air) for (const o of S.rocks) if (!o.gone && Math.abs(o.z - B.z) < 4 && hyp(o.x - B.x, o.z - B.z) < o.r + B.r * 0.75) { if ((S.boost > 0 && S.boostP && B.r > 1) || S.sunT > 0 || B.r > 2.15) { o.gone = 1; B.r = Math.max(0.6, B.r - 0.12); gain(S, 5, o.x, o.z, 'kick'); S.ev.push(['gate', o.x, o.z, 1]); } else { o.gone = 1; crash('바위', o.x, o.z); } }
  for (const g of S.gates) if (!g.open && z0 > g.z && B.z <= g.z) { const nar = S.narrows.find(n => Math.abs(n[1] - g.z) < 1 && Math.abs(n[0] - B.x) < n[2] + 1.6); if (Math.abs(B.x - g.x) < g.w) { g.open = 1; if (B.r >= g.need || S.sunT > 0) { gain(S, 14, B.x, g.z, 'kick'); S.ev.push(['gate', g.x, g.z, g.w]); } else { S.ev.push(['gate', g.x, g.z, g.w]); crash('덜 자란 눈덩이로 받은 얼음 문', B.x, g.z); say(S, '원보다 작으면 좁은 틈으로 가요'); } } else if (nar) { if (B.r <= nar[2]) { B.x += (nar[0] - B.x) * 0.6; gain(S, 10, B.x, g.z, 'push'); S.ev.push(['thread', B.x, g.z]); } else { crash('눈덩이보다 좁은 틈', B.x, g.z); B.r = Math.min(B.r, nar[2]); say(S, '틈보다 커요. X로 눈덩이를 줄여요'); } } }
  const c = S.crack; if (c && !c.on && z0 > c.z && B.z <= c.z && Math.abs(B.x - c.x) < 2.2) { if (S.boost > 0 && S.boostP) { c.on = 1; S.secret = 1; gain(S, 30, c.x, c.z); S.ev.push(['crack', c.x, c.z]); S.ev.push(['warp']); B.z -= 120; S.slide += 30; say(S, '까치의 지름길! 훌쩍 내려왔어요'); } else { c.on = 2; crash('금 간 바위', c.x, c.z); } }
  roll(S, B, dt, true); const gy = height(S, B.x, B.z) + B.r; if (B.y > gy + 7) B.y = gy + 7; for (const f of S.foes) if (!f.gone && Math.abs(f.z - B.z) < 30) { f.y = height(S, f.x, f.z); f.awake = 1; f.dir = Math.atan2(B.x - f.x, B.z - f.z); if (!B.air && hyp(f.x - B.x, f.z - B.z) < f.r + B.r * 0.9) { if (f.k === 'jar') { kill(S, f, 'push'); B.r += 0.07; } else if (S.sunT > 0 || S.boost > 0 && S.boostP) kill(S, f, 'kick'); else { f.gone = 1; crash('고드름병', f.x, f.z); } } } S.foes = S.foes.filter(f => !f.gone && f.z < B.z + 20);
  for (const k of S.kids) if (!k.on && Math.abs(k.z - B.z) < 2 && Math.abs(k.x - B.x) < 2.4 + B.r * 0.5) saveKid(S, k); for (const i of S.items) { if (Math.abs(i.z - B.z) < 2 && Math.abs(i.x - B.x) < 1 + B.r) { i.got = 1; S.ev.push(['seed', i.x, i.z]); gain(S, 2, i.x, i.z); } } S.items = S.items.filter(i => !i.got && i.z < B.z + 20);
  S.rocks = S.rocks.filter(o => !o.gone && o.z < B.z + 30); if (S.sunT <= 0 && !S.sunDone && S.beaten > 7) { S.sunDone = 1; S.sunT = tune.sun_time * 0.7; S.ev.push(['sunon', B.x, B.z]); }
  const back = (tune.ride_speed + tune.ride_gain * u) * R * (S.fails ? 0.9 : 1) * 0.995; S.slide = Math.min(60, S.slide + (-B.vz - back) * dt); if (S.slide < 18 && !S.slideSaid) { S.slideSaid = 1; S.ev.push(['ringsoon']); } if (S.slide > 26) S.slideSaid = 0; if (S.slide < 4) { S.slide = 26; if (!hurt(S, B.x, B.z + 3, '눈사태')) P.inv = 0; }
  P.x = B.x; P.z = B.z; P.y = B.y + B.r * 0.96; P.dir = Math.atan2(B.vx * 0.5, B.vz); P.vx = B.vx; P.vz = B.vz; if (P.state === 'idle' || P.state === 'run') P.state = 'run'; S.trailT -= dt; if (S.trailT <= 0) { S.trailT = 0.5; S.trail.push(+B.x.toFixed(1), +B.z.toFixed(1), +B.r.toFixed(1)); } if (Math.floor(-z0 / 200) < Math.floor(-B.z / 200)) split(S);
  if (B.z < -L.len && !S.won) { S.won = 0.01; S.ev.push(['exit', B.x, B.z]); }
}
if (typeof module !== 'undefined') module.exports = {};
