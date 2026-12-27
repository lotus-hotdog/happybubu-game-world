// PROTOTYPE - NOT FOR PRODUCTION
// Question: 패키지를 짜고 분기 실적을 받아보는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// Everything drawn: travel posters and the wall map (2D canvas), the people, the office (three.js).
'use strict';
const INK = '#0d2b30', TEAL = '#12474c', IVORY = '#f6e7c4', ORANGE = '#f2913d', RED = '#d8432f', WOOD = '#b9793f', MINT = '#8fd0b0';
const UIFONT = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';

// ---- Posters: one landmark drawing per destination ----------------------------------------
const posterCache = {};
function poster(id) {
  if (posterCache[id]) return posterCache[id];
  const c = document.createElement('canvas'); c.width = 300; c.height = 420;
  const g = c.getContext('2d');
  const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const P = (col, ...p) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const E = (col, x, y, rx, ry = rx, a = 0, b = Math.PI * 2) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, a, b); g.fill(); };
  const bands = (cols, y0, y1) => cols.forEach((k, i) => R(k, 0, y0 + (y1 - y0) * i / cols.length, 300, (y1 - y0) / cols.length + 1));
  const L = (col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const palm = (x, y, h, col) => { g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - h * .6, x + 30, y - h); g.stroke();
    for (const [dx, dy] of [[-62, 12], [-46, -26], [0, -46], [48, -24], [62, 16], [24, 40], [-30, 40]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x + 30, y - h); g.quadraticCurveTo(x + 30 + dx * .5, y - h + dy - 22, x + 30 + dx, y - h + dy); g.quadraticCurveTo(x + 30 + dx * .5, y - h + dy + 2, x + 30, y - h + 8); g.fill(); } };
  const draw = {
    jeju() { bands(['#f8c98a', '#f7b56b', '#f3a052'], 0, 230); E('#fff0c9', 215, 85, 38); P('#2d7a72', -20, 250, 95, 125, 118, 132, 140, 122, 330, 250); P('#1f5f5c', 95, 125, 118, 132, 140, 122, 175, 160, 130, 175, 80, 160);
      bands(['#3f9a83', '#2f8272'], 230, 330); for (const [x, y] of [[40, 285], [92, 300], [250, 290]]) { E('#1c5a45', x, y, 30, 24); E('#f07f2a', x - 10, y - 4, 7); E('#f07f2a', x + 11, y + 5, 7); E('#f07f2a', x + 4, y - 13, 7); }
      R('#3b4346', 158, 232, 54, 90); E('#4a5356', 185, 228, 30, 30); P('#3b4346', 152, 214, 160, 190, 210, 190, 218, 214); E('#222a2c', 175, 226, 5, 6); E('#222a2c', 195, 226, 5, 6); R('#2c3436', 181, 232, 8, 14); R('#2c3436', 160, 270, 34, 9); R('#2c3436', 178, 288, 34, 9); },
    osaka() { bands(['#f6d9b0', '#f3b8a0', '#e88f86'], 0, 330); E('#d8432f', 150, 120, 74); const roof = (y, w) => { P('#1d5a5a', 150 - w, y + 26, 150 - w * .72, y, 150 + w * .72, y, 150 + w, y + 26, 150 + w * .9, y + 30, 150 - w * .9, y + 30); };
      R('#fbf1da', 122, 120, 56, 40); roof(98, 52); R('#fbf1da', 108, 158, 84, 40); roof(136, 74); R('#fbf1da', 92, 206, 116, 46); roof(182, 96); roof(236, 112); R('#fbf1da', 78, 264, 144, 24); P('#6d6a63', 40, 330, 70, 286, 230, 286, 260, 330);
      for (const x of [130, 160]) R(INK, x, 134, 9, 14); for (const x of [112, 145, 178]) R(INK, x, 216, 10, 16); for (const [x, y] of [[30, 60], [60, 90], [255, 70], [270, 220], [20, 230], [236, 30]]) { E('#fbd5d5', x, y, 9, 5); E('#fbd5d5', x + 5, y + 6, 5, 9); } },
    danang() { bands(['#fbe3a6', '#f9c878', '#f4a765'], 0, 190); E('#fff4d0', 95, 130, 36); bands(['#2f9aa0', '#27868f', '#1f717c'], 190, 285); P('#f2dba3', 0, 270, 110, 262, 300, 296, 300, 330, 0, 330); P('#2f6d62', 180, 192, 220, 150, 260, 168, 300, 130, 300, 192);
      E('#7d4b24', 95, 262, 46, 20); E('#a9683a', 95, 254, 42, 13); L('#7d4b24', 5, 120, 250, 158, 214); palm(215, 330, 200, '#1c4b44'); },
    bangkok() { bands(['#5b3b6f', '#a34d6d', '#e2795c', '#f6ab5b'], 0, 300); E('#ffe2a0', 150, 215, 55); const sp = (x, y, s, k) => { P(k, x - 46 * s, y, x - 34 * s, y - 34 * s, x - 22 * s, y - 80 * s, x - 9 * s, y - 130 * s, x, y - 200 * s, x + 9 * s, y - 130 * s, x + 22 * s, y - 80 * s, x + 34 * s, y - 34 * s, x + 46 * s, y); for (let i = 1; i < 5; i++) R('#f7cf6b', x - (44 - i * 8) * s, y - i * 27 * s, (88 - i * 16) * s, 5 * s); };
      sp(60, 300, .7, '#51304f'); sp(240, 300, .7, '#51304f'); sp(150, 300, 1.15, '#38213f'); R('#2a6a72', 0, 296, 300, 34); P('#1b2b36', 90, 312, 210, 312, 192, 326, 108, 326); P('#d8432f', 118, 312, 128, 296, 172, 296, 182, 312); },
    sapporo() { bands(['#2f6684', '#5d93ab', '#a9cbd2'], 0, 220); P('#7fa3b3', 0, 230, 90, 90, 170, 230); P('#fff', 58, 140, 90, 90, 119, 140, 104, 132, 92, 146, 76, 132); P('#6b90a4', 110, 230, 215, 70, 320, 230); P('#fff', 176, 128, 215, 70, 254, 128, 234, 120, 214, 138, 196, 120); R('#eef5f3', 0, 222, 300, 108);
      R('#c65b3a', 122, 200, 62, 84); P('#7b2f25', 112, 204, 153, 166, 194, 204); R('#f6e7c4', 138, 150, 30, 40); P('#7b2f25', 132, 152, 153, 128, 174, 152); E('#fff', 153, 170, 10); L(INK, 2, 153, 163, 153, 170, 159, 172); R('#ffd27a', 130, 226, 14, 20); R('#ffd27a', 162, 226, 14, 20);
      for (const [x, y, s] of [[45, 296, 1], [80, 312, .8], [240, 300, 1.1], [276, 318, .8]]) for (let i = 0; i < 3; i++) { P('#1f5a56', x - 26 * s + i * 5 * s, y - i * 24 * s, x, y - (44 + i * 24) * s, x + 26 * s - i * 5 * s, y - i * 24 * s); P('#fff', x - 9 * s, y - (30 + i * 24) * s, x, y - (44 + i * 24) * s, x + 9 * s, y - (30 + i * 24) * s); } },
    sing() { bands(['#1b4a66', '#2f7d87', '#74b79e', '#f3cf87'], 0, 270); for (const x of [92, 146, 200]) { P('#f6e7c4', x, 270, x + 8, 120, x + 34, 120, x + 40, 270); for (let y = 134; y < 262; y += 14) R('#c99f63', x + 9, y, 24, 4); } P('#fdf6e0', 72, 118, 84, 104, 236, 100, 262, 108, 246, 122, 96, 122); 
      const tree = (x, h, s) => { P('#7d2f52', x - 5 * s, 290, x - 9 * s, 290 - h, x + 9 * s, 290 - h, x + 5 * s, 290); P('#b5476d', x - 40 * s, 290 - h - 18 * s, x, 290 - h + 16 * s, x + 40 * s, 290 - h - 18 * s, x, 290 - h - 8 * s); }; tree(40, 100, 1); tree(265, 80, .9); tree(76, 54, .7); bands(['#1f6a74', '#185862'], 280, 330); },
    cairo() { bands(['#f9dc9a', '#f6bd6c', '#ee9550'], 0, 250); E('#fff2c4', 75, 90, 34); P('#d99a4c', 60, 260, 175, 90, 290, 260); P('#a96a31', 175, 90, 290, 260, 200, 260); P('#cf8d42', -40, 270, 50, 150, 140, 270); P('#9a5d2a', 50, 150, 140, 270, 72, 270); P('#e7b76b', 0, 262, 120, 250, 300, 268, 300, 330, 0, 330);
      const k = '#54301c'; E(k, 190, 285, 32, 14); E(k, 182, 272, 11, 14); E(k, 200, 272, 11, 14); L(k, 7, 216, 284, 234, 276, 238, 256); E(k, 245, 254, 11, 6); for (const x of [166, 176, 204, 213]) L(k, 5, x, 288, x, 320); },
    paris() { bands(['#f3c9b4', '#eeb1a0', '#dd8d8b'], 0, 300); E('#fbe9c9', 215, 95, 42); for (const [x, h] of [[0, 50], [40, 62], [205, 58], [250, 48]]) { R('#a9606b', x, 300 - h, 48, h); P('#7e4757', x - 2, 300 - h, x + 8, 285 - h, x + 40, 285 - h, x + 50, 300 - h); for (let i = 0; i < 3; i++) R('#f8dba0', x + 7 + i * 13, 310 - h, 6, 12); }
      const k = '#26343f'; g.fillStyle = k; g.beginPath(); g.moveTo(147, 48); g.quadraticCurveTo(140, 220, 84, 310); g.lineTo(118, 310); g.quadraticCurveTo(150, 250, 182, 310); g.lineTo(216, 310); g.quadraticCurveTo(160, 220, 153, 48); g.fill(); R(k, 118, 218, 64, 9); R(k, 130, 158, 40, 7); P('#dd8d8b', 143, 210, 150, 172, 157, 210); L('#dd8d8b', 2, 126, 252, 150, 230, 174, 252); R('#3f7a62', 0, 306, 300, 24); },
    rome() { bands(['#f8d79b', '#f2b277', '#e78e62'], 0, 280); E('#fff0c4', 70, 80, 32); P('#c77b4d', 30, 290, 30, 130, 60, 118, 170, 116, 182, 150, 205, 158, 214, 190, 268, 200, 268, 290); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 44 + i * 25, y = 150 + r * 48; if ((r === 0 && x > 160) || (r === 1 && x > 245)) continue; R('#6e3428', x, y, 14, 24); E('#6e3428', x + 7, y, 7); } for (const y of [178, 226]) R('#e6a56c', 30, y, y < 200 ? 175 : 238, 5);
      R('#587a4e', 0, 286, 300, 44); for (const [x, y] of [[20, 210], [282, 180]]) { R('#4a3527', x - 3, y, 6, 90); E('#345c44', x, y, 34, 15); E('#446f50', x - 4, y - 8, 24, 10); } },
    sydney() { bands(['#f7d08c', '#f0a56e', '#d9736a'], 0, 230); g.strokeStyle = '#2f4a5b'; g.lineWidth = 10; g.beginPath(); g.arc(80, 262, 128, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); L('#2f4a5b', 7, 0, 206, 230, 206); for (let x = -30; x < 200; x += 20) L('#2f4a5b', 3, x, 206, x, 262 - Math.sqrt(Math.max(0, 128 * 128 - (x - 80) ** 2))); bands(['#2b8791', '#22727d', '#1b5f6a'], 230, 330);
      const sh = (x, w, h) => { g.fillStyle = '#fdf3dc'; g.beginPath(); g.moveTo(x, 262); g.quadraticCurveTo(x + w * .2, 262 - h * .9, x + w, 262 - h); g.quadraticCurveTo(x + w * .75, 262 - h * .3, x + w * .8, 262); g.fill(); g.fillStyle = '#d9c39d'; g.beginPath(); g.moveTo(x + w, 262 - h); g.quadraticCurveTo(x + w * .75, 262 - h * .3, x + w * .8, 262); g.lineTo(x + w * 1.05, 262); g.fill(); }; sh(120, 50, 74); sh(150, 60, 104); sh(192, 50, 78); sh(228, 38, 50); P('#8a5b4a', 104, 262, 282, 262, 292, 280, 96, 280); },
    newyork() { bands(['#223f5c', '#4c6b80', '#c98d6d', '#f2b56b'], 0, 280); E('#ffe6ae', 235, 200, 34); const k = '#152a3b'; for (const [x, w, h] of [[0, 34, 120], [36, 28, 165], [68, 36, 110], [190, 30, 150], [224, 34, 105], [262, 40, 170]]) { R('#2c475c', x, 300 - h, w, h); for (let y = 310 - h; y < 292; y += 14) for (let i = 6; i < w - 6; i += 9) if ((x + y + i) % 3) R('#f8cf7e', x + i, y, 4, 6); }
      R(k, 112, 150, 76, 150); R(k, 122, 112, 56, 40); R(k, 132, 84, 36, 30); P(k, 138, 84, 150, 28, 162, 84); for (let y = 122; y < 292; y += 13) for (let x = 124; x < 178; x += 11) R('#ffd98a', x, y, 5, 7); R('#1c5560', 0, 298, 300, 32); P('#f2913d', 90, 306, 200, 306, 186, 322, 104, 322); },
    iceland() { bands(['#0e2440', '#143558', '#1c4b6a'], 0, 250); for (const [o, k] of [[0, 'rgba(110,235,170,.75)'], [34, 'rgba(90,200,205,.55)'], [64, 'rgba(180,120,220,.45)']]) { g.fillStyle = k; g.beginPath(); g.moveTo(0, 90 + o); g.bezierCurveTo(90, 20 + o, 160, 150 + o, 300, 40 + o); g.lineTo(300, 74 + o); g.bezierCurveTo(170, 190 + o, 90, 60 + o, 0, 124 + o); g.fill(); }
      P('#2c4257', -10, 300, 70, 170, 130, 260, 190, 150, 310, 300); P('#eaf4f4', 46, 210, 70, 170, 96, 208, 80, 202, 66, 216); P('#eaf4f4', 158, 200, 190, 150, 228, 204, 206, 194, 186, 212); P('#bfe3e6', 122, 330, 130, 252, 148, 252, 160, 330); R('#17303f', 0, 296, 118, 34); R('#17303f', 164, 296, 136, 34); P('#d8432f', 212, 296, 212, 276, 230, 262, 248, 276, 248, 296); R('#ffd98a', 226, 280, 9, 16); },
  };
  draw[id]();
  for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? 'rgba(255,240,200,.07)' : 'rgba(20,20,20,.06)'; g.fillRect((i * 97.31) % 300, (i * 53.77) % 330, 2, 2); }
  R(IVORY, 0, 330, 300, 90); R(ORANGE, 0, 330, 300, 6); g.fillStyle = INK; g.textAlign = 'center'; g.font = `800 42px ${UIFONT}`; g.fillText(DESTS[id].name, 150, 380); g.font = `700 17px ${UIFONT}`; g.fillText(DESTS[id].en, 150, 405);
  g.strokeStyle = IVORY; g.lineWidth = 14; g.strokeRect(7, 7, 286, 406);
  return posterCache[id] = c;
}

