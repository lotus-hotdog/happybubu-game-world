// PROTOTYPE - NOT FOR PRODUCTION
// The rules of the game: the map, paths, orders, fights, raids. It draws nothing and reads no clock.
'use strict';
const KINDS = { // role: foot beats swift, swift beats shot, shot beats foot
  worker: { name: '일꾼', role: 'work', pop: 1, r: .34 }, spear: { name: '창병', role: 'foot', pop: 1, r: .36 },
  archer: { name: '궁수', role: 'shot', pop: 1, r: .34 }, horse: { name: '기마병', role: 'swift', pop: 2, r: .52 }, cart: { name: '화차', role: 'siege', pop: 3, r: .6 },
  club: { name: '방망이 도깨비', role: 'foot', cost: 1, r: .4 }, fox: { name: '불여우', role: 'swift', cost: 1.15, r: .42 }, sling: { name: '외눈 돌팔매', role: 'shot', cost: 1.1, r: .38 },
  giant: { name: '두억시니', role: 'foot', cost: 4.2, r: .85 }, king: { name: '도깨비 대왕', role: 'king', cost: 0, r: 1.1 },
};
const BUILDS = {
  hall: { name: '관아', w: 3, trains: ['worker'] }, house: { name: '초가집', w: 2 }, barracks: { name: '훈련장', w: 3, trains: ['spear', 'archer', 'horse', 'cart'] },
  tower: { name: '망루', w: 2 }, den: { name: '도깨비굴', w: 4 }, totem: { name: '가시 장승', w: 1 },
};
const BEATS = { foot: 'swift', swift: 'shot', shot: 'foot' };

