// PROTOTYPE - NOT FOR PRODUCTION
// Question: 발차기를 아끼고 물살을 타는 것만으로 한 숨의 욕심 싸움이 재미있는가?
// Date: 2026-12-27
// Every picture in the game, drawn as a multi-colour woodblock print: flat inks with chipped
// edges, a cream margin left uncut around each figure, and tapering gouge marks for detail.
'use strict';
window.ART = (() => {
  const C = {
    ink: '#14202a', deep: '#12374a', teal: '#2f7f86', paper: '#efe3c8', paperDim: '#cdbf9e',
    hero: '#e8743b', heroDark: '#b9502a', skin: '#e9c39b', danger: '#c42a40', dangerDark: '#7d1729', gold: '#f2c230', goldDark: '#a9761a',
  };
  const WATER = ['#74b5aa', '#549f9c', '#3d8c8f', '#2f7b83', '#286c78', '#215d6b', '#1b4e5e', '#174253', '#133748', '#102e3e', '#0d2635'];
  // A small fixed noise for the look only; the game's own chance is rng() in index.html.
  const h = n => { let t = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const TAU = Math.PI * 2;

  // ---- The carver's tools ----------------------------------------------------------------
  let margin = 0; // above 0: shapes are drawn as the cream margin under a figure
  function poly(c, pts, smooth) {
    c.beginPath();
    if (smooth) {
      const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
      let p = m(n - 1); c.moveTo(p[0], p[1]);
      for (let i = 0; i < n; i++) { p = m(i); c.quadraticCurveTo(pts[i][0], pts[i][1], p[0], p[1]); }
    } else pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.closePath();
  }
  function shape(c, pts, fill, { smooth = true, line = 3, stroke = C.ink } = {}) {
    poly(c, pts, smooth); c.lineJoin = 'round';
    if (margin) { c.fillStyle = c.strokeStyle = C.paper; c.lineWidth = margin; c.fill(); c.stroke(); return; }
    c.fillStyle = fill; c.fill();
    if (line) { c.strokeStyle = stroke; c.lineWidth = line; c.stroke(); }
  }
  // One pull of the gouge: thick where the blade went in, thin where it left.
  function gouge(c, x, y, a, len, w, bend = 0) {
    if (margin) return;
    const cx = Math.cos(a), sx = Math.sin(a), at = (u, v) => [x + cx * u - sx * v, y + sx * u + cx * v];
    const p0 = at(0, 0), p1 = at(len * .3, -w + bend * .6), p2 = at(len, bend), p3 = at(len * .3, w + bend * .6);
    c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); c.quadraticCurveTo(p3[0], p3[1], p0[0], p0[1]); c.fill();
  }
  function limb(c, x1, y1, x2, y2, w1, w2, fill, line) {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a), tx = Math.cos(a), ty = Math.sin(a);
    shape(c, [[x1 - tx * w1 * .7, y1 - ty * w1 * .7], [x1 + nx * w1, y1 + ny * w1], [(x1 + x2) / 2 + nx * (w1 + w2) * .56, (y1 + y2) / 2 + ny * (w1 + w2) * .56], [x2 + nx * w2, y2 + ny * w2],
      [x2 + tx * w2 * .7, y2 + ty * w2 * .7], [x2 - nx * w2, y2 - ny * w2], [(x1 + x2) / 2 - nx * (w1 + w2) * .5, (y1 + y2) / 2 - ny * (w1 + w2) * .5], [x1 - nx * w1, y1 - ny * w1]], fill, { line });
  }
  function figure(c, draw, m = 11) { // the margin first, a little off register, then the colours
    c.save(); c.translate(-1.5, -1.5); margin = m; draw(); c.restore(); margin = 0; draw();
  }
  // The printed pictures. Until one has loaded, or if it never does, the drawn figure stands in.
  const IMG = {}; for (const n of ['diver-glide', 'diver-gather', 'jelly', 'moray', 'rock', 'ridge']) { const i = new Image(); i.src = `assets/${n}.webp`; IMG[n] = i; }
  const ready = n => IMG[n].complete && IMG[n].naturalWidth > 0;
  // A picture bent as it is drawn: thin strips along x (or y), each moved by off(u), u from 0 to 1.
  function bend(c, im, x, y, w, hh, n, off, down) {
    const W = im.naturalWidth, H = im.naturalHeight;
    for (let i = 0; i < n; i++) { const u = i / n, o = off(u + .5 / n), e = i < n - 1 ? 1.35 : 1; down ? c.drawImage(im, 0, H * u, W, Math.min(H - H * u, H / n * e), x + o, y + hh * u, w, Math.min(hh - hh * u, hh / n * e)) : c.drawImage(im, W * u, 0, Math.min(W - W * u, W / n * e), H, x + w * u, y + o, Math.min(w - w * u, w / n * e), hh); }
  }
  function sprite(w, hh, k, draw) {
    const s = document.createElement('canvas'); s.width = Math.ceil(w * k); s.height = Math.ceil(hh * k);
    const c = s.getContext('2d'); c.scale(k, k); draw(c); return s;
  }

  // ---- The diver: heads along +x, belly at +y --------------------------------------------
  // o: crouch 0..1 (gathering a kick), snap 1..0 (just kicked), t seconds, load 0..1, hurt 0..1, limp 0..1, pry 0..1
  function diver(c, o) {
    const { crouch = 0, snap = 0, t = 0, load = 0, hurt = 0, limp = 0, pry = 0, items = 0 } = o;
    if (ready('diver-glide') && ready('diver-gather')) {
      const gather = crouch > .38 || pry, br = 1 + Math.sin(t * 1.7) * .012, wob = hurt * Math.sin(t * 40) * 4;
      const bag = (bx, by) => { // the net bag on her belt, fuller with every catch
        const nb = 9 + load * 15, pts = [[bx - nb * .4, by - nb], [bx + nb * .5, by - nb], [bx + nb, by], [bx + nb * .5, by + nb * .95], [bx - nb * .7, by + nb * .9], [bx - nb * 1.05, by]];
        figure(c, () => shape(c, pts, load ? '#6a5a2c' : C.deep, { line: 2.5 }), 8);
        c.save(); poly(c, pts, true); c.clip(); c.fillStyle = C.gold; for (let i = 0; i < Math.min(items, 9); i++) { const q = nb * .8; gouge(c, bx - q + h(i) * q * 1.3, by + nb * .7 - (i % 3) * nb * .5, h(i + 9) * .8 - .4, nb * .8, nb * .32); }
        c.strokeStyle = C.paper; c.lineWidth = 1.3; c.beginPath(); for (let i = -4; i < 5; i++) { c.moveTo(bx + i * 7 - 20, by - 24); c.lineTo(bx + i * 7 + 20, by + 24); c.moveTo(bx + i * 7 + 20, by - 24); c.lineTo(bx + i * 7 - 20, by + 24); } c.stroke(); c.restore();
      };
      if (gather) {
        const q = pry ? 1 : (crouch - .38) / .62, sq = 1 + (1 - q) * .1; c.save(); c.translate(0, wob); c.rotate(pry ? Math.sin(t * 22) * .05 : -.05 - q * .05); c.scale(sq, 1 / sq);
        if (pry) limb(c, 40, 6, 72, 14 + Math.sin(t * 22) * 4, 3, 4, C.paperDim, 2);
        c.drawImage(IMG['diver-gather'], -60, -53, 124, 104); c.restore(); bag(6 - load * 4, 38 + load * 6); return;
      }
      const beat = t * 5.2, amp = snap > 0 ? snap * 9 : 3.4; // the legs ripple; a kick snaps through them
      bag(-12 - load * 5, 21 + load * 8);
      c.save(); c.translate(0, wob); c.scale(1 + snap * .06, br * (1 - snap * .05));
      bend(c, IMG['diver-glide'], -122, -35, 226, 53, limp ? 110 : 44, u => { const f = Math.max(0, .52 - u) / .52; return Math.sin(beat - u * 5) * amp * f * f * 1.7 + limp * ((u - .5) ** 2 * 95 - 6); }); c.restore(); return;
    }
    const flut = Math.sin(t * 2.1) * (1 - crouch) * 5 * (1 - snap), wig = hurt * Math.sin(t * 40) * 4;
    figure(c, () => {
      const hip = [-12, 2 + wig * .3], sh = [28, -2 - crouch * 5], head = [53, -9 - crouch * 4 + limp * 10];
      const leg = (side) => { // the far leg first
        const lift = side * (5 + flut) * (1 - snap);
        const th = Math.PI + (-1.9 * crouch) + side * .09 * (1 - crouch) + limp * side * .35 + snap * side * .05;
        const kn = [hip[0] + Math.cos(th) * 27, hip[1] + side * 3 - Math.sin(th) * 27 + lift * .4];
        const st = Math.PI + crouch * .95 - limp * .3 * side, an = [kn[0] + Math.cos(st) * 27, kn[1] - Math.sin(st) * 27 + lift];
        const ft = Math.PI + crouch * .25 + (snap ? side * .3 * snap : 0) + flut * .03 * side;
        const fx = an[0] + Math.cos(ft) * 40, fy = an[1] - Math.sin(ft) * 40 + lift * .8;
        limb(c, hip[0], hip[1] + side * 3, kn[0], kn[1], 11, 8, side < 0 ? C.heroDark : C.hero);
        limb(c, kn[0], kn[1], an[0], an[1], 8, 6, side < 0 ? C.heroDark : C.hero);
        const a = Math.atan2(fy - an[1], fx - an[0]), n = [-Math.sin(a), Math.cos(a)];
        shape(c, [[an[0] + n[0] * 5, an[1] + n[1] * 5], [fx + n[0] * 12, fy + n[1] * 12], [fx + Math.cos(a) * 5, fy + Math.sin(a) * 5], [fx - n[0] * 11, fy - n[1] * 11], [an[0] - n[0] * 5, an[1] - n[1] * 5]], C.deep, { smooth: false });
        c.fillStyle = C.paper;
        for (const k of [-.5, 0, .5]) gouge(c, an[0] + Math.cos(a) * 10 + n[0] * k * 8, an[1] + Math.sin(a) * 10 + n[1] * k * 8, a + k * .3, 27, 1.5);
      };
      leg(-1);
      // the far arm, stretched ahead while gliding
      const reach = 1 - crouch, fa = [sh[0] + 10 + 34 * reach, sh[1] + 12 * crouch + 13 + limp * 26];
      limb(c, sh[0], sh[1] + 2, fa[0], fa[1], 7, 5, C.heroDark); limb(c, fa[0], fa[1], fa[0] + 11 * reach + 3, fa[1] - 2 + limp * 8, 5, 4, C.skin);
      // the net bag trailing from the belt
      const nb = 9 + load * 15, bx = hip[0] - 7 - load * 6, by = hip[1] + 13 + nb * .75;
      shape(c, [[bx - nb * .4, by - nb], [bx + nb * .5, by - nb], [bx + nb, by], [bx + nb * .5, by + nb * .95], [bx - nb * .7, by + nb * .9], [bx - nb * 1.05, by]], load ? '#6a5a2c' : C.deep, { line: 2.5 });
      if (!margin) {
        c.save(); poly(c, [[bx - nb * .4, by - nb], [bx + nb * .5, by - nb], [bx + nb, by], [bx + nb * .5, by + nb * .95], [bx - nb * .7, by + nb * .9], [bx - nb * 1.05, by]], true); c.clip();
        c.fillStyle = C.gold; for (let i = 0; i < Math.min(items, 9); i++) { const q = nb * .8; gouge(c, bx - q + h(i) * q * 1.3, by + nb * .7 - (i % 3) * nb * .5, h(i + 9) * .8 - .4, nb * .8, nb * .32); }
        c.strokeStyle = C.paper; c.lineWidth = 1.3; c.beginPath();
        for (let i = -4; i < 5; i++) { c.moveTo(bx + i * 7 - 20, by - 24); c.lineTo(bx + i * 7 + 20, by + 24); c.moveTo(bx + i * 7 + 20, by - 24); c.lineTo(bx + i * 7 - 20, by + 24); } c.stroke(); c.restore();
      }
      leg(1);
      // body
      const br = Math.sin(t * 1.7) * .8;
      shape(c, [[hip[0] - 13, hip[1] - 5], [hip[0] + 4, hip[1] - 14 - crouch * 4], [sh[0] - 6, sh[1] - 15 - br - crouch * 3], [sh[0] + 12, sh[1] - 11], [sh[0] + 16, sh[1] + 5], [sh[0] - 2, sh[1] + 15 + br], [hip[0] + 6, hip[1] + 13], [hip[0] - 11, hip[1] + 9]], C.hero);
      c.fillStyle = C.paper;
      gouge(c, hip[0] + 2, hip[1] - 9 - crouch * 3, -.13, 27, 1.8, -1); gouge(c, sh[0] - 14, sh[1] - 6, -.02, 18, 1.5);
      c.fillStyle = C.heroDark; for (let i = 0; i < 4; i++) gouge(c, hip[0] + 4 + i * 8, hip[1] + 8 + i * .3, -.5, 11, 1.5);
      // the weight belt
      shape(c, [[hip[0] - 1, hip[1] - 14 - crouch * 3], [hip[0] + 7, hip[1] - 15 - crouch * 3], [hip[0] + 8, hip[1] + 13], [hip[0], hip[1] + 13]], C.ink, { smooth: false, line: 1 });
      if (!margin) { c.fillStyle = C.paper; for (const y of [-8, 0, 8]) c.fillRect(hip[0] + 1.6, hip[1] + y - 2.5, 4.4, 5); }
      // head: hood, face, mask
      const [x, y] = head;
      shape(c, [[x - 15, y + 8], [x - 16, y - 7], [x - 5, y - 17], [x + 9, y - 14], [x + 15, y - 2], [x + 11, y + 11], [x - 2, y + 15]], C.hero);
      shape(c, [[x - 1, y - 9], [x + 11, y - 10], [x + 16, y - 1], [x + 12, y + 9], [x + 3, y + 11], [x - 4, y + 3]], C.skin, { line: 2 });
      c.fillStyle = C.paper; gouge(c, x - 12, y - 7, -.75, 14, 1.8, -2);
      shape(c, [[x, y - 10], [x + 12, y - 11], [x + 18, y - 4], [x + 15, y + 4], [x + 3, y + 4], [x - 2, y - 3]], C.ink, { line: 2 });
      shape(c, [[x + 3, y - 7], [x + 11, y - 8], [x + 15, y - 4], [x + 13, y + 1], [x + 5, y + 1], [x + 1, y - 3]], '#8fd0c6', { line: 0 });
      if (!margin) {
        c.fillStyle = C.ink; const blink = (t % 3.4) < .13 || limp > .5;
        c.beginPath(); if (blink) c.rect(x + 7, y - 3.6, 6, 1.6); else c.ellipse(x + 10, y - 3, 2, 2.9, 0, 0, TAU); c.fill();
        c.fillStyle = C.paper; gouge(c, x + 4, y - 5, -.5, 5, .9);
        c.strokeStyle = C.ink; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 8, y + 7.5); c.lineTo(x + 12, y + 7 + (hurt ? 2 : 0)); c.stroke();
      }
      // the near arm: by the side while gliding, working the iron while prying
      const na = pry ? [sh[0] + 30, sh[1] + 14 + Math.sin(t * 22) * 4] : [sh[0] - 20 + 34 * crouch, sh[1] + 15 + crouch * 6 + limp * 18];
      const mid = [(sh[0] + na[0]) / 2 - 3, (sh[1] + na[1]) / 2 + 6];
      if (pry) { limb(c, na[0] - 4, na[1], na[0] + 21, na[1] + 6, 2.4, 3.4, C.paperDim, 1.8); }
      limb(c, sh[0] - 1, sh[1] + 1, mid[0], mid[1], 7.5, 6, C.hero); limb(c, mid[0], mid[1], na[0], na[1], 6, 4.6, C.hero);
      limb(c, na[0], na[1], na[0] + (pry || crouch > .5 ? 7 : -7), na[1] + 2, 4.6, 4, C.skin, 2);
    });
  }

  // ---- What she gathers: round and golden, with a burst of cuts around it -----------------
  function rays(c, r, t, n = 9) {
    c.fillStyle = C.gold;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + .2, q = r + 3 + Math.sin(t * 2.4 + i * 2) * 2.5; gouge(c, Math.cos(a) * (q + 8), Math.sin(a) * (q + 8), a + Math.PI, 9, 1.9); }
  }
  function sora(c, t = 0, lit = true) {
    if (lit) rays(c, 23, t);
    figure(c, () => {
      shape(c, [[-20, 11], [-17, -2], [-11, -10], [-10, -17], [-3, -15], [3, -24], [7, -15], [15, -12], [15, -4], [22, 4], [17, 14], [2, 18], [-12, 17]], C.gold);
      shape(c, [[-3, 9], [6, 2], [16, 4], [16, 11], [6, 15]], C.goldDark, { line: 2 });
      if (margin) return;
      c.strokeStyle = C.ink; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-16, 1); c.quadraticCurveTo(-2, 5, 12, -8); c.moveTo(-10, -9); c.quadraticCurveTo(0, -5, 8, -14); c.stroke();
      c.fillStyle = C.goldDark; for (let i = 0; i < 8; i++) gouge(c, -12 + i * 3.4, 15 - i * .2, -1.1, 8, 1); c.fillStyle = C.ink; for (let i = 0; i < 7; i++) { gouge(c, 5 + i * 2, 1 - i * .7, -1.9, 6, .8); gouge(c, 2 + i * 1.8, -9 - i * .5, -1.9, 4.5, .7); } for (let i = 0; i < 4; i++) gouge(c, 5 + i * 2.6, 12, -1.2, 6, .8);
      c.fillStyle = C.paper; gouge(c, -15, 5, .1, 12, 1.7); gouge(c, -8, -5, -.05, 11, 1.5); gouge(c, -2, -13, -.8, 7, 1.2);
    }, 7);
  }
  function abalone(c, t = 0, lit = true) {
    if (lit) rays(c, 29, t, 11);
    figure(c, () => {
      shape(c, [[-29, 3], [-24, -13], [-6, -20], [14, -17], [28, -5], [28, 9], [12, 18], [-10, 18], [-25, 13]], C.goldDark);
      shape(c, [[-24, 1], [-19, -11], [-4, -16], [13, -13], [23, -4], [21, 6], [8, 11], [-9, 12], [-20, 9]], C.gold, { line: 0 });
      if (margin) return;
      c.strokeStyle = C.goldDark; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(15 - i * 4.500, -5 + i * .8, 4 + i * 6.500, 3 + i * 3.6, .1, 2.2, 5.9); c.stroke(); }
      c.fillStyle = C.ink; for (let i = 0; i < 9; i++) gouge(c, 24 - i * 1.4, -4 + i * 2.1, 2.9 + i * .05, 9, .9); for (let i = 0; i < 11; i++) gouge(c, -22 + i * 4.4, 14 + Math.sin(i * .3) * 2.5, -1.2, 4.5, .8);
      c.fillStyle = C.ink; [[-18, 8], [-10, 10.500], [-1, 11.500], [8, 10], [16, 6.500]].forEach((p, i) => { c.beginPath(); c.ellipse(p[0], p[1], 2.5 + i * .2, 2, 0, 0, TAU); c.fill(); });
      c.fillStyle = C.paper; for (let i = 0; i < 5; i++) gouge(c, -17 + i * 6, -7 - (i % 3) * 2, -.35 + i * .1, 9, 1.4);
    }, 7);
  }
  function octopus(c, t = 0, out = 1, lit = true) { // out 0..1: how far it has come from its den
    if (lit && out > .7) { c.save(); c.translate(0, -20); rays(c, 36, t, 12); c.restore(); }
    c.save(); c.beginPath(); c.rect(-70, -90, 140, 96); c.clip(); c.translate(0, (1 - out) * 62);
    figure(c, () => {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const L = 26 + i * 13, y = 1 - i * 5, w = Math.sin(t * 2.2 + i * 1.3 + s) * 3, e = 7.5 - i * .8;
        const mid = [[4, -14], [L * .5, y - 13], [L * .82, y - 6 + w * .5], [L, y - 9 + w], [L + 6, y - 16 + w], [L + 2, y - 21 + w], [L - 4, y - 18 + w]];
        const up = [], dn = []; mid.forEach((p, k) => { const q = mid[Math.min(k + 1, 6)], o = mid[Math.max(0, k - 1)], ln = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, z = e * (1 - k / 7.5); up.push([s * (p[0] + (q[1] - o[1]) / ln * z), p[1] - (q[0] - o[0]) / ln * z]); dn.unshift([s * (p[0] - (q[1] - o[1]) / ln * z), p[1] + (q[0] - o[0]) / ln * z]); });
        shape(c, [...up, ...dn], i % 2 ? C.goldDark : C.gold, { line: 2.2 }); if (!margin) { c.fillStyle = C.ink; for (let k = 1; k < 5; k++) gouge(c, s * mid[k][0], mid[k][1] + 2, 1.3, 5, 1.1); }
      }
      shape(c, [[-17, -8], [-21, -28], [-14, -47], [2, -53], [17, -45], [21, -27], [16, -8], [0, -2]], C.gold);
      if (margin) return;
      c.fillStyle = C.goldDark; for (let i = 0; i < 9; i++) gouge(c, 17 - i * .8, -16 - i * 3.4, 2.5 + i * .06, 13 - i * .5, 1.1); c.fillStyle = C.ink; for (let i = 0; i < 6; i++) gouge(c, 19 - i * .6, -14 - i * 3.6, 2.7, 6, .8);
      c.fillStyle = C.paper; gouge(c, -14, -30, -1.25, 17, 2.2, -2); gouge(c, -8, -38, -1, 12, 1.6);
      for (const s of [-1, 1]) { c.fillStyle = C.paper; c.beginPath(); c.ellipse(s * 8, -20, 5.5, 5, 0, 0, TAU); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.rect(s * 8 - 4, -21.500, 8, 3); c.fill(); }
      c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -9, 3, 3.5, 0, 0, TAU); c.stroke();
    }, 9);
    c.restore();
  }
  function den(c) {
    shape(c, [[-46, 8], [-40, -14], [-26, -23], [0, -20], [26, -24], [41, -13], [46, 8], [20, 13], [-20, 13]], '#0b1c27', { line: 4, stroke: '#1f4a58' });
    c.fillStyle = C.paper; for (let i = 0; i < 7; i++) gouge(c, -44 + i * 14, -17 - (i % 2) * 5 + Math.abs(i - 3) * 3, -1.2 + i * .35, 9, 1.4);
  }

  // ---- What hurts: crimson, all points and teeth ------------------------------------------
  function jelly(c, t = 0, ph = 0) {
    if (ready('jelly')) { // the bell opens and shuts; the stingers trail behind the beat
      const p = Math.sin(t * 2.6 + ph); c.save(); c.scale(1 + p * .07, 1 - p * .06); bend(c, IMG.jelly, -40, -36, 80, 126, 40, u => u < .3 ? 0 : Math.sin(t * 2.3 + ph - u * 6) * 8 * (u - .3), true); c.restore(); return;
    }
    const p = Math.sin(t * 2.6 + ph), w = 33 + p * 5, hh = 29 - p * 4;
    figure(c, () => {
      for (let i = -1; i <= 1; i++) { // three zigzag stingers, thick at the bell and sharp at the tip
        const pts = [], back = []; for (let k = 0; k < 6; k++) { const x = i * 19 + (k % 2 ? 7 : -6) + Math.sin(t * 2 + k * .7 + ph) * 3 * k * .4, y = 8 + k * (i ? 11 : 14), e = 5 - k * .95; pts.push([x - e, y]); back.unshift([x + e, y + 2]); }
        shape(c, pts.concat(back), i ? C.dangerDark : C.danger, { smooth: false, line: margin ? 4 : 2 });
      }
      const rim = []; for (let i = 0; i <= 10; i++) rim.push([w - i * w / 5, i % 2 ? 17 : 5]); // a saw edge
      shape(c, [[-w, 4], [-w * .96, -hh * .45], [-w * .5, -hh * .95], [0, -hh * 1.08], [w * .5, -hh * .95], [w * .96, -hh * .45], ...rim], C.danger, { smooth: false });
      c.fillStyle = C.paper; for (let i = -2; i <= 2; i++) gouge(c, i * w * .3, -hh * (.82 - Math.abs(i) * .13), Math.PI / 2 + i * -.24, hh * .72, 2.1);
      c.fillStyle = C.dangerDark; for (let i = -2; i < 2; i++) gouge(c, (i + .5) * w * .32, -hh * .3, Math.PI / 2 - (i + .5) * .2, hh * .7, 1.6);
    }, 10);
  }
  // out: how far the head is from the hole; mouth 0..1; it looks along +x
  function moray(c, t, out, mouth, warn) {
    c.save();
    shape(c, [[-34, -8], [-28, -30], [-10, -39], [6, -33], [14, -16], [16, 4], [11, 25], [-4, 38], [-24, 32], [-35, 12]], '#081820', { line: 4, stroke: C.ink }); c.fillStyle = C.paper; for (let i = 0; i < 9; i++) { const q = 1.9 + i * .3; gouge(c, -9 + Math.cos(q) * 30, Math.sin(q) * 41, q, 9, 2); }
    c.beginPath(); c.rect(-10, -80, 420, 160); c.clip();
    const x = out, wv = u => Math.sin(u * .045 - t * 9) * 5 * Math.min(1, (x - u) / 60) * (out > 40 ? 1 : .3);
    if (ready('moray')) bend(c, IMG.moray, x + 34 - 208, -32, 208, 56, 26, u => wv(Math.max(0, x + 34 - 208 + u * 208)) * .7 * (1 - u));
    else figure(c, () => {
      const top = [], bot = [], fin = [];
      for (let u = -30; u <= x - 14; u += 14) { top.push([u, -17 + wv(u)]); bot.unshift([u, 17 + wv(u)]); fin.push([u, -17 + wv(u)], [u + 7, -28 + wv(u)]); }
      if (top.length > 1) {
        shape(c, [...fin, [x - 16, -14], [x - 16, 0], [-30, 0]], C.dangerDark, { smooth: false });
        shape(c, [...top, ...bot], C.danger, { smooth: false });
        c.fillStyle = C.paper; for (let u = 0; u < x - 26; u += 17) { gouge(c, u, 10 + wv(u), -.25, 13, 2); gouge(c, u + 6, -6 + wv(u), .35, 9, 1.7); }
      }
      const m = mouth * 17;
      shape(c, [[x - 26, -4], [x - 22, 17], [x - 4, 16 + m], [x + 25, 9 + m], [x + 20, 4 + m * .8], [x - 6, 3]], C.dangerDark, { smooth: false });
      shape(c, [[x - 28, 6], [x - 25, -18], [x - 8, -24], [x + 14, -17 - m * .3], [x + 32, -5 - m * .5], [x + 27, 2 - m * .4], [x - 5, 4]], C.danger, { smooth: false });
      if (margin) return;
      c.fillStyle = C.paper;
      for (let i = 0; i < 5; i++) { const q = x + 1 + i * 6; c.beginPath(); c.moveTo(q, 1 - m * .32); c.lineTo(q + 5, 1 - m * .36); c.lineTo(q + 3, 8 - m * .3); c.fill(); if (mouth > .2) { c.beginPath(); c.moveTo(q - 2, 5 + m * .85); c.lineTo(q + 3, 5 + m * .85); c.lineTo(q, -2 + m * .8); c.fill(); } }
      c.beginPath(); c.moveTo(x - 6, -14); c.lineTo(x + 9, -10); c.lineTo(x - 2, -5); c.fill(); c.fillStyle = C.ink; c.fillRect(x + 1, -11, 3, 4);
      c.fillStyle = C.paper; gouge(c, x - 23, -8, -.3, 13, 1.9);
    }, 10);
    c.restore();
    if (warn > 0) { // a burst of red teeth: get out of the way
      c.save(); c.translate(48, -48); const s = 1 + Math.sin(warn * 26) * .12; c.scale(s, s);
      const b = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 13 : 25, a = i / 16 * TAU; b.push([Math.cos(a) * r, Math.sin(a) * r]); }
      figure(c, () => shape(c, b, C.danger, { smooth: false }), 9);
      c.fillStyle = C.paper; c.beginPath(); c.moveTo(-4, -13); c.lineTo(4, -13); c.lineTo(2, 3); c.lineTo(-2, 3); c.fill(); c.beginPath(); c.moveTo(0, 5); c.lineTo(4, 9); c.lineTo(0, 13); c.lineTo(-4, 9); c.fill(); c.restore();
    }
  }
  function ghostNet(c, w, hh, t, torn = 0, pull = 0) { // from its top left corner
    const sw = (u, v) => [u * w + Math.sin(t * 1.1 + v * 3 + u) * 6 * v + (torn ? (u - .5) * 40 * v : 0), v * hh * (1 + pull * .1 * Math.sin(t * 30))];
    const mesh = () => {
      c.beginPath(); const N = 6, M = 6;
      for (let i = -M; i <= N; i++) { let on = false; for (let k = 0; k <= M; k++) { const u = (i + k) / N, p = sw(Math.max(0, Math.min(1, u)), k / M); if (u < 0 || u > 1 || (torn && Math.abs(u - .5) < .2)) { on = false; continue; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } }
      for (let i = 0; i <= N + M; i++) { let on = false; for (let k = 0; k <= M; k++) { const u = (i - k) / N, p = sw(Math.max(0, Math.min(1, u)), k / M); if (u < 0 || u > 1 || (torn && Math.abs(u - .5) < .2)) { on = false; continue; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } }
      c.stroke();
    };
    c.save(); c.globalAlpha = torn ? .45 : 1; c.lineJoin = 'miter';
    c.strokeStyle = C.paper; c.lineWidth = 7; mesh(); c.strokeStyle = C.danger; c.lineWidth = 3.4; mesh();
    figure(c, () => {
      shape(c, [[-8, -5], [w * .5, 1], [w + 8, -6], [w + 8, 3], [w * .5, 9], [-8, 4]], C.dangerDark, { smooth: false, line: 2 });
      for (let i = 0; i < 4; i++) { const x = (i + .5) * w / 4; shape(c, [[x - 10, -3], [x - 5, -12], [x + 7, -11], [x + 11, 0], [x + 3, 9], [x - 8, 7]], C.danger, { smooth: false, line: 2 }); }
      for (let i = 0; i < 7; i++) { const p = sw((i + .5) / 7, 1); shape(c, [[p[0] - 6, p[1] - 4], [p[0] + 6, p[1] - 4], [p[0] + (i % 2 ? 4 : -4), p[1] + 15]], C.danger, { smooth: false, line: 2 }); }
    }, 8);
    c.restore();
  }

  // ---- Home: the float and the big net under it --------------------------------------------
  function taewak(c, t, fill = 0) {
    c.save(); c.rotate(Math.sin(t * 1.3) * .06);
    const nh = 26 + fill * 34, bag = [[-25, 14], [25, 14], [31, 14 + nh * .6], [16, 16 + nh], [-15, 17 + nh], [-31, 14 + nh * .6]];
    figure(c, () => {
      shape(c, bag, C.deep, { line: 2.5 });
      if (!margin) {
        c.save(); poly(c, bag, true); c.clip(); c.fillStyle = C.gold;
        for (let i = 0; i < fill * 22; i++) { c.beginPath(); c.ellipse(-20 + h(i + 40) * 40, 10 + nh - Math.floor(i / 5) * 9 - h(i) * 4, 7, 5, h(i) * 3, 0, TAU); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke(); }
        c.strokeStyle = C.paper; c.lineWidth = 1.4; c.beginPath(); for (let i = -9; i < 10; i++) { c.moveTo(i * 9 - 40, 10); c.lineTo(i * 9 + 40, 90); c.moveTo(i * 9 + 40, 10); c.lineTo(i * 9 - 40, 90); } c.stroke(); c.restore();
      }
      shape(c, [[-36, 13], [36, 13], [36, 19], [-36, 19]], C.paperDim, { smooth: false, line: 2 });
      shape(c, [[-33, 8], [-30, -12], [-16, -25], [6, -27], [26, -17], [34, 3], [25, 16], [-22, 17]], C.hero);
      c.fillStyle = C.paper; for (let i = 0; i < 5; i++) gouge(c, -25 + i * 8, -3 - i * 3, -.9 + i * .16, 15 - i, 2.2);
      c.fillStyle = C.heroDark; for (let i = 0; i < 5; i++) gouge(c, 4 + i * 5, 12 - i, -.6, 13, 1.8);
    });
    c.restore();
  }

  // ---- The place ----------------------------------------------------------------------------
  // A rock is cut once into its own picture. The light is from the upper left: cuts there are cream.
  function rock(rx, ry, seed, tone = '#0f2c3b', cut = '#3f8d90', k = 2, lit = '#235868') {
    // the drawn block; stone() lays the printed boulder over it when that has loaded
    const P = 34, W = rx * 2 + P * 2, H = ry * 2 + P * 2, n = Math.max(13, Math.round((rx + ry) / 13)), pts = [];
    for (let i = 0; i < n; i++) { // a block with knocked-off corners: flat facets, a few deep notches
      const a = (i + (h(seed + i) - .5) * .7) / n * TAU, ca = Math.cos(a), sa = Math.sin(a), q = Math.cbrt(Math.abs(ca) ** 3 + Math.abs(sa) ** 3), r = (.96 + h(seed * 3 + i) * .12) / q; pts.push([ca * rx * r, sa * ry * r]);
    }
    const s = sprite(W, H, k, c => {
      c.translate(W / 2, H / 2);
      c.save(); c.translate(-3, -3); shape(c, pts, C.paperDim, { smooth: false, line: 2, stroke: C.paperDim }); c.restore();
      shape(c, pts, tone, { smooth: false, line: 3 });
      c.save(); poly(c, pts); c.clip();
      // the lit planes: the top face, and the slabs under it stepping down to the right
      const M = 7, edge = []; for (let i = 0; i <= M; i++) edge.push([-rx * 1.1 + i / M * rx * 2.2, -ry * (.12 + .3 * h(seed + i * 19)) + (i % 2 ? ry * .26 : 0) - i / M * ry * .22]);
      c.fillStyle = lit; c.beginPath(); c.moveTo(-rx * 1.2, -ry * 1.3); edge.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(rx * 1.2, -ry * 1.3); c.fill();
      c.fillStyle = '#17414f'; c.beginPath(); c.moveTo(-rx * 1.2, edge[0][1]); edge.slice(0, 5).forEach(p => c.lineTo(p[0], p[1])); c.lineTo(rx * .02, ry * .35); c.lineTo(-rx * .35, ry * .22); c.lineTo(-rx * .55, ry * .7); c.lineTo(-rx * 1.2, ry * .8); c.fill();
      c.strokeStyle = C.ink; c.lineWidth = 2.6; c.beginPath(); edge.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.lineWidth = 3; for (let i = 1; i < M; i++) if (h(seed + i * 23) > .3) { const p = edge[i], d = ry * (.45 + h(seed + i) * .6); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 9, p[1] + d * .4); c.lineTo(p[0] - 3, p[1] + d * .62); c.lineTo(p[0] + 7, p[1] + d); c.stroke(); c.fillStyle = cut; gouge(c, p[0] + 4, p[1] + 6, 1.35, d * .5, 1.8); }
      const line = x => { const u = (x / rx / 1.1 + 1) / 2 * M, i = Math.max(0, Math.min(M - 1, u | 0)); return edge[i][1] + (edge[i + 1][1] - edge[i][1]) * (u - i); };
      const N = Math.round(rx * ry / 105);
      for (let i = 0; i < N; i++) {
        const x = (h(seed + i * 7) * 2 - 1) * rx, y = (h(seed + i * 11) * 2 - 1) * ry, top = y < line(x), q = h(seed + i * 13), left = x < -rx * .2;
        if (!top && q > (left ? .6 : .34)) continue;
        c.fillStyle = top ? (q > .42 ? C.paper : cut) : left ? cut : '#1e5262';
        top ? gouge(c, x, y, -.12 + q * .3, 14 + q * 20, 1.5 + (1 - y / ry) * .7, 2) : gouge(c, x, y, 1.1 + q * .5, 16 + q * 20, 1.5, 2);
      }
      for (let i = 0; i < 5; i++) { // barnacles
        const x = (h(seed + i * 41) * 1.5 - .75) * rx, y = line(x) + 10 + h(seed + i * 43) * ry * .5, r = 4 + h(seed + i) * 3.5; c.fillStyle = C.paperDim; c.beginPath(); for (let j = 0; j < 7; j++) c.lineTo(x + Math.cos(j * .9) * r * (j % 2 ? 1 : .8), y + Math.sin(j * .9) * r * .85); c.closePath(); c.fill(); c.fillStyle = C.ink; gouge(c, x - r * .5, y, .2, r, r * .32);
      }
      c.restore();
      c.fillStyle = C.paper; // chips along the lit edge
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if (p[1] < ry * .1 && h(seed + i * 5) > .2) gouge(c, p[0] * .96, p[1] * .93, Math.atan2(q[1] - p[1], q[0] - p[0]), Math.hypot(q[0] - p[0], q[1] - p[1]) * .85, 2.8); }
    });
    return { img: s, w: W, h: H };
  }
  function stone(c, r, i) { // r: {cx, cy, rx, ry, pic}
    if (!ready('rock')) { c.drawImage(r.pic.img, r.cx - r.pic.w / 2, r.cy - r.pic.h / 2, r.pic.w, r.pic.h); return; }
    c.save(); c.translate(r.cx, r.cy); if (i % 2) c.scale(-1, 1); c.drawImage(IMG.rock, -r.rx - 7, -r.ry - 7, r.rx * 2 + 14, r.ry * 2 + 14); c.restore();
  }
  function ridge(c, v, floor) { // far cliffs behind everything, moving a third as fast
    if (!ready('ridge')) return; const w = 900, hh = 900 * IMG.ridge.naturalHeight / IMG.ridge.naturalWidth, y = floor + 60 - hh + (v.y + v.h - floor - 46) * .35; if (y > v.y + v.h) return;
    c.save(); c.globalAlpha = .5; const x0 = v.x * .65; for (let i = Math.floor((v.x - x0) / w); x0 + i * w < v.x + v.w; i++) { c.save(); c.translate(x0 + i * w, y); if (i & 1) { c.translate(w, 0); c.scale(-1, 1); } c.drawImage(IMG.ridge, 0, 0, w + 1, hh); c.restore(); } c.restore();
  }
  // The sea floor and the side walls: filled along a line, then cut.
  function bank(c, pts, close, seed, tone = '#0b2431') {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); close.forEach(p => c.lineTo(p[0], p[1])); c.closePath();
    c.fillStyle = tone; c.fill(); c.strokeStyle = C.paperDim; c.lineWidth = 5; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] - 1, p[1] - 2) : c.moveTo(p[0] - 1, p[1] - 2)); c.stroke();
    c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  }
  function kelp(c, x, y, len, t, seed, tone) { // a stalk with torn blades, bending with the water
    const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x + Math.sin(t * .9 + seed + u * 2.4) * 16 * u * u + (h(seed) - .5) * 30 * u, y - len * u]); }
    c.fillStyle = tone; c.strokeStyle = tone; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    for (let i = 1; i <= 6; i++) { const p = pts[i], s = i % 2 ? 1 : -1, a = -Math.PI / 2 + s * (1 - i * .08) + Math.sin(t + i + seed) * .12; gouge(c, p[0], p[1], a, 34 - i * 2, 9); gouge(c, p[0], p[1] + 5, a + s * .9, 25, 7); }
    c.fillStyle = 'rgba(239,227,200,.55)'; for (let i = 1; i < 6; i += 2) gouge(c, pts[i][0] - 1, pts[i][1], -Math.PI / 2 + .9, 17, 1.4);
  }
  function fish(c, t, tone) {
    const w = Math.sin(t * 7) * 3;
    c.fillStyle = tone; c.beginPath(); c.moveTo(18, 0); c.quadraticCurveTo(4, -11, -12, -1 + w * .3); c.lineTo(-23, -9 + w); c.lineTo(-19, w); c.lineTo(-23, 9 + w); c.lineTo(-12, 2 + w * .3); c.quadraticCurveTo(4, 10, 18, 0); c.fill();
    c.fillStyle = 'rgba(239,227,200,.5)'; gouge(c, 9, -3, Math.PI - .15, 17, 1.2); gouge(c, 7, 3, Math.PI + .1, 13, 1);
  }
  // Water: flat inks laid in steps with a hand-cut edge, scattered cuts, and slanting light.
  function water(c, v, t) {
    const S = 205;
    for (let i = Math.max(0, Math.floor(v.y / S) - 1); i * S < v.y + v.h + 40; i++) {
      c.fillStyle = WATER[Math.min(i, WATER.length - 1)]; const y0 = i * S;
      if (!i) { c.fillRect(v.x, Math.max(0, v.y), v.w, S + 20); continue; }
      c.beginPath(); c.moveTo(v.x - 40, y0 + S + 30);
      for (let x = Math.floor(v.x / 46) * 46 - 46; x <= v.x + v.w + 46; x += 46) { const k = Math.round(x / 46); c.lineTo(x, y0 + Math.sin(k * .7 + i * 2) * 13 + h(k + i * 91) * 11); c.lineTo(x + 38, y0 + Math.sin(k * .7 + i * 2 + .5) * 13 + 9); }
      c.lineTo(v.x + v.w + 60, y0 + S + 30); c.fill();
    }
    for (let gy = Math.max(0, Math.floor(v.y / 58)); gy * 58 < v.y + v.h; gy++) for (let gx = Math.floor(v.x / 118) - 1; gx * 118 < v.x + v.w; gx++) {
      const q = h(gx * 71 + gy * 997); if (q > .62) continue;
      c.fillStyle = q > .3 ? 'rgba(239,227,200,.13)' : 'rgba(10,30,42,.16)'; gouge(c, gx * 118 + q * 130, gy * 58 + h(gy + gx * 13) * 40, .04 + (q - .3) * .16, 38 + q * 60, 1.8, 3);
    }
    if (v.y < 760) for (let i = 0; i < 9; i++) { // light, cut as long wedges
      const x = i * 210 - 120 + Math.sin(t * .2 + i) * 18, L = 380 + h(i + 5) * 330, w = 16 + h(i) * 34;
      c.fillStyle = 'rgba(239,227,200,.13)'; c.beginPath(); c.moveTo(x, 4); c.lineTo(x + w, 4); c.lineTo(x + L * .5 + 4, L); c.fill();
    }
  }
  function sky(c, v, sun) { // sun 1..0: how much of the tide is left
    const top = v.y; if (top > 12) return;
    c.fillStyle = sun > .33 ? '#e6d7b4' : '#d9b98d'; c.fillRect(v.x, top, v.w, 20 - top);
    c.fillStyle = sun > .33 ? '#d3c195' : '#c39a72';
    for (let i = 0; i < 26; i++) gouge(c, v.x + ((i * 173 + h(i) * 90 - v.x * .1) % (v.w + 260) + v.w + 260) % (v.w + 260) - 130, -30 - h(i + 3) * 200, 0, 70 + h(i) * 130, 2.6);
    // far islands
    const px = v.x * .55; c.fillStyle = '#5d8a86';
    for (let k = -1; k < 4; k++) { const x = px + k * 620 + 90; c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 70, -28); c.lineTo(x + 130, -38); c.lineTo(x + 178, -74); c.lineTo(x + 232, -78); c.lineTo(x + 300, -36); c.lineTo(x + 400, -20); c.lineTo(x + 470, 6); c.fill(); c.save(); c.fillStyle = 'rgba(239,227,200,.6)'; for (let i = 0; i < 6; i++) gouge(c, x + 110 + i * 24, -30 - (i % 3) * 10, .9, 22, 2); c.restore(); }
  }
  function surface(c, v, t) {
    if (v.y > 60) return;
    const x0 = Math.floor(v.x / 40) * 40 - 40, yy = x => Math.sin(x * .013 + t * 1.2) * 4 + Math.sin(x * .031 - t * .9) * 2.5;
    c.fillStyle = WATER[0]; c.beginPath(); c.moveTo(x0, 22); for (let x = x0; x <= v.x + v.w + 40; x += 20) c.lineTo(x, yy(x)); c.lineTo(v.x + v.w + 40, 22); c.fill();
    c.strokeStyle = C.paper; c.lineWidth = 5; c.beginPath(); for (let x = x0; x <= v.x + v.w + 40; x += 20) c.lineTo(x, yy(x)); c.stroke();
    c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); for (let x = x0; x <= v.x + v.w + 40; x += 20) c.lineTo(x, yy(x) - 4); c.stroke();
    c.fillStyle = C.paper; for (let x = x0; x < v.x + v.w + 40; x += 40) { const k = Math.round(x / 40); gouge(c, x + h(k) * 20, 13 + yy(x) + h(k + 3) * 14, .06, 24 + h(k + 7) * 24, 2.2, 3); }
  }
  // A stream is the grain of the block: rows of cuts that run the way the water runs.
  function stream(c, s, v, t) {
    const n = s.x.length, at = q => { const f = Math.max(0, Math.min(n - 1.001, q / s.gap)), i = f | 0, u = f - i; return [s.x[i] + (s.x[i + 1] - s.x[i]) * u, s.y[i] + (s.y[i + 1] - s.y[i]) * u, s.tx[i], s.ty[i]]; };
    const see = (x, y, m) => x > v.x - m && x < v.x + v.w + m && y > v.y - m && y < v.y + v.h + m;
    c.fillStyle = 'rgba(160,214,200,.17)'; c.beginPath();
    for (let i = 0; i < n; i += 2) c.lineTo(s.x[i] - s.ty[i] * s.w * .92, s.y[i] + s.tx[i] * s.w * .92); for (let i = n - 1; i >= 0; i -= 2) c.lineTo(s.x[i] + s.ty[i] * s.w * .92, s.y[i] - s.tx[i] * s.w * .92); c.fill();
    const L = s.len;
    for (let r = -3; r <= 3; r++) {
      const off = r / 3.6 * s.w, sp = s.v * (1 - r * r / 22) * .85, step = 132, m = Math.ceil(L / step);
      for (let k = 0; k < m; k++) {
        const q = ((k * step + r * 47 + h(k * 9 + r) * 40 + t * sp) % L + L) % L, a = at(q); if (!see(a[0], a[1], 120)) continue;
        const len = 62 + h(k + r * 31) * 46, fade = Math.min(1, q / 120, (L - q) / 120); if (fade <= .05) continue;
        c.fillStyle = r % 2 ? `rgba(239,227,200,${(.86 * fade).toFixed(2)})` : `rgba(168,220,206,${(.8 * fade).toFixed(2)})`;
        const w = (r % 2 ? 2.7 : 3.8), U = [], D = [];
        for (let j = 0; j <= 5; j++) { const g = at(q - len * j / 5), e = w * (j ? 1 - j / 5 : 0) + (j === 1 ? .8 : 0); U.push([g[0] - g[3] * (off + e), g[1] + g[2] * (off + e)]); D.unshift([g[0] - g[3] * (off - e), g[1] + g[2] * (off - e)]); }
        c.beginPath(); for (const p of U) c.lineTo(p[0], p[1]); for (const p of D) c.lineTo(p[0], p[1]); c.fill();
      }
    }
  }
  function bubble(c, r) { c.strokeStyle = C.paper; c.lineWidth = Math.max(1.4, r * .22); c.beginPath(); c.ellipse(0, 0, r, r * .92, .3, .5, 5.6); c.stroke(); c.fillStyle = C.paper; gouge(c, -r * .5, -r * .2, -1, r * .7, r * .13); }

  // Paper: fibres and pinholes where the ink did not take.
  let grainTile;
  function grain() {
    if (grainTile) return grainTile;
    grainTile = sprite(320, 320, 1, c => {
      for (let i = 0; i < 2600; i++) { const q = h(i * 3); c.fillStyle = q > .5 ? `rgba(239,227,200,${(.05 + h(i) * .13).toFixed(2)})` : `rgba(8,20,28,${(.04 + h(i) * .1).toFixed(2)})`; c.fillRect(h(i + 1e4) * 320, h(i + 2e4) * 320, 1 + h(i + 5) * 1.6, 1 + h(i + 6)); }
      for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(239,227,200,.09)'; gouge(c, h(i + 700) * 290, h(i + 800) * 310, h(i) * 3, 16 + h(i + 1) * 20, .8, 3); }
    });
    return grainTile;
  }

  // ---- Lettering and icons --------------------------------------------------------------------
  function title(text, size) { // letters cut from the block, then scored by the gouge
    const font = `900 ${size}px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif`;
    const m = document.createElement('canvas').getContext('2d'); m.font = font; const w = Math.ceil(m.measureText(text).width) + size * .3, hh = Math.ceil(size * 1.3);
    const cut = sprite(w, hh, 2, c => {
      c.font = font; c.textBaseline = 'middle'; c.lineJoin = 'miter'; c.fillStyle = c.strokeStyle = C.ink; c.lineWidth = size * .06; c.strokeText(text, size * .13, hh / 2); c.fillText(text, size * .13, hh / 2);
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = C.paper;
      for (let i = 0; i < w * hh / 420; i++) { const x = h(i + 50) * w, y = h(i + 90) * hh; if (h(i) > .3 + .5 * (x / w * .4 + y / hh * .6)) gouge(c, x, y, -.62 + h(i + 5) * .16, size * (.1 + h(i + 2) * .16), size * .011); }
    });
    return sprite(w, hh, 2, c => { c.save(); c.scale(.5, .5); c.globalCompositeOperation = 'source-over'; c.drawImage(cut, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = C.hero; c.fillRect(0, 0, w * 2, hh * 2); c.restore(); c.globalCompositeOperation = 'source-over'; c.drawImage(cut, -size * .025, -size * .025, w, hh); });
  }
  const svg = (body, box = 32) => `<svg viewBox="0 0 ${box} ${box}" width="30" height="30" aria-hidden="true" fill="${C.ink}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="miter">${body}</svg>`;
  const ICON = {
    sound: svg('<path d="M4 12l6-1 8-7 1 24-8-7-7 0z"/><path d="M23 11q4 5 0 11M27 7q7 9 0 18" fill="none" stroke-width="2.6"/>'),
    mute: svg('<path d="M4 12l6-1 8-7 1 24-8-7-7 0z"/><path d="M22 12l8 9M30 11l-8 10" fill="none" stroke-width="3"/>'),
    pause: svg('<path d="M8 5l6-1 0 24-7 0zM19 4l6 1 0 23-7 0z"/>'),
    play: svg('<path d="M8 4l19 12-19 12z"/>'),
    drop: svg('<path d="M8 4h16l-2 5 4 7-8 4-8-1-4-4 4-6z" /><path d="M16 21v8M11 25l5 5 5-5" fill="none" stroke-width="3"/>'),
  };
  return { C, WATER, h, TAU, gouge, shape, poly, figure, sprite, diver, sora, abalone, octopus, den, jelly, moray, ghostNet, taewak, rock, stone, ridge, IMG, bank, kelp, fish, water, sky, surface, stream, bubble, grain, title, ICON };
})();