// ---- The wall map -------------------------------------------------------------------------
const MAPW = 2048, MAPH = 904;
const mapXY = ([lon, lat]) => [((((lon + 30) % 360) + 360) % 360) / 360 * MAPW, (80 - lat) / 130 * MAPH];
let mapBase;
function drawMap(canvas, open, selling) {
  const g = canvas.getContext('2d');
  if (!mapBase) {
    mapBase = document.createElement('canvas'); mapBase.width = MAPW; mapBase.height = MAPH; const b = mapBase.getContext('2d');
    b.fillStyle = '#1d6b6d'; b.fillRect(0, 0, MAPW, MAPH); b.strokeStyle = 'rgba(246,231,196,.13)'; b.lineWidth = 2;
    for (let i = 1; i < 12; i++) { b.beginPath(); b.moveTo(i * MAPW / 12, 0); b.lineTo(i * MAPW / 12, MAPH); b.stroke(); } for (let i = 1; i < 6; i++) { b.beginPath(); b.moveTo(0, i * MAPH / 6); b.lineTo(MAPW, i * MAPH / 6); b.stroke(); }
    for (const [dy, col] of [[7, '#134f52'], [0, '#ecd39b']]) for (const poly of LAND) for (const off of [-360, 0, 360]) {
      b.beginPath(); for (const [lon, lat] of poly) b.lineTo((lon + 30 + off) / 360 * MAPW, (80 - lat) / 130 * MAPH + dy); b.closePath(); b.fillStyle = col; b.fill(); if (!dy) { b.strokeStyle = '#b98f52'; b.lineWidth = 3; b.lineJoin = 'round'; b.stroke(); } }
  }
  g.drawImage(mapBase, 0, 0); const [sx, sy] = mapXY(SEOUL);
  const lab = { jeju: [-92, 62], osaka: [118, 56], sapporo: [142, -12], danang: [112, 2], bangkok: [-92, 4], sing: [-150, 30], paris: [0, -62], rome: [30, 66], cairo: [50, 68] };
  for (const id of open) {
    const [x, y] = mapXY(DESTS[id].ll), on = selling.includes(id);
    if (on) { g.strokeStyle = '#d8432f'; g.lineWidth = 9; g.setLineDash([22, 13]); g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + x) / 2, Math.min(sy, y) - Math.abs(x - sx) * .18 - 20, x, y); g.stroke(); g.setLineDash([]); }
    g.fillStyle = on ? '#d8432f' : '#7b6a4a'; const k = on ? 1.7 : 1; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x - 13 * k, y - 22 * k); g.lineTo(x, y - 34 * k); g.lineTo(x + 13 * k, y - 22 * k); g.fill(); if (!on) continue;
    const [dx, dy] = lab[id] || [0, 68]; g.font = `800 62px ${UIFONT}`; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = IVORY; g.strokeText(DESTS[id].name, x + dx, y + dy); g.fillStyle = on ? '#a92c1c' : '#4a4636'; g.fillText(DESTS[id].name, x + dx, y + dy);
  }
  g.fillStyle = INK; g.save(); g.translate(sx, sy); g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.restore();
}

