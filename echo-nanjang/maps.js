// PROTOTYPE - NOT FOR PRODUCTION
// Question: 내가 친 소리가 악기 탑을 건너며 연쇄되는 규칙이 디펜스를 미치도록 신나게 만드는가?
// Date: 2026-12-28
// The seven grounds, 28 by 16 tiles. A path is a line of corners; what stands where is a list.
'use strict';
const MW = 28, MH = 16, TREE = 0, GROUND = 1, PATH = 2, WATER = 3, SNOW = 5, ROCK = 7;
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise2(x, y) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, s = t => t * t * (3 - 2 * t), a = hash2(X, Y), b = hash2(X + 1, Y), c = hash2(X, Y + 1), d = hash2(X + 1, Y + 1); return (a + (b - a) * s(u)) * (1 - s(v)) + (c + (d - c) * s(u)) * s(v); }
/** Rounds the corners of a line of tiles and measures it: at(d) is the point d tiles along. */
class Road {
  constructor(pts) {
    let p = pts.map(([x, y]) => [x + .5, y + .5]); for (let k = 0; k < 2; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.min(.25, .9 / l); if (i) q.push([a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c]); if (i < p.length - 2) q.push([b[0] - (b[0] - a[0]) * c, b[1] - (b[1] - a[1]) * c]); } q.push(p[p.length - 1]); p = q; }
    this.p = p; this.d = [0]; for (let i = 1; i < p.length; i++) this.d.push(this.d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.length = this.d[this.d.length - 1];
  }
  at(d, o) { const D = this.d; let a = 0, b = D.length - 2; while (a < b) { const m = (a + b + 1) >> 1; D[m] <= d ? a = m : b = m - 1; } const p = this.p[a], q = this.p[a + 1], l = D[a + 1] - D[a] || 1, t = (d - D[a]) / l, ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l; o.x = p[0] + (q[0] - p[0]) * t; o.y = p[1] + (q[1] - p[1]) * t; o.ux = ux; o.uy = uy; return o; }
  /** Distance along the road of its point nearest to x, y, and how far off that is. */
  near(x, y) { let best = [1e9, 0]; for (let i = 0; i < this.p.length - 1; i++) { const [ax, ay] = this.p[i], [bx, by] = this.p[i + 1], l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2)), d = Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y); if (d < best[0]) best = [d, this.d[i] + t * Math.sqrt(l2)]; } return { off: best[0], d: best[1] }; }
}
window.MAPS = [
  { wall: TREE, roads: [[[-1, 8], [9, 8], [9, 5], [18, 5], [18, 9], [24, 9]]], start: [12, 8], goal: [24, 9], set: [['house0', 24, 5], ['stall0', 14, 11], ['stall1', 20, 12], ['jang0', 2, 6.4], ['jang1', 2, 9.8]] },
  { wall: TREE, roads: [[[-1, 4], [6, 4], [6, 11], [12, 11], [12, 4], [18, 4], [18, 11], [23, 11], [23, 7]]], start: [9, 8], goal: [23, 7], set: [['house0', 25, 4], ['house1', 21, 3], ['stall0', 26, 9], ['stall1', 25.5, 12], ['stall2', 9, 13], ['jang0', 1, 2.6], ['jang1', 1, 5.8]] },
  { wall: TREE, roads: [[[-1, 3], [7, 3], [7, 7], [16, 7], [16, 11], [24, 11]], [[3, 16], [3, 11], [11, 11], [11, 7], [16, 7], [16, 11], [24, 11]]], water: [[20, -1], [20, 4], [21, 7], [26, 8], [29, 8]], start: [9, 9], goal: [24, 11], mill: [18.5, 5], set: [['house2', 25, 13.4], ['house0', 13, 3], ['stall1', 21, 13.5], ['jang0', 1, 1.8], ['jang1', 5, 14]] },
  { wall: ROCK, roads: [[[-1, 12], [8, 12], [8, 4], [15, 4], [15, 12], [24, 12], [24, 7]], [[-1, 12], [4, 12], [4, 7], [20, 7], [20, 3], [24, 3], [24, 7]]], closed: [1], start: [11, 9], goal: [24, 7], set: [['house1', 26, 5.2], ['house2', 26, 11], ['jang0', 1, 10.6], ['jang1', 1, 14]] },
  { wall: ROCK, snow: 1, roads: [[[-1, 6], [5, 6], [5, 12], [10, 12], [10, 3], [16, 3], [16, 12], [21, 12], [21, 6], [25, 6]]], start: [13, 8], goal: [25, 6], set: [['hut', 24, 3], ['cairn', 7, 4], ['cairn', 18.5, 8], ['jang0', 1, 4.4], ['jang1', 1, 7.8]] },
  { wall: TREE, roads: [[[5, -1], [5, 5], [14, 5], [14, 11], [24, 11]], [[-1, 11], [9, 11], [9, 8], [20, 8], [20, 11], [24, 11]]], start: [12, 9.6], goal: [24, 11], bells: [[7.5, 6.6], [11.5, 6.6], [17, 9.8]], set: [['house0', 25, 8], ['house2', 22, 5], ['jang0', 3.4, 2], ['jang1', 6.8, 2]] },
  { wall: ROCK, roads: [[[-1, 12], [6, 12], [6, 6], [12, 6], [12, 12], [18, 12], [18, 5], [24, 5]], [[28, 12], [22, 12], [22, 9], [18, 9], [18, 5], [24, 5]]], start: [15, 8], goal: [24, 5], set: [['cairn', 9, 9], ['cairn', 15, 4], ['jang0', 1, 10.4], ['jang1', 26, 10.4]], face: [14, 2.4] },
];
/** Lays out one ground: what every tile is, and where an instrument may stand. */
function layout(n) {
  const m = window.MAPS[n], t = new Uint8Array(MW * MH), free = new Uint8Array(MW * MH), roads = m.roads.map(r => new Road(r)), at = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? m.wall : t[y * MW + x], g = m.snow ? SNOW : GROUND;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const X = x + .5, Y = y + .5, off = Math.min(...roads.map(r => r.near(X, Y).off)), rim = Math.min(x - .2, y - 1, MW - 1.2 - x, MH - 1.8 - y) + (noise2(x * .5 + n * 9, y * .5) - .5) * 2.6; let k = rim > 0 || off < 1.7 ? g : m.wall;
    if (k === g && off > 3.4 && noise2(x * .45 + n * 31, y * .45 + 7) > .68) k = m.wall; // a clump of trees far from every road
    t[y * MW + x] = k; free[y * MW + x] = k === g && off > .92 && y > 0 && y < MH - 1 ? 1 : 0;
  }
  if (m.water) { const r = new Road(m.water); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (r.near(x + .5, y + .5).off < 1.05 && Math.min(...roads.map(q => q.near(x + .5, y + .5).off)) > .9) { t[y * MW + x] = WATER; free[y * MW + x] = 0; } }
  const shut = (x, y, w, h) => { for (let j = Math.round(y - h); j <= y; j++) for (let i = Math.round(x - w); i <= Math.round(x + w); i++) if (i >= 0 && j >= 0 && i < MW && j < MH) { free[j * MW + i] = 0; if (t[j * MW + i] === m.wall) t[j * MW + i] = g; } };
  for (const [k, x, y] of m.set) shut(x, y, /house|hut/.test(k) ? 1 : /stall/.test(k) ? .6 : 0, /house|hut/.test(k) ? 1 : 0); if (m.mill) shut(m.mill[0], m.mill[1], 1, 1); for (const [x, y] of m.bells || []) shut(Math.floor(x), Math.floor(y), 0, 0); shut(m.goal[0], m.goal[1], 1, 1); if (m.face) shut(m.face[0], m.face[1] - .4, 3, 2);
  return { ...m, n, t, free, roads, at, w: MW, h: MH };
}
