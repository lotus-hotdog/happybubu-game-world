// PROTOTYPE - NOT FOR PRODUCTION
// Draws the state: the land, the crowds (one instanced mesh per moving part), fire, smoke and marks.
'use strict';
const View = (() => {
  const { W, H } = Sim, TILT = .9, FOV = 34, canvas = document.getElementById('game');
  const three = new THREE.WebGLRenderer({ canvas, antialias: !CHEAP, alpha: true, powerPreference: 'high-performance' }), scene3 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 1, 160);
  const coarse = matchMedia('(pointer: coarse)').matches; let ratio = CHEAP ? .5 : Math.min(devicePixelRatio || 1, coarse ? 1.75 : 2);
  scene3.background = new THREE.Color('#7d6a93'); scene3.fog = new THREE.Fog('#7d6a93', 48, 105);
  const sun = new THREE.DirectionalLight('#ffcf9a', 3.5), sky = new THREE.HemisphereLight('#b9b4ff', '#5a7a74', 2.05); scene3.add(sun, sun.target, sky);
  if (!CHEAP) { three.shadowMap.enabled = true; three.shadowMap.type = THREE.PCFShadowMap; sun.castShadow = true; sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; }
  const look = { x: 14, z: 36, d: 27, tx: 14, tz: 36, td: 27, shake: 0, lift: 1.5 };
  // The unseen lies in the dark: one small picture of what is seen, read by every material of the land and its people.
  const veil = new Uint8Array(W * H * 4).fill(255), veilNow = new Float32Array(W * H).fill(1), veilT = new THREE.DataTexture(veil, W, H); veilT.magFilter = veilT.minFilter = THREE.LinearFilter; veilT.needsUpdate = true;
  const veiled = m => { m.onBeforeCompile = s => { s.uniforms.veil = { value: veilT }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wAt = vec4(transformed, 1.); \n#ifdef USE_INSTANCING\n wAt = instanceMatrix * wAt;\n#endif\n vAt = (modelMatrix * wAt).xz / vec2(' + W + '., ' + H + '.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D veil; varying vec2 vAt;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(vec3(.016, .02, .055), gl_FragColor.rgb, texture2D(veil, vAt).r);'); }; return m; };
  let veilAt = -1; function dim(S, open, dt) { // seen: bright; known: dusk; never seen: near dark
    veilAt -= dt; if (veilAt > 0) return; veilAt = .05; let any = false; for (let i = 0; i < W * H; i++) { const to = open || Sim.see[i] ? 1 : Sim.known[i] ? .42 : .13, v = veilNow[i]; if (v === to) continue; any = true; veilNow[i] = Math.abs(to - v) < .02 ? to : v + (to - v) * .3; veil[i * 4] = veilNow[i] * 255; } if (any) veilT.needsUpdate = true;
  }
  const mat = veiled(new THREE.MeshLambertMaterial({ vertexColors: true })), m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(0, 0, 0, 'YXZ'), s3 = new THREE.Vector3(), col = new THREE.Color();
  const set = (mesh, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => mesh.setMatrixAt(i, m4.compose(v3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz)), s3.set(sx, sy, sz)));
  function crowd(geo, material, n, shadow = true) { const m = new THREE.InstancedMesh(geo, material, n); m.count = 0; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow; scene3.add(m); return m; }
  const flush = (m, n) => { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };

  // ---- Land ----------------------------------------------------------------------------------
  const n2 = (x, z) => { const a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b, s = t => t * t * (3 - 2 * t), l = (p, q, t) => p + (q - p) * t; return l(l(Sim.noise(a, b), Sim.noise(a + 1, b), s(u)), l(Sim.noise(a, b + 1), Sim.noise(a + 1, b + 1), s(u)), s(v)); };
  function height(x, z) {
    let h = 0; const d = Sim.riverD(x, z); if (d < 2.3) h = -1.1 * Math.min(1, (2.3 - d) / 1.1);
    for (const [a, b, r] of Sim.ROCKS) { const q = r - Math.hypot(x - a, z - b) + .2; if (q > 0) h = Math.max(h, q * (.75 + n2(x * .9, z * .9) * .9)); }
    const out = Math.max(-x, x - W, -z, z - H, 0); if (out > .5 && d > 2.3) h += Math.min(5, (out - .5) * .42) * (.35 + n2(x * .16, z * .16)) * Math.min(1, (d - 2.3) / 4); return h;
  }
  const segD = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); };
  function groundColor(x, z, h, out) {
    const n = n2(x * .35, z * .35), f = Sim.noise(Math.round(x * 3), Math.round(z * 3)); out.set('#4f9080').lerp(col.set('#86ab6a'), n * .85).lerp(col.set('#3c7a76'), f * .22);
    let road = 9; for (const b of Sim.BRIDGES) road = Math.min(road, segD(x, z, Sim.HOME, b), segD(x, z, b, Sim.DEN)); for (const i of [0, 1]) for (const p of Sim.SPOTS[i]) road = Math.min(road, segD(x, z, i ? Sim.DEN : Sim.HOME, p), Math.max(.2, Math.hypot(x - p.x, z - p.z) - 1.6)); road += (n2(x * 1.3, z * 1.3) - .5) * .9; if (road < 1.25) out.lerp(col.set('#c49a6c'), Math.min(1, (1.25 - road) * 1.5) * .7);
    const den = Math.hypot(x - Sim.DEN.x, z - Sim.DEN.z); if (den < 13) out.lerp(col.set('#5b4468'), Math.min(1, (13 - den) / 6) * .85); if (h > .25) out.lerp(col.set(h > 1.7 ? '#b9a7b4' : '#7c7890'), Math.min(1, h * .9)); if (h < -.15) out.lerp(col.set('#b99a72'), .8); return out;
  }
  {
    const x0 = -34, x1 = W + 34, z0 = -34, z1 = H + 16, st = .8, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), pos = new Float32Array(nx * nz * 18), cl = new Float32Array(nx * nz * 18), hs = new Float32Array((nx + 1) * (nz + 1)), k = new THREE.Color();
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) hs[j * (nx + 1) + i] = height(x0 + i * st, z0 + j * st); let o = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (const tri of (i + j) % 2 ? [[0, 0, 0, 1, 1, 0], [1, 0, 0, 1, 1, 1]] : [[0, 0, 0, 1, 1, 1], [0, 0, 1, 1, 1, 0]]) {
      let cx = 0, cz = 0, ch = 0; const at = o; for (let t = 0; t < 6; t += 2) { const a = i + tri[t], b = j + tri[t + 1], x = x0 + a * st, z = z0 + b * st, h = hs[b * (nx + 1) + a]; pos[o] = x; pos[o + 1] = h; pos[o + 2] = z; o += 3; cx += x / 3; cz += z / 3; ch += h / 3; }
      groundColor(cx, cz, ch, k); for (let t = 0; t < 3; t++) { cl[at + t * 3] = k.r; cl[at + t * 3 + 1] = k.g; cl[at + t * 3 + 2] = k.b; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals(); const land = new THREE.Mesh(g, mat); land.receiveShadow = true; scene3.add(land);
  }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 110, 1, 1).rotateX(-Math.PI / 2).translate(32, -.42, 24), veiled(new THREE.MeshLambertMaterial({ color: '#4f86b8', emissive: '#6a4a6a', emissiveIntensity: .35 }))); water.receiveShadow = true; scene3.add(water);
  const glints = crowd(new THREE.PlaneGeometry(.9, .07).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd9b0', transparent: true, opacity: .55 }), 90, false), glint = [...Array(90)].map((_, i) => { const x = -10 + i * .95; return { x, z: Sim.riverZ(x) + (Sim.noise(i, 3) - .5) * 2.4, p: i * 1.7 }; });
  for (const b of Sim.BRIDGES) { const { box, C, join } = Art, l = []; for (let i = -6; i <= 6; i++) l.push(box(2.9, .14, .44, i % 2 ? '#a8713f' : '#96622f', 0, .1 + .28 * (1 - (i / 6.5) ** 2), i * .46)); for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) l.push(box(.14, .7, .14, C.red, s * 1.42, .42 + .28 * (1 - (i / 3.3) ** 2), i * .92), box(.08, .08, .95, C.red, s * 1.42, .74 + .28 * (1 - (i / 3.3) ** 2), i * .92)); const m = new THREE.Mesh(join(l), mat); m.position.set(b.x, 0, b.z); m.castShadow = m.receiveShadow = true; scene3.add(m); }
  const PLOT = []; for (const [x, z] of Sim.PADDIES) { const { box, join } = Art, l = [box(4, .1, 3, '#7a6a52', 0, .02, 0), box(3.7, .04, 2.7, '#5d8fa0', 0, .07, 0)], m = new THREE.Mesh(join(l), mat); m.position.set(x, 0, z); m.receiveShadow = true; scene3.add(m); PLOT.count = 54; for (let a = 0; a < 9; a++) for (let b = 0; b < 6; b++) PLOT.push([x - 1.6 + a * .4, z - 1.1 + b * .44]); }
  const riceM = crowd(Art.rice(), mat, PLOT.length, false); PLOT.forEach(([x, z], i) => set(riceM, i, x, .06, z, 0, i, 0, .9 + Sim.noise(i, 1) * .4)); flush(riceM, PLOT.length);
  let cropN = -1; const crops = S => { let q = 0; for (const p of S.paddies) q = q * 28 + Math.ceil(27 * p.left / tune.paddy_rice); if (q === cropN) return; cropN = q; PLOT.forEach(([x, z], i) => { const p = S.paddies[(i / 54) | 0], on = ((i % 54) * 31) % 54 < 54 * p.left / tune.paddy_rice; set(riceM, i, x, .06, z, 0, i, 0, on ? .9 + Sim.noise(i, 1) * .4 : .001); }); flush(riceM, PLOT.length); }; // a field thins out as it is cut
  const treesM = crowd(Art.pine(), mat, 260), decorM = crowd(Art.pine(), mat, 420), rocksM = crowd(Art.rock(), mat, 130), tufts = crowd(Art.tuft(), mat, 700, false); let treeN = -1, treeLit = []; for (let i = 0; i < 260; i++) treesM.setColorAt(i, new THREE.Color(1, 1, 1));
  { let n = 0, r = 0, t = 0; for (let i = 0; i < 4200; i++) { const x = -26 + Sim.noise(i, 7) * (W + 52), z = -28 + Sim.noise(i, 11) * (H + 38), h = height(x, z), inMap = x > 0 && z > 0 && x < W && z < H, d = Sim.riverD(x, z), s = .8 + Sim.noise(i, 5) * .7; if (d < 2.6) continue; if (!inMap && n < 420 && Sim.noise(i, 2) < .55 && Math.max(-x, x - W, -z, z - H) > .8) set(decorM, n++, x, h - .1, z, 0, i, 0, s * 1.15); else if (h > .7 && r < 130) set(rocksM, r++, x, h - .1, z, i, i, 0, s * 1.2); else if (inMap && h < .1 && t < 700 && Sim.at(x, z) === 0) set(tufts, t++, x, h, z, 0, i, 0, s * .9); } flush(decorM, n); flush(rocksM, r); flush(tufts, t); }

  // ---- Crowds ------------------------------------------------------------------------------------
  const MAX = 100, SWING = { spear: .1, horse: .1, club: 1.5, giant: -1.4, king: 1.5, sling: 2.2, worker: 1.2, imp: 1.2, archer: 0, fox: 0, cart: 0 };
  const kinds = {}; for (const k in Art.UNITS) kinds[k] = Art.UNITS[k]().map(p => ({ ...p, mesh: crowd(p.geo, mat, MAX) }));
  const white = new THREE.Color(1, 1, 1), hot = new THREE.Color(2.6, 1.5, 1.3);
  const partM = new THREE.Matrix4(), bodyM = new THREE.Matrix4(), a4 = new THREE.Matrix4();
  function poseUnit(k, i, u, x, z, t, scale = 1) {
    const mv = u.moving > 0, w = u.walk * (k === 'giant' || k === 'king' ? 2.6 : k === 'horse' || k === 'fox' ? 3.4 : 5.2), sw = Math.sin(u.swing * Math.PI), y = Math.max(0, height(x, z) > -.2 ? 0 : .3), hop = mv ? Math.abs(Math.sin(w)) * (k === 'cart' ? .02 : .07) : 0;
    const lunge = (k === 'spear' || k === 'horse' || k === 'fox') ? sw * .4 : 0, s = scale;
    bodyM.compose(v3.set(x + Math.sin(u.face) * lunge, y + hop, z + Math.cos(u.face) * lunge), q4.setFromEuler(e3.set(0, u.face, 0)), s3.set(s, s, s));
    for (const p of kinds[k]) {
      let rx = 0, rz = 0, sc = 1;
      if (p.anim === 'legA') rx = mv ? Math.sin(w) * .75 : 0; else if (p.anim === 'legB') rx = mv ? -Math.sin(w) * .75 : 0; else if (p.anim === 'body') { rx = (mv ? .08 : Math.sin(t * 2 + u.id) * .02) + (k === 'fox' ? sw * -.3 : 0) + (k === 'cart' ? -sw * .12 : 0); rz = mv && k !== 'cart' && k !== 'horse' ? Math.sin(w) * .06 : 0; }
      else if (p.anim === 'arm') rx = u.work ? Math.sin(t * 9 + u.id) * .55 - .2 : k === 'spear' || k === 'horse' ? (mv ? -.35 : -.5) + sw * .6 : k === 'giant' ? sw * SWING.giant + (mv ? Math.sin(w) * .2 : 0) : (mv ? Math.sin(w) * .3 : 0) - (u.swing > .5 ? 1 : 0) * .7 * sw + (u.swing <= .5 ? sw * SWING[k] * .6 : 0);
      else if (p.anim === 'tail') { rx = Math.sin(t * 5 + u.id) * .12; rz = Math.sin(t * 3.4 + u.id) * .3; } else if (p.anim === 'wheel') rx = u.walk * 2.2; else if (p.anim === 'load') sc = Math.max(.001, Math.min(1, u.load / 8)); else if (p.anim === 'bow') rx = -sw * .25;
      const [a, b, c] = p.pivot; partM.compose(v3.set(a, b, c), q4.setFromEuler(e3.set(rx, 0, rz)), s3.set(sc, sc, sc)); a4.makeTranslation(-a, -b, -c); m5.multiplyMatrices(bodyM, partM).multiply(a4); p.mesh.setMatrixAt(i, m5); p.mesh.setColorAt(i, u.hit > 0 ? hot : white);
    }
  }
  // ---- Fire, smoke, sparks, marks -------------------------------------------------------------------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false };
  const flames = crowd(new THREE.ConeGeometry(.5, 1.5, 6).translate(0, .75, 0), new THREE.MeshBasicMaterial({ color: '#fff', ...add, opacity: .85 }), 60, false), glow = crowd(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, ...add, opacity: .8 }), 60, false), halo = crowd(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, ...add, opacity: .8 }), 40, false);
  const puffs = crowd(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshLambertMaterial({ color: '#fff' }), 420, false), sparks = crowd(new THREE.TetrahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: '#fff', fog: false }), 420, false);
  const rings = crowd(new THREE.RingGeometry(.86, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .95, depthWrite: false }), 160, false), frames = crowd((() => { const s = new THREE.Shape([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(a => new THREE.Vector2(...a))); s.holes.push(new THREE.Path([[-.46, -.46], [-.46, .46], [.46, .46], [.46, -.46]].map(a => new THREE.Vector2(...a)))); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })(), new THREE.MeshBasicMaterial({ color: '#fff' }), 20, false);
  const bars = crowd(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true, fog: false }), 420, false); bars.renderOrder = 9; rings.renderOrder = 1;
  const arrows = crowd(new THREE.BoxGeometry(.05, .05, .62), new THREE.MeshBasicMaterial({ color: '#fff3d0' }), 200, false), stones = crowd(new THREE.DodecahedronGeometry(.17, 0), new THREE.MeshLambertMaterial({ color: '#fff' }), 120, false), pins = crowd(new THREE.ConeGeometry(.3, .62, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#fff', fog: false, depthTest: false, transparent: true }), 24, false), cue = crowd(new THREE.ConeGeometry(.4, .8, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#ffd23e', fog: false }), 4, false);
  pins.renderOrder = 10; const cells = crowd(new THREE.PlaneGeometry(.94, .94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthWrite: false }), 30, false);
  let bits = [], marks = [], bodies = new Map(), now = 0; const rnd = Math.random; // only sparks and smoke use it: never the rules
  const spark = (x, y, z, c, n = 5, v = 3, s = 1) => { for (let i = 0; i < n && bits.length < 700; i++) bits.push({ x, y, z, vx: (rnd() - .5) * v, vy: rnd() * v * .9 + .6, vz: (rnd() - .5) * v, g: 8, t: 0, T: .3 + rnd() * .35, s: s * (.7 + rnd() * .7), c }); };
  const puff = (x, y, z, c, n = 1, v = 1, s = 1, T = 1) => { for (let i = 0; i < n && bits.length < 700; i++) bits.push({ smoke: true, x, y, z, vx: (rnd() - .5) * v, vy: .4 + rnd() * v * .6, vz: (rnd() - .5) * v, g: 0, t: 0, T: T * (.7 + rnd() * .6), s: s * (.6 + rnd() * .7), c }); };
  function onFx(f) {
    const { k, x, z } = f; if (k === 'hit' || k === 'stab' || k === 'bite' || k === 'thud') spark(x, .8, z, k === 'bite' ? '#ff9a4a' : '#fff0c0', 4); else if (k === 'crit') spark(x, 1.3, z, '#ffd23e', 5, 4, 1.2);
    else if (k === 'slam') { puff(x, .1, z, '#a79a94', f.big ? 12 : 7, 4, f.big ? 1 : .7, .6); look.shake = Math.max(look.shake, f.big ? .3 : .14); } else if (k === 'boom') { spark(x, .4, z, '#ff9a3a', 7, 6, 1.3); puff(x, .3, z, '#5b5060', 3, 2, .8, .7); marks.push({ x, z, t: 0, T: .3, r0: .3, r1: 1.5, c: '#ffb04a' }); }
    else if (k === 'launch') puff(x, 1, z, '#d9cfd0', 9, 2.4, .8, .9); else if (k === 'die') { puff(x, .5, z, f.side ? '#7d4a86' : '#d9d2c8', 7, 2, .75, .7); if (f.side) spark(x, .8, z, '#6dffb0', 6, 3); if (f.kind === 'king' || f.kind === 'giant') look.shake = .3; }
    else if (k === 'fall') { puff(x, .6, z, '#a8978f', 26, 5, 1.5, 1.4); spark(x, 1, z, '#ff9a3a', 18, 8, 1.6); look.shake = .7; } else if (k === 'built') { puff(x, .2, z, '#e6d8bd', 14, 4, .8, .8); marks.push({ x, z, t: 0, T: .6, r0: 1, r1: 3, c: '#ffd23e' }); } else if (k === 'place') puff(x, .2, z, '#c9b594', 8, 3, .6, .6);
    else if (k === 'felled') puff(x, .6, z, '#4a9372', 7, 2.4, .6, .7); else if (k === 'drop') spark(x, .9, z, f.res === 'rice' ? '#ffe28a' : '#c98a4e', 4, 2.4, 1.1); else if (k === 'lit') { spark(x, 2.4, z, '#ffb03a', 50, 9, 1.8); for (let i = 0; i < 3; i++) marks.push({ x, z, t: -i * .18, T: 1, r0: 1, r1: 8, c: '#ffb04a' }); look.shake = .2; } else if (k === 'out') puff(x, 2.4, z, '#5a5468', 18, 2.4, 1, 1.4);
    else if (k === 'king') { look.shake = .8; spark(x, 1, z, '#ff5a4a', 40, 9, 2); marks.push({ x, z, t: 0, T: 1, r0: 1, r1: 7, c: '#ff5a4a' }); } else if (k === 'income') spark(x, 2.6, z, '#ffe28a', 3, 2);
  }
  const markAt = (x, z, kind) => { const c = { attack: '#ff5a4a', gather: '#ffe28a', build: '#8fd0ff', move: '#8dffc0' }[kind] || '#8dffc0'; marks.push({ x, z, t: 0, T: .45, r0: 1.1, r1: .25, c }, { x, z, t: -.1, T: .45, r0: .8, r1: .15, c }); };

  // ---- A frame ----------------------------------------------------------------------------------------
  function sync(S, open) { // buildings and beacons come and go
    const live = new Set(); for (const b of [...S.builds, ...S.beacons]) { live.add(b.id); if (!bodies.has(b.id)) { const m = new THREE.Mesh(shape(b.k), mat); m.castShadow = m.receiveShadow = true; m.position.set(b.x, 0, b.z); scene3.add(m); bodies.set(b.id, m); } if (b.w) bodies.get(b.id).visible = !b.side || b.seen || open; } crops(S);
    for (const [id, m] of bodies) if (!live.has(id)) { scene3.remove(m); bodies.delete(id); }
    if (treeN !== S.trees.length || S.trees !== treesM.of) { treeN = S.trees.length; treesM.of = S.trees; S.trees.forEach((t, i) => set(treesM, i, t.x + (Sim.noise(t.id, 1) - .5) * .3, 0, t.z + (Sim.noise(t.id, 2) - .5) * .3, 0, t.id, 0, .85 + Sim.noise(t.id, 3) * .35)); flush(treesM, treeN); }
  }
  const shapes = {}, shape = k => shapes[k] || (shapes[k] = Art.BUILD[k]());
  const TOPS = { hall: 4, den: 5, tower: 4.4, barracks: 2.6, house: 2.2, totem: 3, forge: 3, stable: 2.6, shop: 3.1, hut: 2, pit: 2.6, kiln: 2.9, foxden: 2.7, altar: 3.8 };
  let last = -1; const count = {};
  function draw(S, alpha, ui, t, dtIn) {
    const dt = Math.min(.05, last < 0 ? .016 : dtIn ?? Math.max(0, t - last)); last = t; now = t; const open = !!ui.open; sync(S, open); dim(S, open, dt); const shown = (x, z) => open || Sim.visible(x, z);
    const k1 = 1 - Math.exp(-dt * 14); look.x += (look.tx - look.x) * k1; look.z += (look.tz - look.z) * k1; look.d += (look.td - look.d) * k1; look.shake = Math.max(0, look.shake - dt * 1.6);
    const sx = (rnd() - .5) * look.shake * .5, sz = (rnd() - .5) * look.shake * .5; cam.position.set(look.x + sx, Math.sin(TILT) * look.d, look.z + Math.cos(TILT) * look.d + sz); cam.lookAt(look.x + sx, 0, look.z + sz); cam.updateMatrixWorld();
    if (sun.castShadow) { const q = Math.min(34, look.d * .62 * Math.max(1, cam.aspect * .8)), c = sun.shadow.camera; if (Math.abs(c.right - q) > .5) { c.left = -q; c.right = q; c.top = q; c.bottom = -q; c.near = 1; c.far = 90; c.updateProjectionMatrix(); } }
    const gx = Math.round(look.x), gz = Math.round(look.z - look.d * .06); sun.target.position.set(gx, 0, gz); sun.position.set(gx - 22, 26, gz + 12); sun.target.updateMatrixWorld();
    for (const k in kinds) count[k] = 0; let nr = 0, nb = 0, nf = 0, ng = 0, nh = 0, nfl = 0; const sel = ui.sel;
    const bar = (x, y, z, w, f, c) => { if (nb > 414) return; set(bars, nb, x, y, z, -TILT, 0, 0, w + .08, .17, 1); bars.setColorAt(nb++, col.set('#1b1a2b')); set(bars, nb, x - w * (1 - f) / 2, y + .001, z + .01, -TILT, 0, 0, Math.max(.001, w * f), .1, 1); bars.setColorAt(nb++, col.set(c)); };
    const flame = (x, y, z, s, a, b) => { for (let i = 0; i < 3; i++) { if (nfl > 57) return; const w = Math.sin(t * (9 + i * 2.3) + i * 2 + x); set(flames, nfl, x + Math.sin(t * 5 + i * 2.1) * .1 * s, y, z + Math.cos(t * 4 + i * 2.1) * .1 * s, w * .1, i, w * .08, s * (1 - i * .24), s * (1.15 - i * .16 + w * .18), s * (1 - i * .24)); flames.setColorAt(nfl++, col.set(i ? b : a)); } };
    const shine = (x, z, s, c) => { set(glow, ng, x, .09 + ng * .002, z, 0, 0, 0, s, 1, s); glow.setColorAt(ng++, col.set(c)); }, orb = (x, y, z, s, c) => { set(halo, nh, x, y, z, -TILT, 0, 0, s, s, 1); halo.setColorAt(nh++, col.set(c)); };
    for (const u of S.units) {
      const i = count[u.k]; if (i >= MAX || (u.side && !shown(u.x, u.z))) continue; count[u.k]++; const x = u.px + (u.x - u.px) * alpha, z = u.pz + (u.z - u.pz) * alpha; poseUnit(u.k, i, u, x, z, t);
      const on = sel.has(u.id); if ((on || ui.hover === u.id) && nr < 158) { const r = u.r + .18; set(rings, nr, x, .07, z, 0, 0, 0, r, 1, r); rings.setColorAt(nr++, col.set(u.side ? '#ff5a4a' : on ? '#8dffc0' : '#fff')); }
      if (u.hp < u.max || on) bar(x, u.k === 'giant' ? 3 : u.k === 'king' ? 3.9 : u.k === 'horse' ? 2.4 : u.k === 'imp' ? 1.45 : 1.75, z, u.r * 2.2, u.hp / u.max, u.side ? '#ff5a4a' : u.hp < u.max * .35 ? '#ffb03a' : '#7be38a');
      if (u.k === 'fox' && ng < 50) shine(x, z, 1.8, '#7a3208');
    }
    for (const k in kinds) for (const p of kinds[k]) flush(p.mesh, count[k]);
    for (const b of S.builds) {
      if (b.side && !b.seen && !open) continue; const near = !b.side || shown(b.x, b.z);
      const m = bodies.get(b.id), wob = b.hit > 0 ? Math.sin(t * 60) * .04 : 0; m.position.x = b.x + wob; m.scale.set(1, b.prog < 1 ? .15 + .85 * b.prog : 1, 1); const on = sel.has(b.id), hh = TOPS[b.k];
      if (on || ui.hover === b.id) { set(frames, nf, b.x, .08, b.z, 0, 0, 0, b.w + .35, 1, b.w + .35); frames.setColorAt(nf++, col.set(b.side ? '#ff5a4a' : '#8dffc0')); if (on && b.rally) { set(rings, nr, b.rally.x, .08, b.rally.z, 0, 0, 0, .5, 1, .5); rings.setColorAt(nr++, col.set('#ffd23e')); } }
      if (near && (b.hp < b.max || b.prog < 1 || on)) bar(b.x, hh, b.z, b.w * .8, b.prog < 1 ? b.prog : b.hp / b.max, b.prog < 1 ? '#8fd0ff' : b.side ? '#ff5a4a' : '#7be38a'); if (b.queue.length && !b.side) bar(b.x, hh + .3, b.z, b.w * .8, b.qt / Sim.timeOf(b.queue[0].k), '#ffd23e'); if (!near) continue;
      if (b.prog >= 1 && b.hp < b.max * .5 && ng < 50) { flame(b.x + b.w * .2, 1.3, b.z, .7, '#ff6a2a', '#ffc04a'); if (rnd() < dt * 5) puff(b.x + b.w * .2, 2, b.z, '#4a4458', 1, .6, .8, 1.6); }
      if (b.k === 'den') { shine(b.x, b.z + 2.6, 9, '#1c7a50'); orb(b.x, 1.6, b.z + 2.2, 4.4, '#1a6a48'); } if (b.k === 'totem') orb(b.x, 2.1, b.z + .4, 1.7, '#177048'); if (b.k === 'hall' && b.prog >= 1) shine(b.x, b.z + 2, 6, '#6a4418'); if ((b.k === 'forge' || b.k === 'kiln') && b.prog >= 1) { shine(b.x, b.z + 1.2, b.queue.length ? 4.6 : 3, '#6a3010'); if (rnd() < dt * (b.queue.length ? 7 : 2)) puff(b.x - (b.k === 'forge' ? .5 : 0), 2.7, b.z - .5, '#6a6478', 1, .4, .6, 1.6); } if (b.k === 'altar') orb(b.x, 1.7, b.z + .5, 2.4, '#146040');
    }
    for (const b of S.beacons) {
      if (b.lit) { const f = .55 + b.p * .45; flame(b.x, 2.1, b.z, 1.15 * f, '#ff5a1c', '#ffb83a'); shine(b.x, b.z, 13 * f + Math.sin(t * 7) * .4, '#8a4210'); orb(b.x, 2.9, b.z, 5.2 * f + Math.sin(t * 9) * .2, '#a84a12'); if (rnd() < dt * 7) bits.push({ smoke: true, plume: true, x: b.x + (rnd() - .5) * .4, y: 3.7, z: b.z, vx: .55 + rnd() * .3, vy: 1.7 + rnd() * .5, vz: -.2 + (rnd() - .5) * .3, g: 0, t: 0, T: 3 + rnd(), s: .7 + rnd() * .5, c: rnd() < .5 ? '#8d8098' : '#a99cab' }); if (rnd() < dt * 9) spark(b.x, 2.8, b.z, '#ffb03a', 1, 1.6, .7); }
      else if (b.p > 0) flame(b.x, 2.1, b.z, .3 + b.p * .5, '#ff5a1c', '#ffb83a');
      if (shown(b.x, b.z) && (b.busy || (b.p > 0 && b.p < 1))) bar(b.x, 4.4, b.z, 2.4, b.p, b.busy === 'douse' ? '#ff5a4a' : '#ffb03a');
    }
    // shots
    let na = 0, ns = 0; for (const s of S.shots) {
      if (s.t < 0 || !shown(s.x0 + (s.x1 - s.x0) * Math.min(1, s.t / s.T), s.z0 + (s.z1 - s.z0) * Math.min(1, s.t / s.T))) continue; const f = Math.min(1, s.t / s.T), d = Math.hypot(s.x1 - s.x0, s.z1 - s.z0), x = s.x0 + (s.x1 - s.x0) * f, z = s.z0 + (s.z1 - s.z0) * f, arc = d * (s.kind === 'rocket' ? .28 : .13), y = s.h0 + (.7 - s.h0) * f + Math.sin(f * Math.PI) * arc, vy = (.7 - s.h0) / d + Math.cos(f * Math.PI) * Math.PI * arc / d;
      if (s.kind === 'arrow' || s.kind === 'bolt' || s.kind === 'rocket') { if (na < 200) { set(arrows, na, x, y, z, -Math.atan(vy), Math.atan2(s.x1 - s.x0, s.z1 - s.z0), 0, s.kind === 'rocket' ? 1.7 : 1); arrows.setColorAt(na++, col.set(s.kind === 'rocket' ? '#ff8a3a' : '#fff3d0')); } if (s.kind === 'rocket' && rnd() < dt * 40) puff(x, y, z, '#cfc4c8', 1, .3, .34, .5); }
      else if (ns < 118) { set(stones, ns, x, y, z, t * 9, t * 7, 0, s.kind === 'spit' ? 1.3 : 1); stones.setColorAt(ns++, col.set(s.kind === 'spit' ? '#6dffb0' : '#b9b4c4')); }
    }
    flush(arrows, na); flush(stones, ns);
    let np = 0, nk = 0; for (const b of bits) { b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y = Math.max(.05, b.y + b.vy * dt); b.z += b.vz * dt; const f = b.t / b.T; if (f >= 1) continue; if (b.smoke) { if (np < 420) { set(puffs, np, b.x, b.y, b.z, 0, b.s * 9, 0, b.plume ? b.s * (.35 + f * 1.5) * Math.min(1, (1 - f) * 3) : b.s * Math.sin(Math.min(1, f * 1.15 + .18) * Math.PI) + .01); puffs.setColorAt(np++, col.set(b.c)); } } else if (nk < 420) { set(sparks, nk, b.x, b.y, b.z, b.t * 9, b.t * 7, 0, b.s * (1 - f)); sparks.setColorAt(nk++, col.set(b.c)); } } bits = bits.filter(b => b.t < b.T); flush(puffs, np); flush(sparks, nk);
    for (const m of marks) { m.t += dt; if (m.t < 0 || nr > 158) continue; const f = Math.min(1, m.t / m.T), r = m.r0 + (m.r1 - m.r0) * f; set(rings, nr, m.x, .1, m.z, 0, 0, 0, r, 1, r); rings.setColorAt(nr++, col.set(m.c)); } marks = marks.filter(m => m.t < m.T);
    // what the chosen people are working on, what is being looked at, and what the pointer is over
    let npin = 0; const lit = []; const aims = new Map(); for (const id of sel) { const u = Sim.get(id), o = u && !u.w && !u.side && u.o; if (!o) continue; const a = o.t === 'gather' ? o.node : o.t === 'build' || o.t === 'attack' ? o.id : o.aim; if (a) aims.set(a, o.t === 'gather' ? '#ffe28a' : o.t === 'build' ? '#8fd0ff' : o.t === 'attack' ? '#ff5a4a' : '#ffb03a'); if (aims.size > 18) break; }
    if (ui.look) aims.set(ui.look, '#ffffff'); if (ui.hover && !aims.has(ui.hover)) aims.set(ui.hover, '');
    for (const [id, tint] of aims) {
      const g = Sim.get(id); if (!g || g.left <= 0 || (g.side && !(g.w ? g.seen : shown(g.x, g.z)))) continue; const unit = !!KINDS[g.k], c = tint || '#ffffff', beat = 1 + Math.sin(t * 5) * .05, fresh = ui.ping && ui.ping.id === id ? Math.max(0, 1 - (t - ui.ping.t) / .5) : 0; if (unit && !tint) continue;
      if (g.k === 'paddy' || g.w) { const w = g.w ? g.w + .5 : 4.35, h = g.w ? g.w + .5 : 3.35; for (let i = 0; i < (tint ? 3 : 1) && nf < 19; i++) { set(frames, nf, g.x, .13, g.z, 0, 0, 0, w + i * .09 + fresh * 1.2, 1, h + i * .09 + fresh * 1.2); frames.setColorAt(nf++, col.set(c)); } }
      else { const r = (g.k === 'tree' ? .82 : g.k === 'beacon' ? 1.9 : g.r + .3) * beat + fresh * .9; for (let i = 0; i < (tint ? 2 : 1) && nr < 158; i++) { set(rings, nr, g.x, .12, g.z, 0, 0, 0, r + i * .12, 1, r + i * .12); rings.setColorAt(nr++, col.set(c)); } }
      if (g.k === 'tree') lit.push([S.trees.indexOf(g), tint ? 3.6 : 1.6]);
      if (tint && npin < 24) { const y = g.k === 'tree' ? 2.4 : g.k === 'paddy' ? 1.35 : g.k === 'beacon' ? 4.9 : g.w ? (TOPS[g.k] || 3) + .7 : g.k === 'king' ? 4.4 : g.k === 'giant' ? 3.5 : 2.3; set(pins, npin, g.x, y + Math.abs(Math.sin(t * 4)) * .25, g.z, 0, t * 2.4, 0, 1 + fresh * .9); pins.setColorAt(npin++, col.set(c)); }
    } flush(pins, npin); for (const i of treeLit) treesM.setColorAt(i, white); treeLit = lit.map(([i, k]) => { treesM.setColorAt(i, col.setRGB(k * 1.15, k, k * .7)); return i; }); treesM.instanceColor.needsUpdate = true; // the chosen tree itself brightens
    let nc = 0; if (ui.ghost) { const g = ui.ghost, w = BUILDS[g.k].w; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) { set(cells, nc, g.x - w / 2 + a + .5, .1, g.z - w / 2 + b + .5); cells.setColorAt(nc++, col.set(g.ok ? '#8dffc0' : '#ff5a4a')); } if (!ghostM || ghostM.k !== g.k) { if (ghostM) scene3.remove(ghostM); ghostM = new THREE.Mesh(shape(g.k), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .6 })); ghostM.k = g.k; scene3.add(ghostM); } ghostM.visible = true; ghostM.position.set(g.x, 0, g.z); } else if (ghostM) ghostM.visible = false; flush(cells, nc);
    let nq = 0; if (ui.cue) set(cue, nq++, ui.cue.x, ui.cue.y + Math.abs(Math.sin(t * 3.4)) * .7, ui.cue.z, 0, t * 2); flush(cue, nq);
    for (let i = 0; i < 90; i++) { const g = glint[i]; set(glints, i, g.x, -.4, g.z, 0, .46, 0, Math.max(.01, Math.sin(t * 1.3 + g.p)), 1, 1); } flush(glints, 90);
    flush(rings, nr); flush(frames, nf); flush(bars, nb); flush(flames, nfl); flush(glow, ng); flush(halo, nh); three.render(scene3, cam);
  }
  let ghostM = null;

  // ---- Screen and picking --------------------------------------------------------------------------------
  function fit() { three.setPixelRatio(ratio); three.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
  function lighter() { if (ratio > 1.05) { ratio = Math.max(1, ratio - .35); fit(); return true; } if (sun.castShadow) { sun.castShadow = false; return true; } if (ratio > .75) { ratio = .7; fit(); return true; } return false; }
  function ground(sx, sy) { v3.set(sx / innerWidth * 2 - 1, 1 - sy / innerHeight * 2, .5).unproject(cam).sub(cam.position); const t = -cam.position.y / v3.y; return { x: cam.position.x + v3.x * t, z: cam.position.z + v3.z * t }; }
  const spot = (x, y, z) => { v3.set(x, y, z).project(cam); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight }; }, unitPx = () => innerHeight / (2 * Math.tan(FOV * Math.PI / 360) * look.d);
  const minD = 13, maxD = () => 46; function clampLook() { look.tx = Math.max(2, Math.min(W - 2, look.tx)); look.tz = Math.max(3, Math.min(H + 2, look.tz)); look.td = Math.max(minD, Math.min(maxD(), look.td)); }
  const jump = (x, z, now) => { look.tx = x; look.tz = z + look.lift; clampLook(); if (now) { look.x = look.tx; look.z = look.tz; look.d = look.td; } };
  function icons(list, size = 112) { // little portraits for the buttons, made from the same models
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(28, 1, .1, 50), l = new THREE.DirectionalLight('#fff0dc', 3.2), out = {}; l.position.set(-3, 5, 4); s.add(l, new THREE.HemisphereLight('#d8d8ff', '#6a6a7a', 2.2)); three.setPixelRatio(1); three.setSize(size, size, false); three.setClearColor(0, 0);
    for (const k of list) { const g = new THREE.Group(); if (Art.UNITS[k]) for (const p of kinds[k]) { if (p.anim !== 'load') g.add(new THREE.Mesh(p.geo, mat)); } else g.add(new THREE.Mesh(shape(k), mat)); g.rotation.y = .55; s.add(g); const b = new THREE.Box3().setFromObject(g), m = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() * .5; c.position.set(m.x, m.y + r * .9, m.z + r * 2.75); c.lookAt(m); three.render(s, c); out[k] = canvas.toDataURL(); s.remove(g); }
    fit(); return out;
  }
  function figures(S0, t) { // every kind side by side, for the outline check
    const all = Object.keys(kinds); for (const k in kinds) for (const p of kinds[k]) flush(p.mesh, 0); all.forEach((k, i) => { poseUnit(k, 0, { id: i, moving: 0, walk: 0, swing: 0, face: .5, load: 8, hit: 0 }, 10.6 + (i % 6) * 3.2, 33 + Math.floor(i / 6) * 5, t); for (const p of kinds[k]) flush(p.mesh, 1); });
    look.x = look.tx = 18.8; look.z = look.tz = 36; look.d = 21; cam.position.set(look.x, Math.sin(TILT) * look.d, look.z + Math.cos(TILT) * look.d); cam.lookAt(look.x, 0, look.z); cam.updateMatrixWorld(); veilNow.fill(1); veil.fill(255); veilT.needsUpdate = true; treesM.count = 0; tufts.count = 0; riceM.count = 0; sun.target.position.set(19, 0, 36); sun.position.set(-3, 26, 48); sun.target.updateMatrixWorld(); three.render(scene3, cam); return all.map((k, i) => ({ k, ...spot(10.6 + (i % 6) * 3.2, 0, 34.2 + Math.floor(i / 6) * 5) }));
  }
  addEventListener('resize', fit); fit(); const clearFx = () => { bits = []; marks = []; look.shake = 0; };
  return { draw, onFx, markAt, ground, spot, unitPx, look, clampLook, jump, icons, figures, clearFx, lighter, coarse, veiled, groundColor, height };
})();