// ---- 3D helpers -----------------------------------------------------------------------------
const matCache = {}, geoCache = {};
const mat = c => matCache[c] || (matCache[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
const geo = (k, ...a) => { const id = k + a.join(); return geoCache[id] || (geoCache[id] = new THREE[k + 'Geometry'](...a)); };
function put(parent, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new THREE.Mesh(g, typeof c === 'string' ? mat(c) : c); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
const box = (p, c, w, h, d, x, y, z, ...r) => put(p, geo('Box', w, h, d), c, x, y, z, ...r);
const cyl = (p, c, a, b, h, x, y, z, ...r) => put(p, geo('Cylinder', a, b, h, 9), c, x, y, z, ...r);
const ball = (p, c, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(p, geo('Sphere', r, 11, 8), c, x, y, z); o.scale.set(sx, sy, sz); return o; };

// ---- People ---------------------------------------------------------------------------------
const SKIN = ['#f0c39c', '#e2a97d', '#f5d0ae'], HAIR = ['#2b211d', '#4c3022', '#171b22', '#6d4128'];
function body(o) { // one figure; o: h (height scale), top, legs, hair, skin, skirt, wide
  const f = new THREE.Group(), sk = SKIN[o.v % 3], hair = o.hair || HAIR[o.v % 4], w = o.wide || 1;
  f.userData.legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .11 * w, .48, 0); cyl(l, o.legs, .075, .065, .44, 0, -.22, 0); box(l, '#26211f', .13, .09, .22, 0, -.44, .04); f.add(l); return l; });
  if (o.skirt) cyl(f, o.skirt, .19 * w, .34 * w, .42, 0, .56, 0);
  const t = new THREE.Group(); t.position.y = .5; f.add(t); f.userData.torso = t;
  cyl(t, o.top, .17 * w, .235 * w, .56, 0, .27, 0); cyl(t, sk, .06, .07, .1, 0, .57, 0);
  f.userData.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .22 * w, .5, 0); a.rotation.z = s * .14; cyl(a, o.top, .06, .055, .36, 0, -.17, 0); ball(a, sk, .062, 0, -.38, 0); t.add(a); return a; });
  const hd = new THREE.Group(); hd.position.y = .82; t.add(hd); f.userData.head = hd;
  ball(hd, sk, .235, 0, 0, 0, 1, 1.05, .95); for (const s of [-1, 1]) { box(hd, '#1d1a1a', .035, .06, .02, s * .085, .01, .222); ball(hd, '#e88f7a', .035, s * .14, -.07, .175, 1, .7, .5); } box(hd, sk, .04, .05, .05, 0, -.035, .235);
  ball(hd, hair, .25, 0, .05, -.035, 1.03, 1.02, .98); box(hd, hair, .4, .1, .08, 0, .16, .175);
  f.scale.setScalar(o.h || 1); return f;
}
function suitcase(p, c, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); box(g, c, .3, .44, .2, 0, .3, 0); box(g, IVORY, .31, .04, .21, 0, .38, 0); for (const k of [-.09, .09]) cyl(g, '#333', .012, .012, .3, k, .64, 0); box(g, '#333', .2, .03, .03, 0, .79, 0); p.add(g); }
function person(kind, v = 0) {
  const g = new THREE.Group(), all = []; const add = (f, x = 0, z = 0) => { f.position.set(x, 0, z); g.add(f); all.push(f); return f; };
  if (kind === 'sales') { const f = add(body({ v, top: '#1f7a78', legs: '#e8b98f', skirt: '#175a5b' })), h = f.userData.head; ball(h, HAIR[v % 4], .14, 0, .3, -.06); put(h, geo('Torus', .255, .022, 6, 14, Math.PI), '#f6e7c4', 0, .03, 0); cyl(h, '#f2913d', .06, .06, .06, .25, 0, 0, 0, 0, Math.PI / 2); box(h, '#f6e7c4', .02, .02, .2, .22, -.1, .12, 0, -.5); put(f.userData.torso, geo('Cone', .13, .16, 5), ORANGE, 0, .47, .12, Math.PI); }
  if (kind === 'plan') { const f = add(body({ v, h: 1.12, wide: .84, top: '#d9a032', legs: '#2c3b52' })), h = f.userData.head, t = f.userData.torso; const b = ball(h, '#a8323a', .3, .08, .2, -.02, 1.1, .38, 1.05); b.rotation.z = -.25; cyl(h, '#a8323a', .015, .015, .08, .1, .33, 0); for (const s of [-1, 1]) put(h, geo('Torus', .07, .014, 5, 10), '#1c1c1c', s * .09, .01, .235); cyl(t, IVORY, .075, .075, .95, .02, .42, -.26, 0, 0, .75); cyl(t, RED, .08, .08, .06, -.28, .72, -.26, 0, 0, .75); cyl(f.userData.arms[1], '#f2c14e', .025, .025, .42, 0, -.42, .1, 1.2); }
  if (kind === 'guide') { const f = add(body({ v, wide: 1.15, top: '#7f8f4a', legs: '#d8b98a' })), h = f.userData.head, t = f.userData.torso; cyl(h, '#c89b5a', .44, .46, .04, 0, .15, 0); cyl(h, '#c89b5a', .19, .25, .2, 0, .25, 0); cyl(h, RED, .255, .262, .05, 0, .19, 0); box(t, '#a85a2c', .46, .56, .28, 0, .32, -.32); cyl(t, '#e7d3a0', .1, .1, .5, 0, .67, -.32, 0, 0, Math.PI / 2); const a = f.userData.arms[1]; a.rotation.z = 2.5; f.userData.flagArm = a; cyl(a, '#5b3a22', .018, .018, 1, 0, -.75, 0); box(a, ORANGE, .44, .28, .02, -.23, -1.1, 0); }
  if (kind === 'youth') { const f = add(body({ v, top: ['#e2643f', '#5b6bb0', '#3f9b7c'][v % 3], legs: '#33435f' })), h = f.userData.head; ball(h, '#24384f', .27, 0, .13, -.03, 1, .74, 1); box(h, '#24384f', .3, .035, .2, 0, .17, .31, -.15); box(f.userData.torso, '#f2c14e', .36, .44, .2, 0, .32, -.27); }
  if (kind === 'couple') { const a = add(body({ v, h: 1.06, top: '#e9ddc4', legs: '#4a5a6d' }), -.27), b = add(body({ v: v + 1, h: .97, top: '#d6546a', legs: '#e8b98f', skirt: '#d6546a' }), .27); const h = b.userData.head; cyl(h, '#f1dca6', .4, .42, .035, 0, .16, 0); cyl(h, '#f1dca6', .2, .25, .16, 0, .24, 0); box(h, HAIR[(v + 1) % 4], .36, .42, .1, 0, -.12, -.2); suitcase(a, '#2f8a86', -.42, -.1, .85); }
  if (kind === 'family') { const a = add(body({ v, wide: 1.2, top: ['#4d7fae', '#8d6bb0'][v % 2], legs: '#5b4a3c' }), -.22), b = add(body({ v: v + 2, h: .62, top: '#f2c14e', legs: '#3f7a62' }), .38, .12); cyl(b, '#ddd', .008, .008, 1.5, .24, 1.6, 0); const bl = ball(b, RED, .3, .24, 2.6, 0, 1, 1.2, 1); put(bl, geo('Cone', .07, .1, 5), RED, 0, -.32, 0); suitcase(a, '#c4662e', -.5, 0, 1.15); }
  if (kind === 'senior') { const f = add(body({ v, h: .94, top: '#8a5a83', legs: '#6b6257', hair: '#e8e4da', skirt: '#77507a' })), h = f.userData.head; f.userData.torso.rotation.x = .32; f.userData.bent = true; cyl(h, '#4d6b5a', .24, .37, .16, 0, .18, 0); cyl(h, '#4d6b5a', .2, .23, .1, 0, .28, 0); cyl(f, '#5b3a22', .02, .02, .72, .36, .36, .34); put(f, geo('Torus', .07, .02, 5, 8, Math.PI), '#5b3a22', .29, .72, .34); }
  if (kind === 'ceo') { const f = add(body({ v: 0, h: 1.12, wide: 1.12, top: '#24384f', legs: '#1b2a3c', skirt: '#24384f' })), h = f.userData.head, t = f.userData.torso; box(t, IVORY, .16, .36, .05, 0, .36, .19); box(t, ORANGE, .06, .32, .05, 0, .33, .215); box(h, HAIR[0], .36, .13, .32, .05, .25, .05, -.3, 0, .15); }
  if (kind === 'cfo') { const f = add(body({ v: 1, wide: 1.32, h: .98, top: '#4b5a52', legs: '#33403a' })), h = f.userData.head; cyl(h, '#1f2a26', .34, .34, .035, 0, .16, 0); ball(h, '#1f2a26', .23, 0, .2, 0, 1, .85, 1); box(h, '#d8d2c4', .2, .05, .05, 0, -.09, .23); box(f.userData.arms[1], '#7a4621', .12, .3, .46, .04, -.58, 0); box(f.userData.arms[1], '#d9a032', .13, .05, .08, .04, -.5, .2); }
  if (kind === 'cho') { const f = add(body({ v: 2, top: '#c65f7a', legs: '#e8b98f', skirt: '#9c4560' })), h = f.userData.head; for (let i = 0; i < 9; i++) ball(h, '#6d3b22', .17, Math.cos(i * .7) * .27, .1 + (i % 3) * .1, Math.min(.02, Math.sin(i * .7) * .22 - .05)); cyl(f.userData.torso, '#f2c14e', .15, .36, .24, 0, .43, 0); box(f.userData.arms[0], IVORY, .3, .38, .03, .06, -.42, .1, -.4); }
  if (kind === 'cmo') { const f = add(body({ v: 0, top: '#f2913d', legs: '#5a3a68' })), h = f.userData.head, a = f.userData.arms[1]; for (let i = 0; i < 6; i++) put(h, geo('Cone', .09, .3, 5), '#1d1a1a', -.2 + i * .08, .3, -.02, 0, 0, .5 - i * .2); a.rotation.z = 2.2; f.userData.flagArm = a; put(a, geo('Cylinder', .22, .06, .5, 10), RED, 0, -.62, .02, 0, 0, Math.PI); cyl(a, IVORY, .23, .23, .05, 0, -.87, .02); }
  if (kind === 'cto') { const f = add(body({ v: 3, wide: 1.05, top: '#3d4f7c', legs: '#2a2f3d' })), h = f.userData.head; ball(h, '#3d4f7c', .32, 0, .03, -.08, 1, 1.08, .95); put(h, geo('Cone', .2, .26, 7), '#3d4f7c', 0, .33, -.2, -.6); box(h, SKIN[0], .34, .3, .06, 0, -.02, .2); for (const k of [-1, 1]) box(h, '#1d1a1a', .04, .06, .02, k * .085, .01, .235); for (const x of f.userData.arms) x.rotation.x = -1; box(f.userData.torso, '#c9d4d6', .5, .04, .34, 0, .18, .42); box(f.userData.torso, '#c9d4d6', .5, .34, .03, 0, .36, .58, .25); }
  if (kind === 'cio') { const f = add(body({ v: 4, h: 1.14, wide: .86, top: '#e8ecea', legs: '#2c3b42', skirt: '#e8ecea', hair: '#141a20' })), h = f.userData.head; box(h, '#141a20', .56, .46, .34, 0, -.04, -.1); box(h, '#141a20', .5, .1, .12, 0, .17, .17); for (const k of [-1, 1]) box(h, '#2a8a8c', .15, .11, .02, k * .1, .01, .24); box(f.userData.torso, '#24383c', .42, .56, .05, .26, .1, .27, 0, -.3); box(f.userData.torso, MINT, .34, .46, .02, .27, .1, .3, 0, -.3); }
  if (kind === 'coo') { const f = add(body({ v: 5, wide: 1.2, h: 1.05, top: '#f6f0e0', legs: '#1f3350' })), h = f.userData.head, t = f.userData.torso; cyl(h, '#1f3350', .36, .25, .15, 0, .24, 0); cyl(h, '#d9a032', .255, .255, .05, 0, .16, 0); box(h, '#141a20', .32, .03, .16, 0, .14, .28, .25); for (const k of [-1, 1]) box(t, '#d9a032', .16, .05, .16, k * .2, .55, 0); box(t, '#1f3350', .07, .34, .04, 0, .34, .21); suitcase(f, '#1f3350', .5, 0, 1); }
  g.userData.all = all; return g;
}
function animate(g, t, walking, busy) {
  for (const [i, f] of g.userData.all.entries()) { const u = f.userData, s = walking ? Math.sin(t * 13 + i * 1.7) : 0;
    u.legs[0].rotation.x = s * .7; u.legs[1].rotation.x = -s * .7; f.position.y = walking ? Math.abs(s) * .05 : 0;
    u.arms[0].rotation.x = walking ? -s * .6 : busy ? -1.1 + Math.sin(t * 9) * .2 : 0; if (!u.flagArm) u.arms[1].rotation.x = walking ? s * .6 : busy ? -1.1 + Math.cos(t * 8) * .2 : 0; else u.flagArm.rotation.x = busy ? Math.sin(t * 7) * .45 : 0;
    u.head.rotation.y = walking ? 0 : Math.sin(t * .9 + i * 2 + f.id) * .22; u.head.rotation.x = busy && !walking ? Math.sin(t * 5) * .06 : 0; }
}
function planeMesh() { const g = new THREE.Group(); cyl(g, '#fff7e2', .09, .12, .8, 0, 0, 0, 0, 0, -Math.PI / 2); put(g, geo('Cone', .09, .2, 9), ORANGE, .5, 0, 0, 0, 0, -Math.PI / 2); box(g, ORANGE, .24, .035, 1.05, 0, 0, 0); box(g, ORANGE, .14, .03, .42, -.34, .04, 0); box(g, RED, .18, .26, .035, -.36, .16, 0); g.rotation.order = 'ZYX'; return g; }