const Sim = (() => {
  const W = 64, H = 48, N = W * H;
  const FREE = 0, ROCK = 1, WATER = 2, TREE = 3, BUILT = 4, PADDY = 5, KEEP = 6; // KEEP: open ground nobody may build on
  // ---- The land: the same every game ------------------------------------------------------
  const RIVER = [[-24, 6], [0, 12], [14, 15], [26, 22], [38, 26], [50, 33], [64, 38], [92, 46]];
  const ROCKS = [[30, 40, 2.8], [31, 44, 3.3], [32, 48, 3.2], [43, 38, 2.2], [45, 41, 1.6], [22, 8, 2.7], [24, 12, 2.6], [21, 3, 3.2], [45, 17, 2.7], [47, 21, 2.2], [63, 23, 3], [64, 27, 3], [1, 23, 2.6], [0, 27, 2]];
  const WOODS = [[4, 32, 2.3], [17, 45, 2.1], [21, 28, 1.9], [37, 31, 2], [58, 44, 2.2], [3, 3, 2.1], [16, 6, 1.6], [30, 16, 2], [40, 5, 2.2], [61, 14, 1.8], [25, 43, 1.7]];
  const PADDIES = [[17, 37.5], [10, 44.5], [26, 36.5], [48, 44.5], [7, 14.5]]; // centres of 4x3 fields
  const BRIDGES = [{ x: 12, z: 14.5, name: '서쪽 다리' }, { x: 32, z: 24, name: '가운데 다리' }, { x: 53, z: 34.2, name: '동쪽 다리' }];
  const POSTS = [{ x: 22.5, z: 33.5, name: '앞산 봉화대' }, { x: 53.5, z: 41.5, name: '동쪽 봉화대' }, { x: 9.5, z: 6.5, name: '서쪽 봉화대' }, { x: 37.5, z: 14.5, name: '고개 봉화대' }];
  const HOME = { x: 10.5, z: 37.5 }, DEN = { x: 55, z: 8 };
  const cell = (x, z) => (z | 0) * W + (x | 0), inside = (x, z) => x >= 0 && z >= 0 && x < W && z < H;
  const hyp = Math.hypot, dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
  function riverD(x, z) {
    let best = 1e9;
    for (let i = 1; i < RIVER.length; i++) {
      const [ax, az] = RIVER[i - 1], [bx, bz] = RIVER[i], dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      best = Math.min(best, hyp(x - ax - dx * t, z - az - dz * t));
    }
    return best;
  }
  const noise = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

  let S = null, grid = new Uint8Array(N), byId = new Map(), fields = new Map(), ver = 0, fx = [];
  const emit = (k, x, z, more) => { if (fx.length < 400) fx.push({ k, x, z, ...more }); };

  // ---- A new game ---------------------------------------------------------------------------
  function fresh(level = 1) {
    grid.fill(FREE); byId = new Map(); fields.clear(); ver++; fx = [];
    S = { t: 0, level, rice: tune.start_rice, wood: tune.start_wood, id: 1, units: [], builds: [], trees: [], paddies: [], beacons: [], shots: [],
      wave: 0, next: null, guardT: 0, king: false, incomeT: 0, kills: 0, lost: 0, trained: 0, gathered: 0, held: 0, alertT: -99, alert: null, over: '', gained: '' };
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const cx = x + .5, cz = z + .5, i = cell(x, z);
      if (ROCKS.some(([a, b, r]) => hyp(cx - a, cz - b) < r)) grid[i] = ROCK;
      if (riverD(cx, cz) < 1.5) grid[i] = BRIDGES.some(b => Math.abs(cx - b.x) < 1.6) ? KEEP : WATER;
      else if (BRIDGES.some(b => hyp(cx - b.x, cz - b.z) < 4)) { if (grid[i] === FREE) grid[i] = KEEP; }
    }
    PADDIES.forEach(([x, z], k) => { S.paddies.push({ id: S.id++, k: 'paddy', x, z }); for (let a = -2; a < 2; a++) for (let b = -1; b < 2; b++) grid[cell(x + a, z + b - 1)] = PADDY; });
    for (const p of POSTS) { S.beacons.push({ id: S.id++, k: 'beacon', x: p.x, z: p.z, name: p.name, lit: false, p: 0 }); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) grid[cell(p.x + a, p.z + b)] = Math.max(Math.abs(a), Math.abs(b)) < 2 ? ROCK : KEEP; }
    WOODS.forEach(([a, b, r]) => {
      for (let z = Math.floor(b - r); z <= b + r; z++) for (let x = Math.floor(a - r); x <= a + r; x++)
        if (inside(x, z) && hyp(x + .5 - a, z + .5 - b) < r && grid[cell(x, z)] === FREE && noise(x, z) > .18) { const t = { id: S.id++, k: 'tree', x: x + .5, z: z + .5, wood: tune.tree_wood }; S.trees.push(t); byId.set(t.id, t); grid[cell(x, z)] = TREE; }
    });
    [...S.paddies, ...S.beacons].forEach(o => byId.set(o.id, o));
    S.hall = addBuild('hall', 0, HOME.x, HOME.z, true).id;
    S.den = addBuild('den', 1, DEN.x, DEN.z, true).id;
    addBuild('totem', 1, 49.5, 10.5, true); addBuild('totem', 1, 55.5, 14.5, true); addBuild('totem', 1, 51.5, 13.5, true); addBuild('totem', 1, 60.5, 11.5, true);
    for (let i = 0; i < 5; i++) { const u = addUnit('worker', 0, 12.4 + i * .8, 40 + (i % 2) * .8); if (i < 3) gather(u, S.paddies[0]); }
    addUnit('spear', 0, 13.5, 35); addUnit('spear', 0, 14.5, 35);
    for (const [k, x, z] of [['club', 52, 11.6], ['club', 54, 12.6], ['sling', 51.4, 9], ['club', 57.8, 12]]) addUnit(k, 1, x, z).guard = true;
    planWave(); S.next.t = tune.first_wave * timeMult();
    return S;
  }
  const timeMult = () => [tune.easy_time, 1, tune.hard_time][S.level], budgetMult = () => [tune.easy_budget, 1, tune.hard_budget][S.level];
  function addUnit(k, side, x, z) {
    const u = { id: S.id++, k, side, x, z, px: x, pz: z, r: KINDS[k].r, hp: tune[k + '_hp'], max: tune[k + '_hp'], cd: 0, face: side ? 2.4 : -.6, walk: 0, hit: 0, swing: 0, quiet: 9, target: 0, load: 0, res: '', o: { t: 'idle' }, hx: x, hz: z };
    S.units.push(u); byId.set(u.id, u); return u;
  }
  function addBuild(k, side, x, z, done) {
    const w = BUILDS[k].w, b = { id: S.id++, k, side, x, z, w, r: w / 2, hp: done ? tune[k + '_hp'] : tune[k + '_hp'] * .1, max: tune[k + '_hp'], prog: done ? 1 : 0, cd: 0, hit: 0, queue: [], qt: 0, rally: null };
    S.builds.push(b); byId.set(b.id, b); stamp(b, BUILT); return b;
  }
  const cellsOf = b => { const out = [], x0 = Math.round(b.x - b.w / 2), z0 = Math.round(b.z - b.w / 2); for (let a = 0; a < b.w; a++) for (let c = 0; c < b.w; c++) if (inside(x0 + a, z0 + c)) out.push(cell(x0 + a, z0 + c)); return out; };
  function stamp(b, v) { for (const c of cellsOf(b)) grid[c] = v; ver++; fields.clear(); }

  // ---- Paths: one map of steps to each place, shared by everyone going there ------------------
  const wall = i => { const g = grid[i]; return g === ROCK || g === WATER || g === TREE || g === BUILT; };
  const blocked = (x, z) => !inside(x, z) || wall(cell(x, z));
  function field(seeds) {
    const key = seeds[0]; let f = fields.get(key); if (f) return f;
    if (fields.size > 60) fields.delete(fields.keys().next().value);
    f = new Float32Array(N).fill(1e9); const heap = [], push = (d, i) => { heap.push([d, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break;[heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; let c = 0; for (;;) { let m = c; const l = 2 * c + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (l + 1 < heap.length && heap[l + 1][0] < heap[m][0]) m = l + 1; if (m === c) break;[heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
    for (const s of seeds) { f[s] = 0; push(0, s); }
    while (heap.length) {
      const [d, i] = pop(); if (d > f[i]) continue; const x = i % W, z = (i / W) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
        const j = nz * W + nx; if (wall(j)) continue;
        if (dx && dz && (wall(z * W + nx) || wall(nz * W + x))) continue;
        const nd = d + (dx && dz ? 1.414 : 1); if (nd < f[j] - 1e-4) { f[j] = nd; push(nd, j); }
      }
    }
    fields.set(key, f); return f;
  }
  function clearLine(ax, az, bx, bz) { // can a body walk straight there?
    const d = hyp(bx - ax, bz - az), n = Math.ceil(d / .35); if (!n) return true;
    const sx = -(bz - az) / d * .3, sz = (bx - ax) / d * .3;
    for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (blocked(x + sx, z + sz) || blocked(x - sx, z - sz)) return false; }
    return true;
  }
  function freeNear(x, z) {
    x = Math.max(.5, Math.min(W - .5, x)); z = Math.max(.5, Math.min(H - .5, z)); if (!blocked(x, z)) return { x, z };
    for (let r = 1; r < 14; r++) { let best = null, bd = 1e9; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const cx = (x | 0) + a + .5, cz = (z | 0) + b + .5; if (blocked(cx, cz)) continue; const d = hyp(cx - x, cz - z); if (d < bd) { bd = d; best = { x: cx, z: cz }; } } if (best) return best; }
    return { x, z };
  }
  // One step toward (gx, gz). seeds: the cells the shared path leads to. Returns the distance left.
  function go(u, gx, gz, seeds, dt, open) {
    const d = hyp(gx - u.x, gz - u.z); if (d < .05) return d;
    if (!u.way || u.wayV !== ver || u.gx !== gx || u.gz !== gz || --u.wayN <= 0) {
      u.gx = gx; u.gz = gz; u.wayV = ver; u.wayN = 8 + u.id % 5;
      if (open || clearLine(u.x, u.z, gx, gz)) u.way = [gx, gz];
      else {
        const f = field(seeds); let i = cell(u.x, u.z), at = null;
        for (let n = 0; n < 7; n++) { // look a few cells ahead, as far as the line stays clear
          const x = i % W, z = (i / W) | 0; let b = f[i], bi = -1;
          for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, nz = z + dz; if ((!dx && !dz) || nx < 0 || nz < 0 || nx >= W || nz >= H) continue; const j = nz * W + nx; if (f[j] < b && (!dx || !dz || (!wall(z * W + nx) && !wall(nz * W + x)))) { b = f[j]; bi = j; } }
          if (bi < 0) break; const cx = bi % W + .5, cz = ((bi / W) | 0) + .5;
          if (n && !clearLine(u.x, u.z, cx, cz)) break; at = [cx, cz]; i = bi;
        }
        u.way = at || [gx, gz];
      }
    }
    const wx = u.way[0] - u.x, wz = u.way[1] - u.z, wd = hyp(wx, wz); if (wd < .12) { u.wayN = 0; return d; }
    const s = Math.min(tune[u.k + '_speed'] * dt, wd); push(u, wx / wd * s, wz / wd * s);
    turn(u, Math.atan2(wx, wz), dt); u.walk += s; u.moving = 3; return d;
  }
  function turn(u, a, dt) { let d = a - u.face; d -= Math.round(d / 6.2832) * 6.2832; u.face += d * Math.min(1, dt * 12); }
  function push(u, dx, dz) {
    if (!blocked(u.x + dx, u.z + dz)) { u.x += dx; u.z += dz; } else if (dx && !blocked(u.x + dx, u.z)) u.x += dx; else if (dz && !blocked(u.x, u.z + dz)) u.z += dz;
    else if (blocked(u.x, u.z)) { const f = freeNear(u.x, u.z); u.x += (f.x - u.x) * .2; u.z += (f.z - u.z) * .2; }
  }
  const gap = (u, e) => e.w ? hyp(Math.max(0, Math.abs(u.x - e.x) - e.w / 2), Math.max(0, Math.abs(u.z - e.z) - e.w / 2)) - u.r : dist(u, e) - u.r - e.r;
  const seedsOf = e => e.w ? cellsOf(e) : [cell(e.x, e.z)];

  // ---- Fighting -----------------------------------------------------------------------------
  const alive = id => { const e = byId.get(id); return e && e.hp > 0 ? e : null; };
  function harm(e, dmg, by) {
    if (e.hp <= 0) return;
    if (e.w) dmg *= by.k === 'giant' || by.k === 'king' ? tune.giant_raze : by.k === 'cart' ? tune.rocket_raze : by.role === 'shot' ? .5 : 1;
    else if (BEATS[by.role] && BEATS[by.role] === KINDS[e.k].role) { dmg *= tune.counter; if (by.role !== 'shot' || e.id % 2) emit('crit', e.x, e.z); }
    e.hp -= dmg; e.hit = .16; e.quiet = 0;
    if (!e.w && !e.side && e.k !== 'worker' && e.o.t === 'idle' && !e.target) { const s = alive(by.id); if (s && s.side) e.target = s.id; }
    if (!e.w && e.side && e.guard && !e.target) { const s = alive(by.id); if (s && !s.side) e.target = s.id; }
    if (!e.side && S.t - S.alertT > 7) { S.alertT = S.t; S.alert = { x: e.x, z: e.z, t: S.t, what: e.w ? 'build' : 'unit' }; emit('alert', e.x, e.z, { what: S.alert.what }); }
    if (e.hp <= 0) {
      e.hp = 0; emit(e.w ? 'fall' : 'die', e.x, e.z, { kind: e.k, side: e.side, w: e.w || 0, face: e.face || 0 });
      if (!e.w) e.side ? S.kills++ : S.lost++;
    }
  }
  function shoot(u, e, dmg, role, kind) {
    const d = dist(u, e), sp = { arrow: 15, stone: 10, bolt: 13, spit: 12 }[kind];
    S.shots.push({ kind, x0: u.x, z0: u.z, h0: u.w ? 2.8 : .8, x1: e.x, z1: e.z, to: e.id, t: 0, T: Math.max(.12, d / sp), dmg, by: { id: u.id, k: u.k, role } }); emit(kind, u.x, u.z);
  }
  function attack(u, e) {
    const k = u.k, K = KINDS[k], dmg = tune[k + '_dmg']; u.cd = tune[k + '_cd']; u.swing = 1; const by = { id: u.id, k, role: K.role };
    if (k === 'archer') shoot(u, e, dmg, 'shot', 'arrow'); else if (k === 'sling') shoot(u, e, dmg, 'shot', 'stone');
    else if (k === 'cart') { for (let i = 0; i < 7; i++) { const a = rng() * 6.283, q = Math.sqrt(rng()) * 1.7, x1 = e.x + Math.sin(a) * q, z1 = e.z + Math.cos(a) * q; S.shots.push({ kind: 'rocket', x0: u.x, z0: u.z, h0: 1, x1, z1, to: 0, t: -i * .07, T: Math.max(.3, hyp(x1 - u.x, z1 - u.z) / 11), dmg, by }); } emit('launch', u.x, u.z); }
    else if (k === 'giant' || k === 'king') { emit('slam', e.w ? u.x + Math.sin(u.face) * 1.4 : e.x, e.w ? u.z + Math.cos(u.face) * 1.4 : e.z, { big: k === 'king' }); harm(e, dmg, by); for (const o of S.units) if (o.side !== u.side && o !== e && o.hp > 0 && dist(o, e) < (k === 'king' ? 2.2 : 1.3)) harm(o, dmg * .6, by); }
    else { emit(k === 'spear' || k === 'horse' ? 'stab' : k === 'fox' ? 'bite' : 'hit', e.x, e.z); harm(e, dmg, by); }
  }
  function engage(u, e, dt) {
    const g = gap(u, e), R = tune[u.k + '_range'];
    if (g <= R) { turn(u, Math.atan2(e.x - u.x, e.z - u.z), dt); if (u.cd <= 0) attack(u, e); } else go(u, e.x, e.z, seedsOf(e), dt);
  }
  function seek(u, R) {
    let best = null, bd = R; const role = KINDS[u.k].role;
    for (const e of S.units) { if (e.side === u.side || e.hp <= 0) continue; let d = dist(u, e); if (d > R) continue; if (BEATS[role] === KINDS[e.k].role) d -= 1.6; if (e.k === 'worker') d += 1.5; if (u.k === 'giant') d += 2; if (d < bd) { bd = d; best = e; } }
    for (const e of S.builds) { if (e.side === u.side || e.hp <= 0) continue; const d = gap(u, e) + (u.k === 'giant' ? 0 : 2.5); if (d < bd) { bd = d; best = e; } }
    return best;
  }

  // ---- Orders ---------------------------------------------------------------------------------
  function gather(u, node) { u.o = { t: 'gather', node: node.id, res: node.k === 'tree' ? 'wood' : 'rice', w: 0, back: u.load >= tune.carry }; u.target = 0; if (u.load && u.res !== u.o.res) u.load = 0; u.res = u.o.res; }
  const handsAt = (id, but) => S.units.reduce((n, u) => n + (u.o.t === 'gather' && u.o.node === id && u !== but ? 1 : 0), 0);
  function nearNode(x, z, res, u) {
    let best = null, bd = 1e9; const all = res === 'wood' ? S.trees : S.paddies;
    for (const n of all) { let d = hyp(n.x - x, n.z - z); if (d > bd) continue; const h = handsAt(n.id, u); if (res === 'rice' && h >= tune.paddy_slots) continue; d += res === 'wood' ? h * 1.2 : 0; if (d < bd) { bd = d; best = n; } }
    return best;
  }
  // The one order a click gives. what: 'move' | 'attack' (fight on the way) | 'smart'. Returns the marker to show.
  function order(ids, x, z, targetId, what = 'smart') {
    const us = ids.map(i => alive(i)).filter(u => u && !u.w && !u.side); if (!us.length) return '';
    const e = byId.get(targetId), men = us.filter(u => u.k === 'worker'), army = us.filter(u => u.k !== 'worker'); let mark = '';
    if (e && e.side === 1 && e.hp > 0) { for (const u of us) { u.o = { t: 'attack', id: e.id }; u.target = 0; } return 'attack'; }
    if (e && men.length && (e.k === 'tree' || e.k === 'paddy')) {
      const res = e.k === 'tree' ? 'wood' : 'rice'; men.forEach(u => u.o = { t: 'idle' });
      men.forEach((u, i) => { const n = (i === 0 && (res === 'wood' || handsAt(e.id, u) < tune.paddy_slots)) ? e : nearNode(e.x, e.z, res, u); if (n) gather(u, n); else { const t = nearNode(u.x, u.z, 'wood', u); if (t) gather(u, t); emit('full', e.x, e.z); } });
      if (!army.length) return 'gather'; mark = 'gather'; march(army, x, z, 'move'); return mark;
    }
    if (e && men.length && e.w && !e.side && (e.prog < 1 || e.hp < e.max)) { men.forEach(u => { u.o = { t: 'build', id: e.id }; u.target = 0; }); if (army.length) march(army, x, z, 'move'); return 'build'; }
    if (e && men.length && e.k === 'hall') { let n = 0; for (const u of men) if (u.load) { u.o = { t: 'gather', node: u.o.node || 0, res: u.res, w: 0, back: true }; n++; } if (n === us.length) return 'gather'; }
    march(us, x, z, what === 'attack' ? 'amove' : 'move'); return what === 'attack' ? 'attack' : 'move';
  }
  function march(us, x, z, t) {
    const c = freeNear(x, z), n = us.length; let mx = 0, mz = 0; us.forEach(u => { mx += u.x / n; mz += u.z / n; });
    let fx1 = c.x - mx, fz1 = c.z - mz; const d = hyp(fx1, fz1) || 1; fx1 /= d; fz1 /= d;
    const rank = { horse: 0, spear: 0, worker: 1, archer: 1, cart: 2 }, cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.6))), gapW = us.some(u => u.r > .5) ? 1.35 : 1.05;
    [...us].sort((a, b) => rank[a.k] - rank[b.k]).forEach((u, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), side = (i % cols - (inRow - 1) / 2) * gapW, back = (row - (Math.ceil(n / cols) - 1) / 2) * gapW;
      let gx = c.x - fz1 * side - fx1 * back, gz = c.z + fx1 * side - fz1 * back; if (n === 1) { gx = c.x; gz = c.z; }
      if (blocked(gx, gz) || !clearLine(c.x, c.z, gx, gz)) { gx = c.x; gz = c.z; }
      u.o = { t, x: gx, z: gz, cx: c.x, cz: c.z, still: 0 }; u.target = 0; u.way = null;
    });
  }
  const stop = ids => { for (const i of ids) { const u = alive(i); if (u && !u.w && !u.side) { u.o = { t: 'idle' }; u.target = 0; u.hx = u.x; u.hz = u.z; } } };

  // ---- Buildings --------------------------------------------------------------------------------
  const price = k => ({ rice: tune[k + '_rice'], wood: tune[k + '_wood'] }), canPay = k => S.rice >= tune[k + '_rice'] && S.wood >= tune[k + '_wood'];
  const pay = (k, s = 1) => { S.rice -= tune[k + '_rice'] * s; S.wood -= tune[k + '_wood'] * s; };
  const popNow = () => S.units.reduce((n, u) => n + (u.side ? 0 : KINDS[u.k].pop), 0), popQueued = () => S.builds.reduce((n, b) => n + b.queue.reduce((m, k) => m + KINDS[k].pop, 0), 0);
  const popCap = () => Math.min(tune.pop_max, S.builds.reduce((n, b) => n + (b.side || b.prog < 1 ? 0 : b.k === 'hall' ? tune.pop_hall : b.k === 'house' ? tune.pop_house : 0), 0));
  const lit = () => S.beacons.reduce((n, b) => n + (b.lit ? 1 : 0), 0);
  const snap = (k, x, z) => { const w = BUILDS[k].w, h = w % 2 ? .5 : 0; return { x: Math.round(x - h) + h, z: Math.round(z - h) + h }; };
  function canPlace(k, x, z) { // a building keeps one open cell around it, so nobody can be walled in
    const w = BUILDS[k].w, x0 = Math.round(x - w / 2), z0 = Math.round(z - w / 2);
    for (let a = -1; a <= w; a++) for (let b = -1; b <= w; b++) {
      const cx = x0 + a, cz = z0 + b, rim = a < 0 || b < 0 || a === w || b === w; if (!inside(cx, cz)) return false; const g = grid[cell(cx, cz)];
      if (rim ? (g === ROCK || g === WATER || g === TREE || g === BUILT) : g !== FREE) return false;
    }
    return hyp(x - DEN.x, z - DEN.z) > 15;
  }
  function place(k, x, z, ids) {
    const p = snap(k, x, z); if (!canPlace(k, p.x, p.z)) return 'bad'; if (!canPay(k)) return 'poor';
    const men = ids.map(i => alive(i)).filter(u => u && u.k === 'worker'); if (!men.length) return 'nobody';
    pay(k); const b = addBuild(k, 0, p.x, p.z, false); men.forEach(u => { const was = u.o.t === 'gather' ? u.o.node : u.o.then || 0; u.o = { t: 'build', id: b.id, then: was }; }); emit('place', p.x, p.z); return 'ok';
  }
  function train(id, k) {
    const b = alive(id); if (!b || b.prog < 1 || !(BUILDS[b.k].trains || []).includes(k)) return 'no';
    if (k === 'cart' && lit() < 2) return 'locked'; if (b.queue.length >= 5) return 'queue'; if (!canPay(k)) return 'poor'; if (popNow() + popQueued() + KINDS[k].pop > popCap()) return 'pop';
    pay(k); b.queue.push(k); return 'ok';
  }
  function cancel(id, i) { const b = alive(id); if (!b || !b.queue[i]) return; pay(b.queue[i], -1); b.queue.splice(i, 1); if (!i) b.qt = 0; }
  function stepBuild(b, dt) {
    b.hit = Math.max(0, b.hit - dt); b.cd -= dt; if (b.prog < 1) return;
    if (b.queue.length) {
      b.qt += dt; const k = b.queue[0];
      if (b.qt >= tune[k + '_time']) {
        b.qt = 0; b.queue.shift(); const p = freeNear(b.x + (rng() - .5), b.z + b.w / 2 + .8), u = addUnit(k, 0, p.x, p.z); u.face = 0; S.trained++; emit('ready', u.x, u.z, { kind: k });
        const r = b.rally; if (r) { const n = byId.get(r.id); if (n && k === 'worker' && (n.k === 'tree' || n.k === 'paddy')) order([u.id], n.x, n.z, n.id); else march([u], r.x + (rng() - .5) * 2, r.z + (rng() - .5) * 2, k === 'worker' ? 'move' : 'amove'); }
      }
    }
    if ((b.k === 'tower' || b.k === 'totem') && b.cd <= 0) {
      let best = null, bd = tune[b.k + '_range'] + b.r; for (const u of S.units) if (u.side !== b.side && u.hp > 0) { const d = dist(u, b); if (d < bd) { bd = d; best = u; } }
      if (best) { b.cd = tune[b.k + '_cd']; shoot(b, best, tune[b.k + '_dmg'], 'tower', b.k === 'tower' ? 'bolt' : 'spit'); } else b.cd = .2;
    }
  }

  // ---- What each one does in a step ---------------------------------------------------------------
  function stepWorker(u, dt) {
    const o = u.o;
    if (o.t === 'build') {
      const b = alive(o.id); if (!b || (b.prog >= 1 && b.hp >= b.max)) {
        const n = byId.get(o.then); u.o = { t: 'idle' }; u.hx = u.x; u.hz = u.z;
        if (b && b.k !== 'hall') { const next = S.builds.find(x => !x.side && x.prog < 1 && dist(x, u) < 12 && !S.units.some(y => y.o.t === 'build' && y.o.id === x.id)); if (next) { u.o = { t: 'build', id: next.id, then: o.then }; return; } }
        if (n && (n.k === 'paddy' || n.wood > 0)) gather(u, n); else if (o.then) { const t = nearNode(u.x, u.z, 'wood', u); if (t) gather(u, t); } return;
      }
      if (gap(u, b) > .55) { go(u, b.x, b.z, seedsOf(b), dt); return; }
      turn(u, Math.atan2(b.x - u.x, b.z - u.z), dt); u.work = 3;
      if (b.prog < 1) { const add = dt / tune[b.k + '_time']; b.prog = Math.min(1, b.prog + add); b.hp = Math.min(b.max, b.hp + b.max * .9 * add); if (b.prog >= 1) emit('built', b.x, b.z, { kind: b.k }); }
      else { const h = Math.min(tune.repair_rate * dt, b.max - b.hp), w = h * tune.repair_wood; if (S.wood >= w) { S.wood -= w; b.hp += h; } }
      return;
    }
    if (o.t === 'gather') {
      if (o.back) {
        let b = null, bd = 1e9; for (const x of S.builds) if (!x.side && x.prog >= 1 && (x.k === 'hall' || x.k === 'house')) { const d = gap(u, x); if (d < bd) { bd = d; b = x; } }
        if (!b) return; if (bd > .45) { go(u, b.x, b.z, seedsOf(b), dt); return; }
        S[u.res] += u.load; S.gathered += u.load; emit('drop', u.x, u.z, { res: u.res, n: Math.round(u.load) }); u.load = 0; o.back = false; return;
      }
      let n = byId.get(o.node); if (!n || (n.k === 'tree' && n.wood <= 0)) { n = nearNode(u.x, u.z, o.res, u); if (!n) { u.o = { t: 'idle' }; return; } o.node = n.id; }
      const a = u.id * 2.4, gx = n.k === 'paddy' ? n.x + Math.sin(a) * 1.3 : n.x, gz = n.k === 'paddy' ? n.z + Math.cos(a) * .8 : n.z;
      if (hyp(gx - u.x, gz - u.z) > (n.k === 'paddy' ? .3 : 1.25)) { go(u, gx, gz, [cell(gx, gz)], dt); return; }
      turn(u, n.k === 'paddy' ? a : Math.atan2(n.x - u.x, n.z - u.z), dt); u.work = 3; u.load += tune.carry / tune.gather_time * dt;
      if (n.k === 'tree') { n.wood -= tune.carry / tune.gather_time * dt; if (n.wood <= 0) { grid[cell(n.x, n.z)] = FREE; ver++; fields.clear(); byId.delete(n.id); S.trees.splice(S.trees.indexOf(n), 1); emit('felled', n.x, n.z); } }
      if (u.load >= tune.carry) { u.load = tune.carry; o.back = true; }
    }
  }
  function arrive(u, dt, pass) { // walk to the order's place; true once there
    const o = u.o, d = go(u, o.x, o.z, [cell(o.cx ?? o.x, o.cz ?? o.z)], dt), moved = hyp(u.x - u.px, u.z - u.pz);
    o.still = moved < tune[u.k + '_speed'] * dt * .25 ? (o.still || 0) + dt : 0; return d < (pass || .2) || (o.still > .7 && d < 4) || o.still > 4;
  }
  function stepUnit(u, dt) {
    u.cd -= dt; u.hit = Math.max(0, u.hit - dt); u.swing = Math.max(0, u.swing - dt * 3.2); u.quiet += dt; u.moving = Math.max(0, (u.moving || 0) - 1); u.work = Math.max(0, (u.work || 0) - 1);
    if (!u.side && u.quiet > 4 && u.hp < u.max) { const h = byId.get(S.hall); if (h && dist(u, h) < 8) u.hp = Math.min(u.max, u.hp + tune.heal * dt); }
    const o = u.o; if (o.t === 'gather' || o.t === 'build') { stepWorker(u, dt); return; }
    if (o.t === 'attack') { const e = alive(o.id); if (!e) { u.o = { t: 'idle' }; u.hx = u.x; u.hz = u.z; } else engage(u, e, dt); return; }
    if (o.t === 'move') { if (arrive(u, dt)) { u.o = { t: 'idle' }; u.hx = u.x; u.hz = u.z; } return; }
    if (u.k === 'worker') { if (o.t === 'amove' && arrive(u, dt)) u.o = { t: 'idle' }; return; }
    // idle, amove and the goblins' own march: fight what comes near, then go on
    let e = alive(u.target); if (e && gap(u, e) > (u.guard ? 11 : tune.aggro + 4)) e = null;
    if ((S.tick + u.id) % 14 === 0 || (u.target && !e)) { const s = seek(u, Math.max(tune.aggro, tune[u.k + '_range'] + 1)); if (!e || (s && gap(u, e) > tune[u.k + '_range']) || (s && e.w && !s.w)) e = s || e; }
    if (e && o.t === 'idle' && hyp(u.x - u.hx, u.z - u.hz) > (u.side ? 13 : 9)) { e = null; u.o = { t: 'move', x: u.hx, z: u.hz }; }
    u.target = e ? e.id : 0; if (e) { engage(u, e, dt); return; }
    if (o.t === 'idle') { if (u.side && hyp(u.x - u.hx, u.z - u.hz) > 2) u.o = { t: 'amove', x: u.hx, z: u.hz }; return; }
    if (o.t === 'amove') { if (arrive(u, dt)) { u.o = { t: 'idle' }; u.hx = u.x; u.hz = u.z; } return; }
    if (o.t === 'raid') {
      if (o.i < o.path.length) {
        const p = o.path[o.i], b = p.beacon ? byId.get(p.beacon) : null; if (b && !b.lit) { o.i++; return; }
        if (hyp(p.x - u.x, p.z - u.z) < (b ? 1.6 : 3)) { if (!b) o.i++; return; } o.x = p.x; o.z = p.z; o.cx = p.x; o.cz = p.z; go(u, p.x, p.z, [cell(p.x, p.z)], dt); return;
      }
      const h = alive(S.hall); if (h) go(u, h.x, h.z, seedsOf(h), dt);
    }
  }
  function stepShots(dt) {
    for (const s of S.shots) {
      s.t += dt; const e = s.to ? byId.get(s.to) : null; if (e && e.hp > 0) { s.x1 = e.x; s.z1 = e.z; }
      if (s.t < s.T) continue; s.done = true;
      if (s.kind === 'rocket') { emit('boom', s.x1, s.z1); for (const u of S.units) if (u.side && u.hp > 0 && hyp(u.x - s.x1, u.z - s.z1) < 1.3 + u.r) harm(u, s.dmg, s.by); for (const b of S.builds) if (b.side && b.hp > 0 && gap({ x: s.x1, z: s.z1, r: 0 }, b) < .8) harm(b, s.dmg, s.by); }
      else if (e && e.hp > 0) { emit('thud', e.x, e.z); harm(e, s.dmg, s.by); }
    }
    S.shots = S.shots.filter(s => !s.done);
  }
  function stepBeacons(dt) {
    for (const b of S.beacons) {
      let us = 0, them = 0; for (const u of S.units) { if (u.hp <= 0) continue; const d = dist(u, b); if (d < 3.6 && !u.side) us++; if (d < 4.6 && u.side) them++; }
      b.busy = us && them ? 'fight' : us && !b.lit ? 'light' : them && b.lit ? 'douse' : '';
      if (b.busy === 'light') { b.p += dt / tune.beacon_light; if (b.p >= 1) { b.p = 1; b.lit = true; S.held = Math.max(S.held, lit()); emit('lit', b.x, b.z, { n: lit(), name: b.name }); } }
      else if (b.busy === 'douse') { if (b.p >= 1) emit('dousing', b.x, b.z, { name: b.name }); b.p -= dt / tune.beacon_douse; if (b.p <= 0) { b.p = 0; b.lit = false; emit('out', b.x, b.z, { name: b.name }); } }
      else if (!b.busy) b.p = b.lit ? Math.min(1, b.p + dt / 8) : Math.max(0, b.p - dt / 8);
    }
    S.incomeT += dt; if (S.incomeT >= tune.beacon_every) { S.incomeT = 0; for (const b of S.beacons) if (b.lit) { S.rice += tune.beacon_income; S.wood += tune.beacon_income; emit('income', b.x, b.z); } }
  }

  // ---- Raids -----------------------------------------------------------------------------------------
  const THEMES = ['club', 'club', 'fox', 'sling', 'giant'];
  function planWave() {
    const n = S.wave + 1, main = n <= 5 ? THEMES[n - 1] : ['club', 'fox', 'sling', 'giant', 'fox', 'sling'][Math.floor(rng() * 6)];
    let left = budgetMult() * (tune.wave_base + tune.wave_grow * (n - 1) + tune.wave_curve * (n - 1) ** 2); const kinds = {}, add = k => { kinds[k] = (kinds[k] || 0) + 1; left -= KINDS[k].cost; };
    add(main); while (left > .5) { const r = rng(); let k = main === 'giant' ? (r < .35 && left > 4 ? 'giant' : r < .75 ? 'club' : 'sling') : r < .72 ? main : n < 3 ? 'club' : r < .86 ? 'club' : 'sling'; if (n > 7 && main !== 'giant' && !kinds.giant && left > 5) k = 'giant'; add(k); }
    S.next = { n, main, kinds, route: n === 1 ? 1 : Math.floor(rng() * 3), t: tune.wave_every * timeMult(), warned: false };
  }
  function stepRaids(dt) {
    const w = S.next, den = alive(S.den); if (!den) return; w.t -= dt;
    if (w.t < 10 && !w.warned) { w.warned = true; emit('warn', den.x, den.z); }
    if (w.t <= 0) {
      S.wave = w.n; const br = BRIDGES[w.route], on = S.beacons.filter(b => b.lit), goal = on.length && rng() < tune.beacon_raid ? on[Math.floor(rng() * on.length)] : null; let i = 0;
      const crowd = S.units.reduce((n, u) => n + u.side, 0), path = [{ x: br.x, z: br.z - 3 }, { x: br.x, z: br.z + 3 }]; if (goal) { const p = { x: goal.x, z: goal.z + 2.6, beacon: goal.id }; goal.z < Sim.riverZ(goal.x) ? path.unshift(p) : path.push(p); }
      if (crowd < 80) for (const k in w.kinds) for (let c = 0; c < w.kinds[k]; c++, i++) { const p = freeNear(DEN.x - 2.5 + (i % 6) * 1.1, DEN.z + 3.4 + Math.floor(i / 6) * 1.1), u = addUnit(k, 1, p.x, p.z); u.o = { t: 'raid', path, i: 0 }; }
      emit('raid', den.x, den.z, { n: w.n }); planWave(); S.next.t += tune.beacon_delay * (lit() === 4 ? 1 : 0);
    }
    S.guardT += dt; const guards = S.units.filter(u => u.guard).length;
    if (S.guardT > tune.guard_every && guards < (tune.guard_first + S.wave * tune.guard_grow) * [.7, 1, 1.25][S.level]) { S.guardT = 0; const p = freeNear(DEN.x - 3 + rng() * 6, DEN.z + 3.5 + rng() * 2), u = addUnit(['club', 'club', 'sling', 'fox', S.wave > 5 ? 'giant' : 'club'][Math.floor(rng() * 5)], 1, p.x, p.z); u.guard = true; }
    if (!S.king && den.hp < den.max * tune.king_at) { S.king = true; const p = freeNear(DEN.x, DEN.z + 3); const u = addUnit('king', 1, p.x, p.z); u.max = u.hp = u.max * [.75, 1, 1.25][S.level]; u.guard = true; emit('king', p.x, p.z); }
  }

  function step(dt) {
    if (S.over) return; S.t += dt; S.tick = (S.tick || 0) + 1;
    for (const u of S.units) { u.px = u.x; u.pz = u.z; }
    for (const b of S.builds) stepBuild(b, dt);
    for (let i = 0; i < S.units.length; i++) if (S.units[i].hp > 0) stepUnit(S.units[i], dt);
    stepShots(dt); apart(dt); stepBeacons(dt); stepRaids(dt);
    for (const u of S.units) if (u.hp <= 0) byId.delete(u.id); S.units = S.units.filter(u => u.hp > 0);
    for (const b of S.builds) if (b.hp <= 0) { byId.delete(b.id); stamp(b, FREE); } S.builds = S.builds.filter(b => b.hp > 0);
    if (!byId.has(S.den)) finish('win'); else if (!byId.has(S.hall)) finish('lose');
  }
  function finish(how) { S.over = how; const m = Math.floor(S.t / 60), s = Math.floor(S.t % 60); S.gained = how === 'win' ? `${m}분 ${s}초 만에 도깨비굴을 무너뜨렸다` : `습격 ${S.wave}번을 버티고 도깨비 ${S.kills}마리를 물리쳤다`; emit(how, 0, 0); }
  function apart(dt) { // bodies make room; workers at work walk through one another
    const us = S.units, busy = u => u.o.t === 'gather' || u.o.t === 'build';
    for (let i = 0; i < us.length; i++) { const a = us[i], ab = busy(a); for (let j = i + 1; j < us.length; j++) {
      const b = us[j], dx = b.x - a.x, m = a.r + b.r; if (dx > m || dx < -m) continue; const dz = b.z - a.z; if (dz > m || dz < -m) continue; if (ab || busy(b)) continue;
      const d = hyp(dx, dz) || .01; if (d >= m) continue; const q = Math.min(.5, 9 * dt) * (m - d), wa = b.r / m, wb = a.r / m, ux = d > .011 ? dx / d : .7, uz = d > .011 ? dz / d : .7; push(a, -ux * q * wa, -uz * q * wa); push(b, ux * q * wb, uz * q * wb);
    } }
  }
  const riverZ = x => { for (let i = 1; i < RIVER.length; i++) if (x <= RIVER[i][0]) { const [a, b] = RIVER[i - 1], [c, d] = RIVER[i]; return b + (d - b) * (x - a) / (c - a); } return 46; };
  return { W, H, FREE, ROCK, WATER, TREE, BUILT, PADDY, KEEP, RIVER, ROCKS, BRIDGES, POSTS, PADDIES, HOME, DEN, riverD, riverZ, noise, fresh, step, order, stop, place, canPlace, snap, train, cancel, canPay, price, popNow, popQueued, popCap, lit, dist, blocked, addUnit, addBuild,
    get: id => byId.get(id), at: (x, z) => inside(x, z) ? grid[cell(x, z)] : ROCK, get S() { return S; }, take() { const f = fx; fx = []; return f; } };
})();
