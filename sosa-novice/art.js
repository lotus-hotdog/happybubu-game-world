// PROTOTYPE - NOT FOR PRODUCTION
// Question: 무서우면 눈앞이 좁아지는 규칙이 초보 운전과 주차를 재미있게 만드는가?
// Date: 2026-12-27
// Everything drawn by code: the ground, the buildings, street furniture and icons, all pressed onto one pixel grid.
'use strict';
window.ART = (() => {
  const PX = 10, KY = Math.sin(55 * Math.PI / 180), KZ = Math.cos(55 * Math.PI / 180); // game pixels a metre; ground and height squash
  const CH = 256, NAVY = 0x1c2342;
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (r, g, b) => (255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255) >>> 0;
  const hex = h => rgb(h >> 16, h >> 8, h);
  const shade = (h, k, cool = 0) => { const f = (v, m) => Math.max(0, Math.min(255, v * k * m)) | 0; return rgb(f(h >> 16, 1 - cool), f(h >> 8 & 255, 1 - cool * .7), f(h & 255, 1)); };
  const mix = (a, b, t) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t) << s; return o; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function buf(w, h) { const c = cv(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); return { c, w, h, d: new Uint32Array(im.data.buffer), done() { x.putImageData(im, 0, 0); return c; } }; }
  function fill(b, p, fn) { // scanline polygon, no smoothing: p is a flat list of pixel points
    let y0 = 1e9, y1 = -1e9; for (let i = 1; i < p.length; i += 2) { y0 = Math.min(y0, p[i]); y1 = Math.max(y1, p[i]); }
    y0 = Math.max(0, Math.ceil(y0 - .5)); y1 = Math.min(b.h - 1, Math.floor(y1 - .5)); const n = p.length, xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0; const c = y + .5;
      for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const a = p[i + 1], e = p[j + 1]; if ((a > c) !== (e > c)) xs.push(p[i] + (c - a) / (e - a) * (p[j] - p[i])); }
      xs.sort((a, e) => a - e);
      for (let k = 0; k + 1 < xs.length; k += 2) { const x1 = Math.min(b.w - 1, Math.ceil(xs[k + 1] - .5) - 1); for (let x = Math.max(0, Math.ceil(xs[k] - .5)); x <= x1; x++) { const v = fn(x, y); if (v) b.d[y * b.w + x] = v; } }
    }
  }
  const outline = (b, c = hex(NAVY)) => { const s = b.d.slice(), w = b.w; for (let y = 0; y < b.h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!s[i] && ((x && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y && s[i - w]) || (y < b.h - 1 && s[i + w]))) b.d[i] = c; } };

  // ---- Ground: each chunk's pixels ask the map what they are ------------------------------
  const G = { lot: [0xb5a690, 0xaa9c88], grass: [0x86ac64, 0x7a9f5b], wood: [0x5c8650, 0x517a49], sand: [0xcdb88f, 0xc2ad85], water: [0x6fa3b8, 0x659ab0], rail: [0x8d8478, 0x7f776d], road: [0x62676f, 0x5b606a], walk: [0xaaa9a6, 0x9c9c9b], curb: 0xd6d3c9, line: 0xe9e6da, mid: 0xd9a441, zone: 0xa85a4c };
  function chunk(M, cx, cy) {
    const b = buf(CH, CH), ox = cx * CH, oy = cy * CH, wx = x => (ox + x + .5) / PX, wy = y => (oy + y + .5) / PX / KY, kind = new Uint8Array(CH * CH), edge = new Float32Array(CH * CH).fill(99);
    const x0 = wx(0), x1 = wx(CH), y0 = wy(0), y1 = wy(CH), toP = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(p[i] * PX - ox, p[i + 1] * PX * KY - oy); return o; };
    for (const g of M.greensNear(x0, y0, x1, y1)) fill({ d: kind, w: CH, h: CH }, toP(g.p), () => [0, 2, 1, 3, 3, 4, 5][g.k]);
    const segs = M.segsNear(x0 - 9, y0 - 9, x1 + 9, y1 + 9);
    const rail = M.railsNear(x0 - 4, y0 - 4, x1 + 4, y1 + 4), tie = new Uint8Array(CH * CH);
    const each = (s, r, fn) => { // pixels within r metres of a segment: signed side, distance along
      const ax = s.ax * PX - ox, ay = s.ay * PX * KY - oy, bx = s.bx * PX - ox, by = s.by * PX * KY - oy, R = r * PX + 1;
      const X0 = Math.max(0, Math.min(ax, bx) - R | 0), X1 = Math.min(CH - 1, Math.max(ax, bx) + R | 0), Y0 = Math.max(0, Math.min(ay, by) - R | 0), Y1 = Math.min(CH - 1, Math.max(ay, by) + R | 0);
      for (let y = Y0; y <= Y1; y++) { const py = wy(y) - s.ay; for (let x = X0; x <= X1; x++) { const px = wx(x) - s.ax; let t = px * s.ux + py * s.uy; const side = py * s.ux - px * s.uy, o = t < 0 ? t : t > s.l ? t - s.l : 0, d = o ? Math.hypot(side, o) : Math.abs(side); if (d < r) fn(y * CH + x, d, side, t, o); } }
    };
    for (const s of rail) each(s, 2.4, (i, d, side, t) => { kind[i] = 5; tie[i] = Math.abs(Math.abs(side) - .72) < .1 ? 2 : (Math.abs(side) < 1.15 && ((t + s.s) % .9 + .9) % .9 < .3) ? 1 : 0; });
    for (const s of segs) each(s, s.e.hw + s.e.sw, (i, d) => { edge[i] = Math.min(edge[i], d - s.e.hw); if (d - s.e.hw > 0 && !(edge[i] < 0)) kind[i] = 6; if (d < s.e.hw) kind[i] = 7; });
    const mark = new Uint8Array(CH * CH);
    for (const s of segs) { const e = s.e; each(s, e.hw, (i, d, side, t, o) => {
      if (o) return; const at = s.s + t, a = at - e.t0, z = e.len - e.t1 - at; if (a < 0 || z < 0) return; const wide = e.k < 4;
      for (const c of e.cross) if (at >= c.a && at <= c.b) { const q = ((side + 40) % 1.1 + 1.1) % 1.1; if (d < e.hw - .35 && q < .58) mark[i] = 1; else if (!mark[i]) mark[i] = 9; return; }
      for (const c of e.stops) if (at >= c.a && at <= c.b && side * c.dir > (e.ow ? -e.hw + .3 : .15) && d < e.hw - .3) { mark[i] = 1; return; }
      if (e.zone && e.k > 1 && d < e.hw - .25 && !mark[i]) mark[i] = 3;
      if (!wide || (a < 1 || z < 1)) return;
      if (!e.ow && Math.abs(side) < (e.ln > 2 ? .24 : .1) && (e.ln < 4 || Math.abs(side) > .08)) mark[i] = 2;
      const lanes = e.ow ? e.ln : e.ln / 2, w = 3.2;
      for (let k = 1; k < lanes; k++) for (const g of e.ow ? [1] : [1, -1]) { const at0 = e.ow ? (k - lanes / 2) * w : k * w * g; if (Math.abs(side - at0) < .08 && ((at % 8 < 4) || z < 26 || a < 5)) mark[i] = 1; }
      if (e.k < 3 && Math.abs(d - (e.hw - .3)) < .07) mark[i] = 1;
    }); }
    for (const q of M.baysNear(x0 - 8, y0 - 8, x1 + 8, y1 + 8)) { // parking bays: a white frame, the wanted one pink-lined by the game itself
      const c = Math.cos(q.h), n = Math.sin(q.h);
      for (let y = 0; y < CH; y++) { const py = wy(y) - q.y; if (Math.abs(py) > 5) continue; for (let x = 0; x < CH; x++) { const px = wx(x) - q.x; if (Math.abs(px) > 5) continue; const u = px * c + py * n, v = py * c - px * n, i = y * CH + x;
        if (Math.abs(u) <= q.l / 2 + .08 && Math.abs(v) <= q.w / 2 + .08) { if (kind[i] !== 7) { kind[i] = 7; edge[i] = -1; } const f = Math.abs(v) > q.w / 2 - .08 || (q.par ? Math.abs(u) > q.l / 2 - .08 : u > q.l / 2 - .08); mark[i] = f ? 1 : 0; } } }
    }
    const sh = new Uint8Array(CH * CH);
    for (const w of M.bldsNear(x0 - 12, y0 - 12, x1 + 4, y1 + 4)) { const n = Math.min(5, w.H * .42), P = toP(w.p); for (let k = .4; k <= n; k += .5) fill({ d: sh, w: CH, h: CH }, P.map((v, i) => i & 1 ? v + k * 5.2 * KY : v + k * 8.4), () => 1); }
    const C = {}; for (const k in G) C[k] = Array.isArray(G[k]) ? G[k] : [G[k], G[k]];
    const base = [M.hilly((x0 + x1) / 2, (y0 + y1) / 2) ? C.wood : C.lot, C.grass, C.wood, C.sand, C.water, C.rail, C.walk, C.road], wet = M.theme === 'rain';
    for (let y = 0; y < CH; y++) for (let x = 0; x < CH; x++) {
      const i = y * CH + x, X = ox + x, Y = oy + y, k = kind[i], r = hash(X, Y); let c = base[k][0]; const m = mark[i], di = (X + Y) & 1;
      if (k === 7) {
        c = m === 1 ? (r < .07 ? base[7][0] : G.line) : m === 2 ? G.mid : m === 3 ? (r < .1 ? base[7][1] : mix(G.zone, 0x62676f, .5)) : r < .05 ? base[7][1] : r > .985 ? 0x72777e : c;
        if (edge[i] > -.22 && m !== 1) c = 0x4f545e;
        if (wet && m !== 1) { let p = 0; for (let v = -1; v < 2 && !p; v++) for (let u = -1; u < 2; u++) { const gx = (X >> 6) + u, gy = (Y >> 5) + v, h = hash(gx, gy); if (h < .74) continue; const dx = (X - (gx + .2 + hash(gy, gx) * .6) * 64) / (8 + h * 26 * hash(gx, gy + 7)), dy = (Y - (gy + .3 + hash(gx + 9, gy) * .4) * 32) / (5 + h * 9), q = dx * dx + dy * dy + Math.sin(X * .22 + gy) * .16 + Math.sin(Y * .5 + X * .1) * .12; if (q < 1) { p = q > .8 ? 1 : 2; break; } } if (p) c = mix(c, p === 1 ? 0xc4d6e6 : 0x8fa9c2, (X * 2 + Y * 5) % 23 < 3 && p === 2 ? .6 : .34); }
      } else if (k === 6) { const u = Math.floor(wx(x) * 2.2 + wy(y) * 2.2), v = Math.floor(wx(x) * 2.2 - wy(y) * 2.2), fu = (wx(x) * 2.2 + wy(y) * 2.2) - u, fv = (wx(x) * 2.2 - wy(y) * 2.2) - v; c = edge[i] < .28 ? G.curb : fu < .2 || fv < .2 ? 0x8d8e90 : hash(u, v) < .3 ? base[6][1] : c; if (edge[i] < .1) c = 0x7c7d80; }
      else if (k === 5) c = tie[i] === 2 ? 0x4a4f5c : tie[i] === 1 ? 0x6b5648 : r < .4 ? base[5][1] : c;
      else if (k === 0) c = r < .1 ? base[0][1] : hash(X >> 4, Y >> 4) < .2 && di ? base[0][1]===0x517a49 ? 0x517a49 : 0x9fa57e : hash(X >> 2, Y >> 1) > .985 ? 0x86ac64 : c;
      else if (k === 1 || k === 2) { const t = hash(X >> 2, Y >> 1); c = t < .3 && di ? base[k][1] : r > .985 ? (k === 1 ? 0xa9c67f : 0x6e9a5b) : c; }
      else c = r < .12 ? base[k][1] : c;
      if (sh[i]) c = mix(c, 0x2a3260, .4);
      b.d[i] = hex(c);
    }
    return b.done();
  }

  // ---- Buildings: a real outline pulled up, its walls and roof given bricks, windows, tanks ---
  const WALL = [[0xc98f6e, 0xb87d5e], [0xb97a5c, 0xa86c50], [0xd8c3a2, 0xc9b292], [0xc48369, 0xb3745b], [0xcfc8bd, 0xbfb8ad]], ROOF = [0x6f9a55, 0x6f9a55, 0x86a06a, 0xb4b1a8, 0x9a6a55];
  function building(w, M) {
    const p = w.p, n = p.length, H = w.H, hp = Math.round(H * PX * KZ); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i += 2) { const X = p[i] * PX, Y = p[i + 1] * PX * KY; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    x0 = Math.floor(x0) - 2; x1 = Math.ceil(x1) + 2; y0 = Math.floor(y0) - hp - 26; y1 = Math.ceil(y1) + 2;
    const b = buf(x1 - x0, y1 - y0), P = []; for (let i = 0; i < n; i += 2) P.push(p[i] * PX - x0, p[i + 1] * PX * KY - y0);
    const id = w.i, pal = w.kind === 1 ? [0xe3ddd0, 0xd2ccc0] : w.kind === 2 ? [0xd8c3a2, 0xc9b292] : w.kind >= 3 ? [[0xcfc8bd, 0xbfb8ad], [0xb9c3cb, 0xa9b3bb], [0xd8c3a2, 0xc9b292]][id % 3] : WALL[id * 7 % 5], brick = w.kind === 0 && pal[0] !== 0xcfc8bd, FL = w.kind === 1 ? 2.8 : 3.1;
    const walls = []; // outlines run clockwise on screen, so walls facing the camera run right to left
    for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const ax = P[j], ay = P[j + 1], bx = P[i], by = P[i + 1]; const len = Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]); if (bx < ax - .01) walls.push({ ax: bx, ay: by, bx: ax, by: ay, len, q: Math.max(ay, by), lit: ay < by ? .74 : 1.0 }); }
    walls.sort((a, e) => (a.ay + a.by) - (e.ay + e.by));
    for (const s of walls) {
      const dx = s.bx - s.ax, sl = (s.by - s.ay) / dx, lit = s.lit, cool = lit < 1 ? .1 : 0, wc = [0x3a4a70, 0x4d6590, 0x7f9cc0], cols = Math.max(1, Math.floor(s.len / 2.6)), cw = s.len / cols;
      fill(b, [s.ax, s.ay, s.bx, s.by, s.bx, s.by - hp, s.ax, s.ay - hp], (x, y) => {
        const t = (x + .5 - s.ax) / dx, u = t * s.len, z = (s.ay + sl * (x + .5 - s.ax) - y) / PX / KZ, fz = z / FL, f = Math.floor(fz), v = (fz - f) * FL, cu = (u % cw) / cw, X = x + x0, Y = y + y0; let c = pal[0];
        if (z < .35) return shade(0x8b8a88, lit, cool);
        if (brick) { const row = Math.floor(z / .42); c = (z % .42) < .14 && ((X + Y) & 1) ? mix(pal[0], pal[1], .9) : hash(Math.floor(u / .7 + (row & 1) * .5) + id * 31, row) < .16 ? pal[1] : c; }
        else if (hash(X >> 1, Y >> 1) < .05) c = pal[1];
        if (H - z < .45) return shade(0xf1e6cc, lit, cool);
        if (w.kind !== 1 && z > FL - .2 && v < .22) c = mix(pal[1], 0x6a5a58, .25);
        const shop = w.shop && f === 0;
        if (shop && z > 2.45 && z < 3.2) return shade([0xe8806a, 0x4f8f8a, 0x4f79b8, 0xe9d9b8, 0x7f6aa0][(id + Math.floor(u / 7)) % 5], lit * (((u * 2 | 0) & 1) ? 1.08 : .92), cool);
        const wu = shop ? .06 : w.kind === 1 ? .16 : .24, a = shop ? .4 : .95, h = shop ? 2.3 : 2.2;
        if (cu > wu && cu < 1 - wu && v > a && v < h && H - z > .8) {
          const e = Math.min(cu - wu, 1 - wu - cu) * cw; if (e < .11 || v - a < .16) return shade(0xf1e6cc, lit * .95, cool); if (h - v < .12) return hex(0x2a3352);
          if (Math.abs(cu - .5) * cw < .05) return shade(0xdcd6c8, lit * .9, cool);
          const k = hash(Math.floor(u / cw) + id * 13, f + 7); return hex(k > .84 && !shop ? 0xd8c7a0 : (u - z * .6 + 50) % 1.5 < .3 ? wc[2] : k > .5 ? wc[1] : wc[0]);
        }
        if (w.kind === 1 && v < .5 && z > 1) c = 0xc9c3b7;
        if (x + .5 - s.ax < 1 || s.bx - x - .5 < 1) c = mix(c, NAVY, .25);
        return shade(c, lit, cool);
      });
      for (let x = Math.max(0, Math.round(s.ax)); x < s.bx; x++) { const y = Math.round(s.ay + sl * (x + .5 - s.ax)); for (const Y of [y - 1, y - hp]) if (Y >= 0 && Y < b.h && x < b.w) b.d[Y * b.w + x] = hex(NAVY); }
    }
    const roof = P.map((v, i) => i & 1 ? v - hp : v), rc = w.kind === 1 ? 0xb9b6ad : ROOF[hash(id, 77) * 5 | 0], T = { d: new Uint8Array(b.w * b.h), w: b.w, h: b.h };
    fill(T, roof, () => 1);
    for (let y = 1; y < b.h - 1; y++) for (let x = 1; x < b.w - 1; x++) { const i = y * b.w + x; if (!T.d[i]) continue; let e = 9; for (let k = 1; k < 6 && e > 8; k++) if (!T.d[i - k] || !T.d[i + k] || !T.d[i - k * b.w] || !T.d[i + k * b.w]) e = k; b.d[i] = e === 1 ? hex(NAVY) : e < 4 ? hex(0xf1e6cc) : e === 4 ? shade(rc, .62, .05) : shade(hash(x + x0 >> 1, y + y0) < .12 ? mix(rc, NAVY, .12) : rc, 1); }
    let cx = 0, cy = 0; for (let i = 0; i < n; i += 2) { cx += roof[i] * 2 / n; cy += roof[i + 1] * 2 / n; } cx |= 0; cy |= 0;
    const free = (x, y, r) => { for (let q = -r; q <= r; q += r) for (let k = -r; k <= r; k += r) if (!T.d[(y + k * .7 | 0) * b.w + (x + q | 0)]) return false; return true; };
    const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = c; };
    if (free(cx, cy, 24)) { // the stair house, turned with the building
      const a = Math.atan2(p[3] - p[1], p[2] - p[0]), c = Math.cos(a), s = Math.sin(a), q = [[-1.5, -1.2], [1.5, -1.2], [1.5, 1.2], [-1.5, 1.2]].map(([u, v]) => [cx + (u * c - v * s) * PX, cy + (u * s + v * c) * PX * KY]), h = 13;
      for (let i = 0; i < 4; i++) { const A = q[i], B = q[(i + 1) % 4]; if (B[0] < A[0]) fill(b, [A[0], A[1], B[0], B[1], B[0], B[1] - h, A[0], A[1] - h], (x, y) => shade(0xe4d6b8, A[1] < B[1] ? .74 : 1)); }
      fill(b, q.flatMap(v => [v[0], v[1] - h]), () => hex(0xf1e6cc)); fill(b, q.flatMap(v => [cx + (v[0] - cx) * .74, cy - h + (v[1] - cy) * .74]), () => shade(rc, 1.05));
    }
    if (w.kind === 0 && id % 3 !== 1) { const tx = cx + (id % 2 ? 17 : -19), ty = cy + 7; if (free(tx, ty, 9)) for (let y = -14; y < 5; y++) for (let x = -6; x <= 6; x++) { const e = x * x / 36 + (y > 0 ? y * y / 16 : y < -10 ? (y + 10) ** 2 / 16 : 0); if (e < 1) put(tx + x, ty + y, hex(Math.abs(x) === 6 ? NAVY : y < -10 ? 0x9cc3da : x < -2 ? 0x7fb0cc : x > 3 ? 0x3f6a8c : 0x5b8fb0)); } }
    outline(b);
    // Where the building would hide a road, leave only a fine weave of it, so what drives behind still reads.
    let see = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; if (!b.d[i]) continue; const X = x + x0, Y = y + y0; if (M.onRoad(X / PX, Y / PX / KY)) { see++; if ((X & 3) !== (Y & 1) * 2 || Y & 1 && 0) b.d[i] = 0; else if (Y % 2) b.d[i] = 0; } }
    return { c: b.done(), x: x0, y: y0, y1 };
  }

  // ---- Street furniture -------------------------------------------------------------------
  function draw(w, h, fn) { const b = buf(w, h); fn((x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) b.d[y * w + x] = hex(c); }); outline(b); return b.done(); }
  function tree(k, pink) { const T = pink ? [0xc97fa0, 0xe8a8c0, 0xf6cbd8] : k === 2 ? [0x3f6b45, 0x568a50, 0x74a860] : [0x4f7d42, 0x6f9a55, 0x93bb6c]; return draw(40, 50, put => {
    for (let y = 30; y < 47; y++) for (let x = -2; x < 2; x++) put(20 + x, y, x < 0 ? 0x8a6248 : 0x5f4238);
    const blobs = []; for (let i = 0; i < 9; i++) blobs.push([20 + Math.cos(i * 2.4 + k) * (i ? 8.5 : 0), 18 + Math.sin(i * 2.4 + k) * (i ? 7 : 0), 7 + hash(i, k) * 3]);
    for (let y = 1; y < 38; y++) for (let x = 1; x < 39; x++) for (const [a, c, r] of blobs) if ((x - a) ** 2 + (y - c) ** 2 < r * r) { const l = (a - x + c - y) / r + (20 - x + 18 - y) / 22, d = l + ((x + y & 1) ? .22 : -.12); put(x, y, d > .75 ? T[2] : d > -.35 ? T[1] : T[0]); }
  }); }
  const props = {};
  function prop(k) {
    if (props[k]) return props[k]; let c;
    if (k === 'tree0' || k === 'tree1' || k === 'tree2') c = tree(+k[4]); else if (k === 'bloom') c = tree(3, true);
    else if (k === 'pole') c = draw(26, 62, put => { for (let y = 4; y < 60; y++) for (let x = 12; x < 15; x++) put(x, y, y > 46 && y < 56 ? ((y + x >> 2) & 1 ? 0x2c3040 : 0xd98d3a) : x === 12 ? 0xb9b8b4 : 0x86868c); for (let x = 3; x < 24; x++) { put(x, 8, 0x8f8f94); put(x, 13, 0x8f8f94); } for (const x of [4, 9, 18, 22]) put(x, 7, 0xe9e6da); for (let y = 15; y < 23; y++) for (let x = 16; x < 21; x++) put(x, y, x < 18 ? 0xb4bcc4 : 0x828b98); });
    else if (k === 'lamp') c = draw(22, 58, put => { for (let y = 6; y < 56; y++) { put(5, y, 0x8d95a5); put(6, y, 0x5c6478); } for (let x = 6; x < 18; x++) put(x, 5 - (x > 9 ? 1 : 0), 0x8d95a5); for (let x = 13; x < 20; x++) { put(x, 6, 0xfff3c4); put(x, 5, 0x5c6478); } });
    else if (k === 'garden') c = draw(58, 34, put => { for (let y = 0; y < 34; y++) for (let x = 0; x < 58; x++) { const u = (x - 29) / 27 + (y - 17) / 15, v = (x - 29) / 27 - (y - 17) / 15; if (Math.abs(u) > 1 || Math.abs(v) > 1) continue; const row = ((u + 1) * 3.5) % 1, lf = hash(x >> 1, y) < .62; put(x, y, row < .55 && lf ? (hash(x, y >> 1) < .3 ? 0x9cc46f : 0x6f9a55) : row < .7 ? 0x8a6248 : 0x745140); } });
    else if (k === 'bush') c = draw(26, 18, put => { for (let y = 1; y < 17; y++) for (let x = 1; x < 25; x++) for (const [a, b, r] of [[8, 11, 6], [17, 11, 6.4], [12, 7, 5.6]]) if ((x - a) ** 2 + (y - b) ** 2 < r * r) { const l = (a - x + b - y) / r + ((x + y & 1) ? .2 : -.1); put(x, y, l > .7 ? 0x93bb6c : l > -.4 ? 0x6f9a55 : 0x4f7d42); } });
    else if (k === 'cone') c = draw(12, 14, put => { for (let y = 1; y < 12; y++) for (let x = -y / 2.6; x <= y / 2.6; x++) put(6 + x, y, y > 4 && y < 7 ? 0xfff6df : x > 1 ? 0xb8482c : 0xd9632f); for (let x = 1; x < 11; x++) put(x, 12, 0xb8482c); });
    else if (k === 'shelter') c = draw(54, 44, put => { for (let y = 4; y < 14; y++) for (let x = 4; x < 50; x++) put(x, y, y > 11 ? 0x3c6f6a : (x + y) % 6 < 1 ? 0x5a9a94 : 0x4f8f8a); for (const x of [6, 47]) for (let y = 14; y < 41; y++) { put(x, y, 0xb4bcc4); put(x + 1, y, 0x6b7386); } for (let y = 16; y < 32; y++) for (let x = 10; x < 45; x++) if ((x + y) % 9 < 2 || y === 16) put(x, y, 0xa9c3d4); for (let x = 11; x < 44; x++) for (let y = 32; y < 36; y++) put(x, y, y < 34 ? 0xb98a5c : 0x7d5a40); for (const x of [13, 40]) for (let y = 36; y < 41; y++) put(x, y, 0x5c4436); });
    else if (k === 'pots') c = draw(24, 18, put => { [[5, 0xe8a8c0], [12, 0x93bb6c], [19, 0xe8806a]].forEach(([x, q], i) => { for (let y = 10; y < 16; y++) for (let d = -3; d < 4; d++) if (Math.abs(d) < 4 - (y - 10) / 4) put(x + d, y, d < 0 ? 0xb9714c : 0x94573c); for (let a = 0; a < 16; a++) put(x + Math.cos(a) * 3, 7 + Math.sin(a * 1.7) * 3, a % 3 ? 0x6f9a55 : q); }); });
    else if (k === 'machine') c = draw(16, 26, put => { for (let y = 2; y < 24; y++) for (let x = 2; x < 14; x++) put(x, y, x > 11 ? 0x35548a : y < 4 ? 0x7d9ed0 : y > 5 && y < 13 && x > 2 && x < 11 ? ([0xe8806a, 0xfff6df, 0x7fd6c6][(x >> 1) % 3]) : 0x4f79b8); for (let x = 4; x < 10; x++) put(x, 19, 0x1c2342); });
    else if (k.startsWith('light')) { const on = k.slice(5); c = draw(16, 56, put => { for (let y = 24; y < 54; y++) { put(7, y, 0x9aa1ae); put(8, y, 0x5c6478); } for (let y = 1; y < 25; y++) for (let x = 2; x < 14; x++) put(x, y, x > 11 ? 0x14182c : 0x2a3150); [['r', 0xff4a3c, 0x5a2a34, 5], ['y', 0xffb43c, 0x5a4630, 12], ['g', 0x4fe08a, 0x24504a, 19]].forEach(([n, a, d, y]) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (u * u + v * v < 11) put(7 + u, y + v, n === on ? (u + v < -2 ? 0xffffff : a) : d); }); }); }
    else if (k === 'sign30') c = draw(18, 34, put => { for (let y = 16; y < 32; y++) { put(8, y, 0x9aa1ae); put(9, y, 0x5c6478); } for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const r = x * x + y * y; if (r < 66) put(8 + x, 8 + y, r > 38 ? 0xd9362f : 0xfff6df); } const D = ['111.111', '..1.1.1', '.11.1.1', '..1.1.1', '111.111']; D.forEach((s, y) => [...s].forEach((q, x) => q === '1' && put(5 + x, 6 + y, 0x1c2342))); });
    else if (k === 'deer') c = draw(26, 24, put => { for (let y = 9; y < 15; y++) for (let x = 5; x < 19; x++) put(x, y, y < 11 ? 0xc08a5e : 0x9a6a48); for (const x of [6, 8, 15, 17]) for (let y = 15; y < 22; y++) put(x, y, 0x7a5238); for (let y = 4; y < 10; y++) for (let x = 17; x < 21; x++) put(x, y, 0xb07c54); for (let x = 18; x < 24; x++) for (let y = 3; y < 7; y++) put(x, y, 0xc08a5e); put(22, 4, 0x1c2342); put(18, 1, 0xb07c54); put(18, 2, 0xb07c54); put(4, 9, 0xfff6df); });
    else if (k === 'ball') c = draw(9, 9, put => { for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 12) put(4 + x, 4 + y, (x + y) & 2 ? 0xfff6df : 0x4f79b8); });
    else if (k === 'wall') c = draw(30, 22, put => { for (let y = 2; y < 20; y++) for (let x = 1; x < 29; x++) put(x, y, y < 5 ? 0xf1e6cc : (y % 4 === 0 || (x + (y >> 2) * 3) % 7 === 0) ? 0xa86c50 : 0xc98f6e); });
    return props[k] = c;
  }
  return { PX, KY, KZ, CH, NAVY, hash, hex, buf, fill, outline, chunk, building, prop, draw, cv };
})();