// ---- Where everyone stands; the simulation reads this too ------------------------------------
function layout(level, staff) {
  const { w, d } = OFFICES[level], out = {}, by = r => staff.filter(s => s.role === r);
  const S = by('sales'), P = by('plan'), G = by('guide');
  S.forEach((s, i) => { const gap = Math.min(2.2, (w - 4.4) / Math.max(1, S.length)); out[s.id] = { x: (i - (S.length - 1) / 2) * gap + .9, z: .2 }; });
  P.forEach((s, i) => { const gap = Math.min(2.3, (w - 4) / Math.max(1, P.length)); out[s.id] = { x: -w / 2 + 2.9 + i * gap, z: -d / 2 + 1 }; });
  G.forEach((s, i) => { out[s.id] = { x: -w / 2 + 1 + Math.floor(i / 5) * 1.3, z: -d / 2 + 3.4 + (i % 5) * 1.25 }; });
  return out;
}

const boardSpot = l => ({ x: OFFICES[l].w / 2 - 2.4, z: -OFFICES[l].d / 2 + 1.75 });
const SEATSPOT = { ceo: [-1.6, 0, Math.PI / 2], cfo: [-.8, -.8, 0], cmo: [0, -.8, 0], cto: [.8, -.8, 0], cho: [-.8, .85, Math.PI], cio: [0, .85, Math.PI], coo: [.8, .85, Math.PI] };

