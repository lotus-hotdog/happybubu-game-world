// PROTOTYPE - NOT FOR PRODUCTION
// Question: 어떤 업종이든 회사 하나를 진짜처럼 굴리는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// The 3D building blocks and the people (three.js). The city they live in is city.js.
'use strict';
const INK = '#0d2b30', TEAL = '#12474c', IVORY = '#f6e7c4', ORANGE = '#f2913d', RED = '#d8432f', WOOD = '#b9793f', MINT = '#8fd0b0';
const UIFONT = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';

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

function worker(v, top) { const g = new THREE.Group(), f = body({ v, top, legs: ['#33435f', '#4a3a30', '#2c3b42'][v % 3], h: .96 + (v % 3) * .05 }); if (v % 2) { ball(f.userData.head, '#f2c14e', .27, 0, .1, -.01, 1.02, .8, 1.04); cyl(f.userData.head, '#f2c14e', .33, .33, .03, 0, .1, .04); } g.add(f); g.userData.all = [f]; return g; }
