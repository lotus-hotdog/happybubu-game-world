// PROTOTYPE - NOT FOR PRODUCTION
// Question: 물살을 거스른 만큼 시간이 되돌아가고 뗏목만 시간에서 벗어나는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-29
// The river as a height field and a flow field. Water stands wherever the ground is lower than the water level,
// so one number (the level) floods a village or bares a sandbank.
'use strict';
const CELL = 20, MIN_DEPTH = 0.2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (a, b = 0) => { let t = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); t ^= t >>> 13; t = Math.imul(t, 1103515245); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
function curve(p) { // Catmull-Rom through the points [x, y, half width], one sample every 24 px
  const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 24));
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } }
  o.push(p[p.length - 1].slice()); return o;
}
class Field {
  constructor(m) {
    this.w = Math.ceil(m.w / CELL) + 1; this.h = Math.ceil(m.h / CELL) + 1; const N = this.w * this.h, land = m.land || 1.1;
    this.H = new Float32Array(N).fill(land); this.X = new Float32Array(N); this.Y = new Float32Array(N); this.G = new Float32Array(N); const sum = new Float32Array(N), E = tune.edge_flow;
    const each = (x0, y0, x1, y1, f) => { for (let j = Math.max(0, Math.floor(y0 / CELL)); j <= Math.min(this.h - 1, Math.ceil(y1 / CELL)); j++) for (let i = Math.max(0, Math.floor(x0 / CELL)); i <= Math.min(this.w - 1, Math.ceil(x1 / CELL)); i++) f(j * this.w + i, i * CELL, j * CELL); };
    const oval = (e, k, f) => each(e.x - e.rx * k, e.y - e.ry * k, e.x + e.rx * k, e.y + e.ry * k, (n, x, y) => f(n, Math.hypot((x - e.x) / e.rx, (y - e.y) / e.ry), x, y));
    for (const e of m.basins || []) oval(e, 1.5, (n, q) => { this.H[n] = Math.min(this.H[n], q < 1 ? e.h : e.h + (q - 1) * Math.min(e.rx, e.ry) / 160); if (q < 1) { this.X[n] = e.fx || 0; this.Y[n] = e.fy || 0; } });
    for (const r of m.rivers || []) {
      const c = r.line = curve(r.p), best = new Map(), reach = 190;
      for (let i = 0; i < c.length; i++) { const [cx, cy, w] = c[i], a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, R = w + reach;
        each(cx - R, cy - R, cx + R, cy + R, (n, x, y) => { const d = Math.hypot(x - cx, y - cy), v = d < w ? (d / w) ** 2 - 1 : (d - w) / 160, o = best.get(n); if (!o || v < o[0]) best.set(n, [v, tx, ty]); }); }
      for (const [n, [v, tx, ty]] of best) { this.H[n] = Math.min(this.H[n], v * (v < 0 ? r.deep || 1 : 1)); if (v < 0) { const k = -v, f = r.f * (E + (1 - E) * Math.pow(k, 1.6)), s = sum[n]; if (!s) { this.X[n] = this.Y[n] = 0; } this.X[n] = (this.X[n] * s + tx * f * k) / (s + k); this.Y[n] = (this.Y[n] * s + ty * f * k) / (s + k); this.G[n] = (this.G[n] * s + (r.g || 0) * k) / (s + k); sum[n] = s + k; } }
    }
    for (const e of m.pools || []) oval(e, 2, (n, q) => { const v = q < 1 ? (q * q - 1) * (e.deep || 1) : (q - 1) * Math.min(e.rx, e.ry) / 160; this.H[n] = Math.min(this.H[n], v); });
    for (const e of m.isles || []) oval(e, 1.5, (n, q) => { if (q < 1) this.H[n] = Math.max(this.H[n], Math.min(e.h || .9, (1 - q) * Math.min(e.rx, e.ry) / 60)); const k = smooth(.95, 1.45, q); this.X[n] *= k; this.Y[n] *= k; });
    for (const e of m.rings || []) oval(e, 1.4, (n, q) => { if (Math.abs(q - 1) < (e.t || .16)) this.H[n] = Math.max(this.H[n], e.h); });
    for (const e of m.shoals || []) oval(e, 1, (n, q) => { this.H[n] = Math.max(this.H[n], e.h - q ** 6 * .5); });
    for (const e of m.whirls || []) each(e.x - e.r, e.y - e.r, e.x + e.r, e.y + e.r, (n, x, y) => { const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy), q = d / e.r; if (q >= 1) return; const p = Math.sin(Math.PI * Math.pow(q, .8)) ** .8 * e.f, k = smooth(1, .75, q), ux = dx / (d || 1), uy = dy / (d || 1), s = e.s || 1;
      this.X[n] = lerp(this.X[n], -uy * s * p - ux * p * .1, k); this.Y[n] = lerp(this.Y[n], ux * s * p - uy * p * .1, k); this.H[n] = Math.min(this.H[n], q * q - 1.1); this.G[n] = e.g ?? this.G[n]; });
  }
  at(A, x, y) { const u = clamp(x / CELL, 0, this.w - 1.001), v = clamp(y / CELL, 0, this.h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * this.w + i; return (A[n] * (1 - a) + A[n + 1] * a) * (1 - b) + (A[n + this.w] * (1 - a) + A[n + this.w + 1] * a) * b; }
  ground(x, y) { return this.at(this.H, x, y); }
  flow(x, y) { return [this.at(this.X, x, y), this.at(this.Y, x, y)]; }
  slope(x, y) { const gx = this.ground(x + 12, y) - this.ground(x - 12, y), gy = this.ground(x, y + 12) - this.ground(x, y - 12), l = Math.hypot(gx, gy); return l < 1e-4 ? [0, 0, 0] : [gx / l, gy / l, l / 24]; }
  nearest(x, y, L) { for (let r = 0; r < 900; r += 20) for (let k = 0, n = Math.max(1, r / 8 | 0); k < n; k++) { const a = k / n * 6.2832, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (u > 20 && v > 20 && u < (this.w - 2) * CELL && v < (this.h - 2) * CELL && L - this.ground(u, v) > MIN_DEPTH + .08) return [u, v]; } return [x, y]; }
}