// ---- The view ---------------------------------------------------------------------------------
const View = {
  init(canvas, cheap) {
    this.cheap = cheap; this.r = new THREE.WebGLRenderer({ canvas, antialias: !cheap, preserveDrawingBuffer: cheap });
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#0f3f45'); this.scene.fog = new THREE.Fog('#0f3f45', 60, 110);
    this.cam = new THREE.PerspectiveCamera(24, 1, 1, 400); this.pan = { x: 0, z: 0, zoom: 1 };
    this.scene.add(this.hemi = new THREE.HemisphereLight('#fff1d6', '#4d7a78', 1.7)); this.sun = new THREE.DirectionalLight('#ffd9a0', 2.6); this.scene.add(this.sun, this.sun.target);
    this.r.shadowMap.enabled = !cheap; this.r.shadowMap.type = THREE.PCFShadowMap; this.sun.castShadow = !cheap; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03;
    const sc = this.sun.shadow.camera; sc.left = sc.bottom = -17; sc.right = sc.top = 17; sc.far = 70;
    this.root = new THREE.Group(); this.people = new THREE.Group(); this.fx = new THREE.Group(); this.scene.add(this.root, this.people, this.fx);
    this.figs = new Map(); this.planes = []; this.floats = []; this.texts = new Map(); this.key = '';
    this.mapCanvas = document.createElement('canvas'); this.mapCanvas.width = MAPW; this.mapCanvas.height = MAPH; this.mapTex = new THREE.CanvasTexture(this.mapCanvas); this.mapTex.colorSpace = THREE.SRGBColorSpace; this.mapTex.anisotropy = 8;
    this.posterMat = {}; this.leftPx = this.rightPx = this.topPx = this.botPx = 0; this.resize();
  },
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.cheap ? .5 : Math.min(2, devicePixelRatio || 1)); this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); },
  posterMaterial(id) { if (!this.posterMat[id]) { const t = new THREE.CanvasTexture(poster(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.posterMat[id] = new THREE.MeshLambertMaterial({ map: t }); } return this.posterMat[id]; },
  textMat(s, col) { const k = col + s; let m = this.texts.get(k); if (m) return m; const c = document.createElement('canvas'), g = c.getContext('2d'), f = `800 44px ${UIFONT}`; g.font = f; c.width = Math.ceil(g.measureText(s).width) + 44; c.height = 72; g.font = f; g.fillStyle = col; g.beginPath(); g.roundRect(2, 2, c.width - 4, 66, 16); g.fill(); g.fillStyle = col === INK ? IVORY : INK; if (col === RED) g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(s, c.width / 2, 37);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }); m.userData.a = c.width / c.height; this.texts.set(k, m); if (this.texts.size > 200) { const [o, v] = this.texts.entries().next().value; v.map.dispose(); v.dispose(); this.texts.delete(o); } return m; },
  label(s, col, x, y, z, size = .42, parent = this.fx) { const m = this.textMat(s, col), o = new THREE.Sprite(m); o.scale.set(size * m.userData.a, size, 1); o.position.set(x, y, z); o.renderOrder = 9; parent.add(o); return o; },
  float(s, col, x, y, z) { const o = this.label(s, col, x, y, z); this.floats.push({ o, t: 0 }); },
  build(s) { // the office shell, rebuilt when size, season, staff, packages or map change
    const key = JSON.stringify([s.level, s.q % 4, s.staff.map(x => x.id + x.role), s.pkgs.map(p => p.id + p.dest), s.open.length, s.stage, Object.keys(s.execs || {}), Tech.total(s)]); if (key === this.key) return; this.key = key;
    const R = this.root; R.clear(); const { w, d } = OFFICES[s.level], q = s.q % 4, H = 5.6; this.w = w; this.d = d;
    const grass = ['#6fa873', '#4f9660', '#b98742', '#dfe9e8'][q], leaf = ['#f3a9b8', '#3f9159', '#e07b34', '#eef5f4'][q];
    box(R, '#0b3035', w + 6.4, .5, d + 5.4, .8, -.75, .8); box(R, grass, w + 6, .5, d + 5, .8, -.5, .8); box(R, '#c9b48c', w + 6, .06, 1.9, .8, -.23, d / 2 + 1.9); box(R, '#c9b48c', 1.9, .06, d + 5, w / 2 + 2.1, -.22, .8);
    box(R, '#8a552c', w + .3, .28, d + .3, 0, -.14, 0); for (let i = 0; i < d; i++) box(R, i % 2 ? '#c98d52' : '#bf8147', w, .02, .97, 0, .005, -d / 2 + .5 + i);
    box(R, '#e9cf9b', w + .3, H, .22, 0, H / 2, -d / 2 - .11); box(R, '#e3c48c', .22, H, d + .2, -w / 2 - .11, H / 2, 0); box(R, '#1b5a5c', w, 1.05, .05, 0, .53, -d / 2 + .03); box(R, '#1b5a5c', .05, 1.05, d, -w / 2 + .03, .53, 0); box(R, ORANGE, w, .07, .08, 0, 1.08, -d / 2 + .04); box(R, ORANGE, .08, .07, d, -w / 2 + .04, 1.08, 0); box(R, '#8a552c', w + .5, .16, .4, 0, H + .08, -d / 2 - .11); box(R, '#8a552c', .4, .16, d + .3, -w / 2 - .11, H + .08, 0);
    // the map
    const mw = Math.min(w - 2, 13.5), mh = mw * .36; this.map = { w: mw, h: mh, y: 1.45 + (H - 1.45) / 2, z: -d / 2 + .13 }; const mhh = Math.min(mh, 3.9); this.map.h = mhh;
    box(R, '#7a4621', mw + .3, mhh + .3, .1, 0, this.map.y, this.map.z - .06); const mm = put(R, geo('Plane', mw, mhh), new THREE.MeshLambertMaterial({ map: this.mapTex }), 0, this.map.y, this.map.z); mm.castShadow = false; drawMap(this.mapCanvas, s.open, s.pkgs.map(p => p.dest)); this.mapTex.needsUpdate = true;
    // the sign on the roof edge
    const sg = this.label(STAGES[s.stage || 0].sign, ORANGE, 0, 0, 0, .1, R); R.remove(sg); const sm = new THREE.Mesh(geo('Plane', .95 * sg.material.userData.a, .95), new THREE.MeshBasicMaterial({ map: sg.material.map, transparent: true })); sm.position.set(-w / 2 + 3, H + .75, -d / 2 + .02); R.add(sm); for (const x of [-1.2, 1.2]) box(R, '#5b3a22', .1, .5, .1, -w / 2 + 3 + x, H + .3, -d / 2 - .1);
    // posters
    s.pkgs.forEach((p, i) => { const z = d / 2 - 1.1 - i * Math.min(1.5, (d - 1.6) / 6), sc = d < 10 ? .82 : .95; box(R, '#6b3d1d', .08, 1.85 * sc, 1.35 * sc, -w / 2 + .05, 3.1, z); const m = put(R, geo('Plane', 1.22 * sc, 1.71 * sc), this.posterMaterial(p.dest), -w / 2 + .11, 3.1, z, 0, Math.PI / 2); m.castShadow = false; });
    // desks
    const L = layout(s.level, s.staff);
    for (const st of s.staff) { const { x, z } = L[st.id];
      if (st.role === 'sales') { box(R, '#8f5429', 1.55, .85, .5, x, .43, z + .75); box(R, '#e8c78d', 1.7, .08, .66, x, .89, z + .75); box(R, ORANGE, 1.55, .1, .02, x, .62, z + 1.01); box(R, '#24383c', .42, .3, .04, x - .4, 1.13, z + .7, -.2); box(R, '#24383c', .08, .1, .1, x - .4, .96, z + .7); box(R, IVORY, .3, .03, .22, x + .3, .95, z + .8, 0, .3); }
      if (st.role === 'plan') { for (const k of [-.6, .6]) box(R, '#6b3d1d', .08, .8, .5, x + k, .4, z + .75); box(R, '#d7a565', 1.5, .07, .8, x, .88, z + .75, .22); box(R, '#eef3e6', .8, .02, .5, x - .1, .93, z + .76, .22); box(R, RED, .3, .025, .04, x - .1, .945, z + .74, .22, .5); cyl(R, '#24383c', .02, .02, .5, x + .6, 1.15, z + .55); put(R, geo('Cone', .16, .2, 8), ORANGE, x + .5, 1.42, z + .6); }
      if (st.role === 'guide') { cyl(R, '#d9b56d', .42, .42, .03, x, .03, z); } }
    // room dressing
    box(R, '#a8323a', w * .34, .025, 1.5, .9, .02, 2.6); box(R, '#e9b45a', w * .34 - .3, .03, 1.2, .9, .022, 2.6);
    const plant = (x, z, k = 1) => { cyl(R, '#c4622f', .24 * k, .17 * k, .4 * k, x, .2 * k, z); for (let i = 0; i < 6; i++) put(R, geo('Cone', .12, .95, 4), i % 2 ? '#2f7d55' : '#3f9364', x + Math.cos(i * 1.05) * .17 * k, .75 * k, z + Math.sin(i * 1.05) * .17 * k, Math.sin(i * 1.05) * .5, 0, -Math.cos(i * 1.05) * .5); };
    plant(w / 2 - .5, d / 2 - 3.2, 1); plant(-w / 2 + .6, d / 2 - .5); const gx = w / 2 - .7, gz = -d / 2 + .8; cyl(R, '#6b3d1d', .22, .32, .7, gx, .35, gz); ball(R, '#2a8a8c', .36, gx, 1.1, gz); ball(R, '#ecd39b', .3, gx + .1, 1.16, gz + .08, .9, .8, .95); put(R, geo('Torus', .43, .025, 5, 18), '#d9a032', gx, 1.1, gz, 0, .4, .3);
    for (let n = Tech.total(s), i = 0; n > 0; n -= 5, i++) { const x = -w / 2 + .5, z = -d / 2 + .62 + i * .74; box(R, '#1b2c33', .66, 1.95, .66, x, .98, z); for (let k = 0; k < 5; k++) { const on = k < n; box(R, on ? '#35535c' : '#22373f', .03, .27, .54, x + .335, .32 + k * .35, z); if (on) { box(R, MINT, .03, .07, .2, x + .355, .32 + k * .35, z - .13); box(R, ORANGE, .03, .07, .07, x + .355, .32 + k * .35, z + .18); } } } // server racks: one lit unit per technology level
    const bt = boardSpot(s.level); box(R, '#1b5a5c', 3.9, .02, 2.7, bt.x, .02, bt.z); box(R, '#5b2f17', 2.5, .1, .95, bt.x, .82, bt.z); box(R, '#7a4621', 1.7, .74, .4, bt.x, .4, bt.z); for (const k of [-.75, 0, .75]) box(R, IVORY, .3, .02, .4, bt.x + k, .885, bt.z, 0, k * .3);
    // the door mat, street trees and lamps
    box(R, '#24595a', 1.1, .03, 1.5, w / 2 - .4, .02, d / 2 - 1.4); for (const z of [d / 2 - 2.35, d / 2 - .45]) { box(R, '#8a552c', .16, 2.7, .16, w / 2, 1.35, z); } box(R, ORANGE, .5, .16, 2.3, w / 2 + .1, 2.75, d / 2 - 1.4); for (let i = 0; i < 6; i++) box(R, i % 2 ? IVORY : RED, .85, .05, .38, w / 2 + .55, 2.62, d / 2 - 2.35 + i * .38, 0, 0, -.35);
    const tree = (x, z, k) => { cyl(R, '#6b4a30', .09 * k, .15 * k, 1.5 * k, x, .5 * k, z); if (q === 3) { for (const [a, b, c] of [[.3, 1.4, .5], [-.35, 1.5, -.5], [.1, 1.8, .1]]) cyl(R, '#6b4a30', .03, .06, .9 * k, x + a * .6, b * k, z, 0, 0, -c * 1.4); ball(R, leaf, .32 * k, x + .35 * k, 1.95 * k, z, 1.4, .5, 1); ball(R, leaf, .3 * k, x - .35 * k, 1.9 * k, z, 1.4, .5, 1); } else for (const [a, b, c, e] of [[0, 1.9, 0, .72], [.5, 1.6, .2, .5], [-.48, 1.65, -.1, .52], [.1, 1.6, .5, .48]]) put(R, geo('Icosahedron', e, 0), leaf, x + a * k, b * k, z + c * k, a, b).scale.setScalar(k); };
    tree(w / 2 + 2.9, -d / 2 + .8, 1.25); tree(w / 2 + 2.9, d / 2 - 3.4, 1); tree(-w / 2 + 1.2, d / 2 + 2.6, .95); tree(1.4, d / 2 + 2.7, .8);
    cyl(R, '#24383c', .05, .08, 2.6, w / 2 + 1.2, 1.05, d / 2 + 1.3); ball(R, '#ffe2a0', .2, w / 2 + 1.2, 2.45, d / 2 + 1.3);
    // falling petals, leaves or snow outside
    if (this.dust) { this.scene.remove(this.dust); this.dust.geometry.dispose(); } const n = q === 1 ? 0 : q === 3 ? 170 : 60, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (i * 7.13) % (w + 6) - w / 2 - 2; pos[i * 3 + 1] = (i * 3.37) % 7; pos[i * 3 + 2] = (i % 3 ? d / 2 + .3 + (i * 1.9) % 2.8 : -d / 2 + (i * 5.3) % (d + 4)); if (i % 3 === 0) pos[i * 3] = w / 2 + .4 + (i * 2.1) % 3; }
    this.dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: leaf, size: .14 })); this.scene.add(this.dust);
    this.sun.color.set(['#ffe0b0', '#fff0c8', '#ffc98a', '#dfe8f2'][q]);
  },
  fig(id, kind, v) { let f = this.figs.get(id); if (f && f.userData.kind !== kind) { this.people.remove(f); f = null; } if (!f) { f = person(kind, v); f.userData.kind = kind; this.people.add(f); this.figs.set(id, f); } f.userData.seen = this.tickId; return f; },
  mapPos(ll) { const [x, y] = mapXY(ll), m = this.map; return new THREE.Vector3((x / MAPW - .5) * m.w, m.y + (.5 - y / MAPH) * m.h, m.z + .2); },
  fly(dest) { if (!this.map) return; const o = planeMesh(); o.scale.setScalar(.62); this.fx.add(o); this.planes.push({ o, a: this.mapPos(SEOUL), b: this.mapPos(DESTS[dest].ll), t: 0 }); if (this.planes.length > 24) this.fx.remove(this.planes.shift().o); },
  advance(dt) { // visual motion, on the game's own step
    this.planes = this.planes.filter(p => { p.t += dt / 2.4; if (p.t >= 1) { this.fx.remove(p.o); return false; } const f = u => new THREE.Vector3().lerpVectors(p.a, p.b, u).add(new THREE.Vector3(0, Math.sin(u * Math.PI) * (.25 + p.a.distanceTo(p.b) * .16), Math.sin(u * Math.PI) * .55)); const a = f(p.t), b = f(Math.min(1, p.t + .02)); p.o.position.copy(a); p.o.rotation.set(.9, 0, Math.atan2(b.y - a.y, b.x - a.x)); return true; });
    this.floats = this.floats.filter(f => { f.t += dt; f.o.position.y += dt * .75 * (1 - f.t / 2.2); if (f.t > 1.7) { this.fx.remove(f.o); return false; } return true; });
  },
  clearFx() { this.fx.clear(); this.planes = []; this.floats = []; },
  sync(s, run, vt) {
    this.build(s); this.tickId = (this.tickId || 0) + 1; const L = layout(s.level, s.staff);
    for (const st of s.staff) { const f = this.fig('s' + st.id, st.role, st.id), p = L[st.id]; f.position.set(p.x, 0, p.z); f.rotation.y = st.role === 'guide' ? Math.PI / 2.6 : 0; const busy = run && (st.role === 'sales' ? run.visitors.some(v => v.staff === st.id && v.st === 'talk') : st.role === 'guide' ? (run.tours[st.id] || 0) > run.t : true); animate(f, vt + st.id, false, busy); }
    if (s.execs) { const b = boardSpot(s.level); for (const k of ['ceo', ...Object.keys(s.execs)]) { const f = this.fig('x' + k, k, 0), p = SEATSPOT[k]; f.position.set(b.x + p[0], 0, b.z + p[1]); f.rotation.y = p[2]; animate(f, vt + k.charCodeAt(1), false, false); } }
    if (run) for (const v of run.visitors) { const f = this.fig('v' + v.id, v.seg, v.id); f.position.set(v.x, v.x > OFFICES[s.level].w / 2 + .2 ? -.2 : 0, v.z); let a = v.face, c = f.rotation.y; a = c + Math.atan2(Math.sin(a - c), Math.cos(a - c)); f.rotation.y += (a - c) * .25; animate(f, vt + v.id, v.moving, v.st === 'talk'); }
    for (const [id, f] of this.figs) if (f.userData.seen !== this.tickId) { this.people.remove(f); this.figs.delete(id); }
    if (this.dust) { const p = this.dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 6.5 - ((vt * .55 + i * .37) % 6.6)); p.needsUpdate = true; }
    const day = run ? Math.min(1, run.t / run.T) : .35; this.sun.position.set(9 - day * 13, 17, 13); this.camera(OFFICES[s.level]);
  },
  camera({ w, d }) {
    const W = innerWidth, H = innerHeight, free = Math.max(300, W - this.leftPx - this.rightPx), band = Math.max(120, H - this.topPx - this.botPx), k = Math.max((w + d * .62 + (H > W ? 1.5 : 3.5)) / (free / H), (w * .55 + d * .5 + 6) / (band / H)) / this.pan.zoom, dist = k / (2 * Math.tan(this.cam.fov * Math.PI / 360));
    const t = new THREE.Vector3(1 + this.pan.x, 1.7, .4 + this.pan.z); this.cam.position.copy(t).add(new THREE.Vector3(.52, .6, 1).normalize().multiplyScalar(dist)); this.cam.lookAt(t); this.scene.fog.near = dist + 20; this.scene.fog.far = dist + 70;
    this.cam.setViewOffset(W, H, (this.rightPx - this.leftPx) / 2, (this.botPx - this.topPx) / 2, W, H); this.perPx = k / H;
  },
  figures(vt) { // every unit side by side
    if (!this.lineup) { this.scene.remove(this.root, this.people); this.lineup = [...Object.entries(ROLES), ...Object.entries(SEGS), ['ceo', { name: 'CEO' }], ...Object.entries(EXECS).map(([k, e]) => [k, { name: e.en }])].map(([k, r], i) => { const f = person(k, i), x = (i % 7 - 3) * 2, y = i > 6 ? 3.4 : 0; f.position.set(x, y, 0); f.rotation.y = .3; f.scale.setScalar(1.25); this.scene.add(f); this.label(r.name, IVORY, x, y - .5, .6, .45); return f; }); box(this.scene, TEAL, 16, .2, 2, 0, -.12, 0); box(this.scene, TEAL, 16, .2, 2, 0, 3.28, 0); this.sun.position.set(6, 12, 10); }
    this.lineup.forEach((f, i) => animate(f, vt + i, false, i < 3)); this.cam.clearViewOffset(); this.cam.position.set(0, 4.5, 20 * Math.max(1, 1.78 / this.cam.aspect)); this.cam.lookAt(0, 2.5, 0);
  },
  portrait(kind) { // one figure's head and shoulders as a picture, drawn once
    this.faces ||= {}; if (this.faces[kind]) return this.faces[kind]; const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), f = person(kind, 0), k = new THREE.PerspectiveCamera(20, 1, .1, 20), l = new THREE.DirectionalLight('#ffe2b5', 2.6);
    r.setSize(176, 176, false); sc.background = new THREE.Color('#2a6b6e'); l.position.set(2, 3, 4); f.rotation.y = -.3; sc.add(f, l, new THREE.HemisphereLight('#fff1d6', '#4d7a78', 1.7)); k.position.set(0, 1.5, 3.5); k.lookAt(0, 1.32, 0); r.render(sc, k); this.faces[kind] = c.toDataURL(); r.dispose(); r.forceContextLoss(); return this.faces[kind];
  },
  draw() { this.r.render(this.scene, this.cam); },
};
