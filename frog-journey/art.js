// PROTOTYPE - NOT FOR PRODUCTION
// Every figure in the game, painted in code: storybook watercolour with a warm ink line.
// A figure is drawn facing right in its own units (radius 1, feet near y = 0.8); the caller
// scales, flips and tilts. `o` carries its mood: { t, scared, angry, run, open }.
'use strict';
window.ART = (() => {
  const INK = '#3d2b2b', TAU = Math.PI * 2;
  let g; // the canvas being painted on

  // ---- Brushes ---------------------------------------------------------------------------
  function shape(fill, path, line = 0.07, ink = INK) {
    g.beginPath(); path(g);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (line) { g.lineWidth = line; g.strokeStyle = ink; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  }
  const oval = (x, y, a, b, r = 0) => c => c.ellipse(x, y, a, b, r, 0, TAU);
  const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  function line(w, color, path) { g.beginPath(); path(g); g.lineWidth = w; g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
  function wash(color, x, y, a, b, alpha = 0.35, r = 0) { // a second layer of paint
    g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); g.restore();
  }
  function limb(w, color, path) { line(w + 0.12, INK, path); line(w, color, path); }
  function eye(x, y, s, o, brow = 1) {
    shape('#fffdf2', oval(x, y, s, s * (o.scared ? 1.15 : 1)), 0.05);
    const p = o.scared ? 0.35 : 0.58;
    g.fillStyle = '#2a1c1f'; g.beginPath(); g.arc(x + s * 0.22, y + (o.scared ? 0 : s * 0.08), s * p, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 0.4, y - s * 0.22, s * 0.2, 0, TAU); g.fill();
    if (o.angry && !o.scared) line(0.1, INK, c => { c.moveTo(x - s * 1.1 * brow, y - s * 1.35); c.lineTo(x + s * 1.1 * brow, y - s * 0.55); });
  }
  function sweat(x, y, o) {
    if (!o.scared) return;
    const k = (o.t * 2) % 1;
    shape('#9fe0f5', c => { c.moveTo(x, y - 0.22 + k * 0.3); c.quadraticCurveTo(x + 0.17, y + 0.08 + k * 0.3, x, y + 0.12 + k * 0.3); c.quadraticCurveTo(x - 0.17, y + 0.08 + k * 0.3, x, y - 0.22 + k * 0.3); }, 0.04);
  }
  function wing(x, y, a, b, r, color = 'rgba(214,240,246,.82)') { shape(color, oval(x + Math.cos(r) * a * 0.9, y + Math.sin(r) * a * 0.9, a, b, r), 0.05); }

  // ---- The hero ------------------------------------------------------------------------------
  // o.belly swells with a meal, o.hop 0..1 is the jump, o.journey adds what the trip gave it.
  function frog(o) {
    const b = o.belly || 0, hop = o.hop || 0, open = o.open || 0, trip = o.journey || 0;
    const green = '#7cba4a', dark = '#4f8d38', light = '#f6efc0';
    const st = hop * 0.35;
    for (const s of [-1, 1]) { // back legs, stretching as it jumps
      shape(dark, oval(s * (0.78 + st * 0.2), 0.42 + st * 0.5, 0.42, 0.3 + st * 0.4, s * 0.5));
      shape(green, c => { const x = s * (0.98 + st * 0.2), y = 0.72 + st * 0.9; c.moveTo(x - s * 0.3, y - 0.1); c.quadraticCurveTo(x + s * 0.2, y - 0.16, x + s * 0.34, y + 0.04); c.quadraticCurveTo(x, y + 0.16, x - s * 0.3, y + 0.1); c.closePath(); }, 0.06);
    }
    if (trip > 0) { // a red bundle on a stick
      line(0.13, INK, c => { c.moveTo(-0.3, 0.3); c.lineTo(-1.35, -0.95); }); line(0.07, '#b98446', c => { c.moveTo(-0.3, 0.3); c.lineTo(-1.35, -0.95); });
      shape('#dd5340', c => { c.moveTo(-1.3, -0.95); c.bezierCurveTo(-1.95, -0.75, -1.85, -0.05, -1.35, -0.1); c.bezierCurveTo(-0.85, -0.1, -0.85, -0.7, -1.3, -0.95); }, 0.07);
      shape('#dd5340', poly(-1.3, -0.93, -1.6, -1.2, -1.36, -1.12, -1.1, -1.25), 0.06);
      for (const [x, y] of [[-1.5, -0.55], [-1.2, -0.4], [-1.45, -0.28]]) { g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x, y, 0.06, 0, TAU); g.fill(); }
    }
    shape(green, c => { c.moveTo(-0.95 - b * 0.35, 0.2); c.bezierCurveTo(-1.05 - b * 0.4, 0.95 + b * 0.2, 1.05 + b * 0.4, 0.95 + b * 0.2, 0.95 + b * 0.35, 0.2); c.bezierCurveTo(0.98, -0.75, -0.98, -0.75, -0.95 - b * 0.35, 0.2); }, 0.08);
    wash('#b7dd6c', -0.25, -0.22, 0.5, 0.24, 0.65); wash('#3f7a3a', 0, 0.72, 0.75, 0.14, 0.3);
    shape(light, oval(0.06, 0.44, 0.6 + b * 0.42, 0.34 + b * 0.24), 0);
    wash('#e3bf77', 0.06, 0.62, 0.5 + b * 0.3, 0.14, 0.4);
    for (const s of [-1, 1]) { // hands
      limb(0.17, green, c => { c.moveTo(s * 0.62, 0.38); c.quadraticCurveTo(s * (0.8 + b * 0.3), 0.62, s * (0.52 + b * 0.15), 0.8 + st * 0.4); });
      for (const d of [-0.12, 0, 0.12]) { g.fillStyle = green; g.beginPath(); g.arc(s * (0.52 + b * 0.15) + d, 0.86 + st * 0.4, 0.075, 0, TAU); g.fill(); }
    }
    for (const s of [-1, 1]) { shape(green, oval(0.05 + s * 0.46, -0.58, 0.34, 0.33), 0.08); eye(0.08 + s * 0.46, -0.6, 0.23, o); }
    wash('#f0807a', -0.62, 0.05, 0.17, 0.1, 0.65); wash('#f0807a', 0.76, 0.05, 0.17, 0.1, 0.65);
    if (open > 0.02) shape('#8f2f3a', oval(0.12, 0.04, 0.42, 0.06 + open * 0.3), 0.07);
    else line(0.075, INK, c => { c.moveTo(-0.42, -0.06); c.quadraticCurveTo(0.12, o.scared ? -0.08 : 0.3, 0.66, -0.06); });
    if (trip > 1) { g.save(); g.translate(0, -0.13); hats[Math.min(trip, 8)](); g.restore(); }
    sweat(1.05, -0.75, o);
  }

  const brim = (color, w = 1, y = -0.8) => shape(color, oval(0.05, y, w, 0.2), 0.07);
  const crown = (color, h = 0.55, w = 0.5, y = -0.82) => shape(color, c => { c.moveTo(0.05 - w, y); c.quadraticCurveTo(0.05 - w * 0.95, y - h * 1.25, 0.05, y - h); c.quadraticCurveTo(0.05 + w * 0.95, y - h * 1.25, 0.05 + w, y); c.quadraticCurveTo(0.05, y + 0.14, 0.05 - w, y); }, 0.07);
  const hats = { // what each stop of the trip put on its head
    2() { shape('#e2b863', c => { c.moveTo(-0.95, -0.78); c.quadraticCurveTo(-0.2, -1.05, 0.05, -1.62); c.quadraticCurveTo(0.35, -1.05, 1.08, -0.78); c.quadraticCurveTo(0.05, -0.56, -0.95, -0.78); }, 0.08);
      line(0.045, '#a97832', c => { c.moveTo(0.05, -1.55); c.lineTo(-0.5, -0.76); c.moveTo(0.05, -1.55); c.lineTo(0.06, -0.7); c.moveTo(0.05, -1.55); c.lineTo(0.62, -0.76); c.moveTo(-0.36, -1.02); c.quadraticCurveTo(0.08, -0.92, 0.5, -1.02); }); },
    3() { brim('#4f7a4a', 0.8); crown('#5f8f55', 0.6, 0.5); line(0.12, '#c8452f', c => { c.moveTo(-0.42, -0.9); c.quadraticCurveTo(0.05, -0.78, 0.52, -0.9); }); shape('#fff2d2', c => { c.moveTo(0.42, -0.92); c.quadraticCurveTo(0.5, -1.55, 0.85, -1.72); c.quadraticCurveTo(0.85, -1.2, 0.42, -0.92); }, 0.05); },
    4() { brim('#d9b67a', 1.02); crown('#e6cb95', 0.58, 0.54); line(0.12, '#7d5636', c => { c.moveTo(-0.46, -0.9); c.quadraticCurveTo(0.05, -0.77, 0.56, -0.9); }); },
    5() { line(0.13, INK, c => { c.moveTo(-0.78, -0.2); c.quadraticCurveTo(-1.02, -0.9, -0.8, -1.55); }); line(0.08, '#f2913d', c => { c.moveTo(-0.78, -0.2); c.quadraticCurveTo(-1.02, -0.9, -0.8, -1.55); });
      g.globalAlpha *= 0.8; shape('rgba(170,226,240,.4)', c => c.roundRect(-0.76, -0.84, 1.7, 0.72, 0.3), 0); g.globalAlpha /= 0.8; line(0.13, INK, c => c.roundRect(-0.76, -0.84, 1.7, 0.72, 0.3)); line(0.07, '#f2913d', c => c.roundRect(-0.76, -0.84, 1.7, 0.72, 0.3)); },
    6() { shape('#e8b44c', c => { c.moveTo(-1.35, -0.98); c.quadraticCurveTo(-1.1, -0.52, 0.05, -0.56); c.quadraticCurveTo(1.2, -0.52, 1.45, -0.98); c.quadraticCurveTo(0.7, -0.78, 0.05, -0.8); c.quadraticCurveTo(-0.6, -0.78, -1.35, -0.98); }, 0.07); crown('#f0c564', 0.85, 0.4, -0.76); line(0.1, '#c8452f', c => { c.moveTo(-0.33, -0.95); c.quadraticCurveTo(0.05, -0.84, 0.43, -0.95); }); line(0.05, '#3f8f7a', c => { c.moveTo(-0.3, -1.1); c.quadraticCurveTo(0.05, -0.99, 0.4, -1.1); });
      for (const x of [-1.05, -0.65, 0.75, 1.15]) { g.fillStyle = '#c8452f'; g.beginPath(); g.arc(x, -0.74, 0.055, 0, TAU); g.fill(); } },
    7() { for (const [x, r, c] of [[-0.62, -0.9, '#4f9a4a'], [-0.36, -0.45, '#6fb344'], [-0.08, -0.12, '#4f9a4a'], [0.2, 0.15, '#6fb344'], [0.48, 0.5, '#4f9a4a'], [0.74, 0.95, '#6fb344']]) { g.save(); g.translate(x, -0.8); g.rotate(r); shape(c, c2 => { c2.moveTo(0, 0.08); c2.quadraticCurveTo(-0.26, -0.2, 0, -0.56); c2.quadraticCurveTo(0.26, -0.2, 0, 0.08); }, 0.05); line(0.03, '#2f6a34', c2 => { c2.moveTo(0, 0); c2.lineTo(0, -0.42); }); g.restore(); }
      for (let i = 0; i < 5; i++) shape('#f0567a', oval(0.42 + Math.cos(i * 1.257) * 0.16, -0.92 + Math.sin(i * 1.257) * 0.16, 0.14, 0.11, i * 1.257), 0.035); shape('#ffd45c', oval(0.42, -0.92, 0.09, 0.09), 0.03); },
    8() { crown('#d8473a', 0.7, 0.62, -0.84); line(0.26, INK, c => { c.moveTo(-0.56, -0.86); c.quadraticCurveTo(0.05, -0.74, 0.68, -0.86); }); line(0.18, '#fff6e6', c => { c.moveTo(-0.56, -0.86); c.quadraticCurveTo(0.05, -0.74, 0.68, -0.86); }); shape('#fff6e6', oval(0.05, -1.62, 0.18, 0.18), 0.06); },
  };

  // ---- What it eats ---------------------------------------------------------------------------
  const bugs = {
    gnat(o) {
      const f = Math.sin(o.t * 50) * 0.35;
      wing(-0.1, -0.25, 0.62, 0.26, -2.2 + f); wing(0.1, -0.25, 0.62, 0.26, -1.2 - f);
      line(0.09, INK, c => { c.moveTo(-0.6, 0.2); c.quadraticCurveTo(-1.2, 0.1, -1.6, -0.35); c.moveTo(-0.6, 0.2); c.quadraticCurveTo(-1.2, 0.35, -1.7, 0.2); });
      shape('#d99a4e', oval(-0.15, 0.12, 0.62, 0.27, -0.1), 0.1); shape('#a9683a', oval(0.5, 0.02, 0.3, 0.3), 0.1); eye(0.6, -0.04, 0.17, o);
    },
    beetle(o) { // a diving beetle, rowing
      const k = Math.sin(o.t * 9) * 0.35;
      for (const s of [-1, 1]) for (const x of [-0.35, 0.1]) line(0.13, INK, c => { c.moveTo(x, s * 0.45); c.lineTo(x - 0.25 + k * s, s * 0.92); c.lineTo(x - 0.6 + k * s, s * 1.05); });
      shape('#4b6b4a', oval(-0.12, 0, 0.88, 0.62)); shape('#e8c35a', oval(-0.12, 0, 0.88, 0.62), 0.05); shape('#456a55', oval(-0.12, 0, 0.74, 0.5), 0.05);
      line(0.05, '#22372d', c => { c.moveTo(-0.85, 0); c.lineTo(0.5, 0); }); wash('#c6ecd0', -0.25, -0.24, 0.36, 0.1, 0.7, -0.1);
      shape('#33483c', c => { c.arc(0.55, 0, 0.42, -1.35, 1.35); c.closePath(); }); eye(0.75, -0.2, 0.13, o); eye(0.75, 0.2, 0.13, o);
    },
    dragonfly(o) {
      const f = Math.sin(o.t * 45) * 0.16;
      wing(0.15, -0.15, 0.72, 0.17, -1.95 + f); wing(0.3, -0.15, 0.72, 0.17, -1.2 - f);
      line(0.3, INK, c => { c.moveTo(0.1, 0.05); c.quadraticCurveTo(-0.7, 0, -1.45, 0.24); }); line(0.2, '#e0502f', c => { c.moveTo(0.1, 0.05); c.quadraticCurveTo(-0.7, 0, -1.45, 0.24); });
      line(0.05, '#8d2a1c', c => { for (const x of [-0.35, -0.7, -1.05]) { c.moveTo(x, -0.05); c.lineTo(x - 0.03, 0.18); } });
      wing(0.15, 0.1, 0.7, 0.16, 2.0 - f, 'rgba(255,226,196,.8)'); wing(0.32, 0.1, 0.7, 0.16, 1.25 + f, 'rgba(255,226,196,.8)');
      shape('#e8683c', oval(0.3, 0.02, 0.34, 0.25)); shape('#c23a28', oval(0.74, -0.02, 0.27, 0.27)); eye(0.84, -0.1, 0.17, o);
    },
    strider(o) {
      const k = Math.sin(o.t * 6) * 0.2;
      for (const s of [-1, 1]) for (const [x, d] of [[0.3, 0.9 + k], [-0.1, -0.7 - k], [-0.4, -1.3]]) line(0.1, INK, c => { c.moveTo(x, 0); c.quadraticCurveTo(x + d * 0.4, s * 0.55 - 0.5, x + d, s * 0.95); });
      shape('#7d6a52', oval(0, 0, 0.95, 0.24), 0.1); wash('#dcc79b', 0, -0.06, 0.6, 0.07, 0.8); shape('#5b4636', oval(0.85, 0, 0.24, 0.22), 0.08); eye(0.92, -0.08, 0.15, o);
    },
    minnow(o) {
      const k = Math.sin(o.t * 12) * 0.25;
      shape('#5fa3a3', poly(-0.7, 0, -1.35, -0.45 + k, -1.12, k, -1.35, 0.45 + k));
      shape('#cfe6df', c => { c.moveTo(1.1, 0); c.quadraticCurveTo(0.2, -0.75, -0.85, 0); c.quadraticCurveTo(0.2, 0.7, 1.1, 0); });
      wash('#3f8f99', 0.05, -0.2, 0.65, 0.13, 0.75); wash('#f59b6b', 0.1, 0.16, 0.6, 0.08, 0.8);
      shape('#5fa3a3', poly(0.1, -0.36, -0.3, -0.7, -0.4, -0.25), 0.05); eye(0.68, -0.06, 0.16, o);
    },
    butterfly(o) {
      const f = 0.55 + Math.abs(Math.sin(o.t * 8)) * 0.45;
      for (const s of [-1, 1]) {
        shape('#f3a63b', c => { c.moveTo(0, 0); c.bezierCurveTo(s * 0.3 * f, -1.35, s * 1.35 * f, -1.15, s * 1.15 * f, -0.3); c.quadraticCurveTo(s * 0.7 * f, 0.05, 0, 0); });
        shape('#f7ca5e', c => { c.moveTo(0, 0); c.bezierCurveTo(s * 1.2 * f, -0.1, s * 1.05 * f, 0.95, s * 0.5 * f, 0.88); c.quadraticCurveTo(s * 0.15 * f, 0.6, 0, 0); });
        wash('#5b2c22', s * 0.85 * f, -0.72, 0.17 * f, 0.17, 0.9); wash('#fff5d8', s * 0.55 * f, -0.45, 0.13 * f, 0.13, 0.9); wash('#c9542f', s * 0.55 * f, 0.42, 0.14 * f, 0.14, 0.8);
      }
      shape('#5b3a30', oval(0, 0.05, 0.14, 0.55), 0.05); line(0.05, INK, c => { c.moveTo(0, -0.45); c.quadraticCurveTo(-0.05, -0.8, -0.3, -0.95); c.moveTo(0, -0.45); c.quadraticCurveTo(0.05, -0.8, 0.3, -0.95); });
      eye(-0.1, -0.42, 0.13, o); eye(0.14, -0.42, 0.13, o);
    },
    ladybug(o) {
      const k = Math.sin(o.t * 14) * 0.1;
      for (const x of [-0.45, 0, 0.42]) line(0.12, INK, c => { c.moveTo(x, 0.4); c.lineTo(x + k, 0.8); });
      shape('#33262a', oval(0.7, 0.12, 0.34, 0.34)); eye(0.82, 0.04, 0.18, o);
      shape('#e2452f', c => { c.moveTo(-0.95, 0.5); c.bezierCurveTo(-1, -0.95, 0.75, -0.95, 0.72, 0.5); c.closePath(); }, 0.1);
      for (const [x, y, s] of [[-0.55, 0.1, 0.16], [-0.1, -0.3, 0.17], [0.1, 0.22, 0.15], [0.42, -0.1, 0.12]]) { g.fillStyle = '#33262a'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
      wash('#ffd7b8', -0.4, -0.35, 0.2, 0.09, 0.8, -0.6);
    },
    hopper(o) {
      const k = o.run ? 0.5 : 0;
      limb(0.12, '#93ab3b', c => { c.moveTo(-0.2, 0.2); c.lineTo(-0.85, -0.75 + k); c.lineTo(-1.05, 0.75 + k * 0.3); });
      for (const x of [0.2, 0.55]) line(0.1, INK, c => { c.moveTo(x, 0.2); c.lineTo(x + 0.1, 0.75); });
      shape('#a9c24a', c => { c.moveTo(-1.35, 0.1); c.quadraticCurveTo(-0.2, -0.5, 0.85, -0.35); c.quadraticCurveTo(1.2, 0.1, 0.8, 0.4); c.quadraticCurveTo(-0.3, 0.55, -1.35, 0.1); });
      shape('#d8b457', c => { c.moveTo(-1.45, 0); c.quadraticCurveTo(-0.3, -0.55, 0.35, -0.25); c.quadraticCurveTo(-0.3, 0.15, -1.45, 0); }, 0.05);
      line(0.05, INK, c => { c.moveTo(0.85, -0.3); c.quadraticCurveTo(1.1, -0.95, 1.55, -0.9); }); eye(0.78, -0.12, 0.2, o);
    },
    stag(o) {
      const k = Math.sin(o.t * 10) * 0.1;
      for (const s of [-1, 1]) for (const x of [-0.5, -0.05, 0.3]) line(0.12, INK, c => { c.moveTo(x, s * 0.35); c.lineTo(x - 0.05 + k * s, s * 0.8); c.lineTo(x - 0.22 + k * s, s * 0.98); });
      for (const s of [-1, 1]) shape('#5a2f22', c => { c.moveTo(0.7, s * 0.12); c.quadraticCurveTo(1.05, s * 0.75, 1.65, s * 0.22); c.lineTo(1.28, s * 0.3); c.lineTo(1.22, s * 0.12); c.quadraticCurveTo(1.0, s * 0.25, 0.9, s * 0.04); c.closePath(); }, 0.06);
      shape('#7a3f28', oval(-0.35, 0, 0.75, 0.52)); line(0.05, INK, c => { c.moveTo(-1.08, 0); c.lineTo(0.25, 0); }); wash('#dd9b68', -0.4, -0.24, 0.42, 0.09, 0.7);
      shape('#5a2f22', c => { c.rect(0.2, -0.4, 0.36, 0.8); }); shape('#6b3825', oval(0.68, 0, 0.26, 0.34)); eye(0.72, -0.2, 0.12, o); eye(0.72, 0.2, 0.12, o);
    },
    // -- Europe's old forest
    weevil(o) {
      const k = Math.sin(o.t * 12) * 0.1; for (const x of [-0.4, 0, 0.35]) line(0.11, INK, c => { c.moveTo(x, 0.35); c.lineTo(x + k, 0.8); });
      line(0.12, INK, c => { c.moveTo(0.75, 0.05); c.quadraticCurveTo(1.3, 0.05, 1.5, 0.55); }); line(0.05, INK, c => { c.moveTo(1.2, 0.12); c.lineTo(1.35, -0.25); });
      shape('#b9834b', c => { c.moveTo(-1, 0.4); c.bezierCurveTo(-0.95, -0.85, 0.45, -0.75, 0.55, 0.4); c.closePath(); }, 0.1); for (const [x, y] of [[-0.6, 0], [-0.25, -0.25], [-0.2, 0.18], [0.15, 0]]) wash('#6b4022', x, y, 0.13, 0.09, 0.7);
      shape('#9c6636', oval(0.62, 0.12, 0.32, 0.32), 0.09); eye(0.72, 0.03, 0.17, o);
    },
    snail(o) {
      const k = Math.sin(o.t * 4) * 0.08; shape('#e6cf9c', c => { c.moveTo(-1.25, 0.8); c.quadraticCurveTo(-0.6, 0.35, 0.4, 0.4); c.quadraticCurveTo(0.6, -0.2, 0.95, -0.2); c.quadraticCurveTo(1.4, 0, 1.2 + k, 0.8); c.closePath(); }, 0.08);
      for (const x of [0.85, 1.15]) { line(0.09, INK, c => { c.moveTo(x, -0.1); c.lineTo(x + 0.12, -0.62); }); eye(x + 0.13, -0.66, 0.14, o); }
      shape('#c9824a', oval(-0.3, -0.1, 0.82, 0.76), 0.09); line(0.08, '#7d4526', c => { for (let a = 0; a < 13; a += 0.4) { const r = 0.68 - a * 0.05, x = -0.3 + Math.cos(a) * r, y = -0.1 + Math.sin(a) * r * 0.93; a ? c.lineTo(x, y) : c.moveTo(x, y); } }); wash('#ffe2b0', -0.5, -0.5, 0.28, 0.1, 0.7, -0.4);
    },
    mouse(o) {
      const k = Math.sin(o.t * 14) * 0.14; line(0.13, INK, c => { c.moveTo(-0.9, 0.4); c.bezierCurveTo(-1.5, 0.6, -1.5, -0.1 + k, -2, 0.1 + k); }); line(0.07, '#e8a79a', c => { c.moveTo(-0.9, 0.4); c.bezierCurveTo(-1.5, 0.6, -1.5, -0.1 + k, -2, 0.1 + k); });
      for (const [x, s] of [[-0.5, 1], [0.4, -1]]) limb(0.12, '#e8a79a', c => { c.moveTo(x, 0.5); c.lineTo(x + k * s, 0.8); });
      shape('#b58a63', c => { c.moveTo(1.3, 0.25); c.quadraticCurveTo(0.9, -0.45, 0.3, -0.35); c.bezierCurveTo(-0.5, -0.9, -1.3, -0.1, -0.95, 0.55); c.quadraticCurveTo(0.2, 0.85, 1.3, 0.25); }, 0.08); wash('#fff0d8', 0, 0.52, 0.7, 0.13, 0.85);
      shape('#c99c74', oval(0.25, -0.5, 0.3, 0.32), 0.07); wash('#eeb0a4', 0.27, -0.48, 0.18, 0.2, 0.9); eye(0.78, -0.06, 0.16, o); g.fillStyle = '#d86a6a'; g.beginPath(); g.arc(1.3, 0.25, 0.09, 0, TAU); g.fill(); line(0.03, INK, c => { c.moveTo(1.1, 0.3); c.lineTo(1.5, 0.5); c.moveTo(1.1, 0.26); c.lineTo(1.6, 0.3); });
    },
    // -- Africa's savanna
    termite(o) { ant(o, '#e8c58c', '#f3dfb4', '#b5793f'); },
    dung(o) {
      const k = o.t * 3; shape('#8a6038', oval(0.62, -0.05, 0.72, 0.72), 0.09); g.save(); g.translate(0.62, -0.05); g.rotate(k); for (const [x, y] of [[0.3, 0.2], [-0.3, -0.25], [0.05, -0.4], [-0.25, 0.35]]) wash('#5b3a20', x, y, 0.16, 0.1, 0.8); g.restore();
      for (const x of [-0.95, -0.6, -0.3]) line(0.11, INK, c => { c.moveTo(x, 0.35); c.lineTo(x + Math.sin(k * 4 + x * 9) * 0.12, 0.8); }); line(0.12, INK, c => { c.moveTo(-0.3, 0.1); c.lineTo(0.05, -0.35); });
      shape('#3c4a68', c => { c.moveTo(-1.3, 0.45); c.bezierCurveTo(-1.3, -0.5, -0.4, -0.45, -0.2, 0.45); c.closePath(); }, 0.09); wash('#9fb4dc', -0.95, 0, 0.22, 0.1, 0.8, -0.5); shape('#2f3a54', oval(-0.18, 0.28, 0.24, 0.24), 0.08); eye(-0.1, 0.2, 0.14, o);
    },
    agama(o) { lizard(o, '#4f7fc0', '#e8603c', '#e8603c'); },
    // -- The coral sea
    clownfish(o) {
      const k = Math.sin(o.t * 11) * 0.22; shape('#f2823a', c => { c.moveTo(-0.75, 0); c.lineTo(-1.35, -0.5 + k); c.quadraticCurveTo(-1.15, k, -1.35, 0.5 + k); c.closePath(); }, 0.08); shape('#f2823a', c => { c.moveTo(0.45, -0.5); c.quadraticCurveTo(0, -1.05, -0.6, -0.4); c.closePath(); }, 0.07);
      const body = c => { c.moveTo(1.1, 0.05); c.bezierCurveTo(0.6, -0.85, -0.5, -0.75, -0.85, 0); c.bezierCurveTo(-0.5, 0.75, 0.6, 0.85, 1.1, 0.05); }; shape('#f58b3c', body, 0);
      g.save(); g.beginPath(); body(g); g.clip(); for (const [x, w] of [[0.38, 0.26], [-0.2, 0.28], [-0.72, 0.18]]) line(w + 0.12, INK, c => { c.moveTo(x, -0.9); c.quadraticCurveTo(x + 0.18, 0, x, 0.9); }), line(w, '#fffbee', c => { c.moveTo(x, -0.9); c.quadraticCurveTo(x + 0.18, 0, x, 0.9); }); g.restore(); shape(null, body, 0.09);
      shape('#ffab5e', oval(0.05, 0.25 + k * 0.2, 0.22, 0.14, 0.4), 0.06); eye(0.74, -0.12, 0.18, o);
    },
    seahorse(o) {
      const k = Math.sin(o.t * 4) * 0.08; shape('#e88f9e', poly(-0.45, -0.1, -0.95, -0.3 + k, -0.9, 0.15 + k, -0.42, 0.25), 0.06);
      const body = c => { c.moveTo(0.1, -0.7); c.bezierCurveTo(-0.55, -0.4, -0.3, 0.1, 0.05, 0.35); c.bezierCurveTo(0.3, 0.75, -0.1, 1.15, -0.35, 0.95); c.quadraticCurveTo(-0.45, 0.78, -0.22, 0.78); }; line(0.58, INK, c => { c.moveTo(0.05, -0.55); c.bezierCurveTo(-0.3, -0.3, -0.2, 0.05, 0.02, 0.25); }); line(0.27, INK, body); line(0.45, '#f7c15c', c => { c.moveTo(0.05, -0.55); c.bezierCurveTo(-0.3, -0.3, -0.2, 0.05, 0.02, 0.25); }); line(0.15, '#f7c15c', body);
      line(0.05, '#c9812c', c => { for (let i = 0; i < 4; i++) { c.moveTo(-0.32, -0.32 + i * 0.17); c.lineTo(0.1, -0.36 + i * 0.17); } });
      shape('#f7c15c', c => { c.moveTo(1.1, -0.62); c.lineTo(0.55, -0.72); c.quadraticCurveTo(0.4, -1.15, 0, -1.02); c.quadraticCurveTo(-0.3, -0.7, 0.15, -0.45); c.quadraticCurveTo(0.5, -0.4, 1.1, -0.45); c.closePath(); }, 0.07); shape('#e88f9e', poly(-0.12, -0.95, -0.15, -1.3, 0.08, -1.1, 0.25, -1.35, 0.3, -1.02), 0.05); eye(0.28, -0.75, 0.17, o);
    },
    jelly(o) {
      const k = Math.sin(o.t * 3) * 0.1; for (let i = 0; i < 5; i++) { const x = -0.55 + i * 0.28; line(0.09, i % 2 ? '#c98fd0' : '#eab6de', c => { c.moveTo(x, 0); c.bezierCurveTo(x + 0.2 + k, 0.4, x - 0.25 - k, 0.75, x + k, 1.2); }); }
      shape('#e7a7dc', c => { c.moveTo(-0.95 - k, 0.1); c.bezierCurveTo(-0.95, -1.25, 0.95, -1.25, 0.95 + k, 0.1); for (let i = 0; i < 5; i++) c.quadraticCurveTo(0.76 - i * 0.38, 0.32, 0.57 - i * 0.38, 0.08); c.closePath(); }, 0.08); wash('#fff0fb', -0.35, -0.55, 0.3, 0.16, 0.8, -0.5); wash('#b06bc0', 0, -0.02, 0.75, 0.1, 0.5);
      eye(-0.05, -0.25, 0.16, o); eye(0.42, -0.25, 0.16, o);
    },
    // -- The Sonoran desert
    honeyant(o) { ant(o, '#8a4a2a', '#f2a93a', '#6e3820', 1.35); },
    hummer(o) {
      const f = Math.sin(o.t * 60) * 0.4; wing(-0.1, -0.15, 0.62, 0.2, -2.3 + f, 'rgba(150,214,196,.75)');
      shape('#2f8f7a', poly(-0.45, 0.15, -1.35, 0.55, -1.1, 0.72, -0.3, 0.45), 0.07); line(0.09, INK, c => { c.moveTo(0.85, -0.42); c.quadraticCurveTo(1.35, -0.42, 1.85, -0.28); });
      shape('#3fae8c', c => { c.moveTo(0.95, -0.42); c.quadraticCurveTo(0.7, -0.92, 0.3, -0.62); c.bezierCurveTo(-0.3, -0.4, -0.75, 0.1, -0.55, 0.45); c.quadraticCurveTo(0.45, 0.6, 0.72, -0.15); c.closePath(); }, 0.08); shape('#e2405a', c => { c.moveTo(0.9, -0.36); c.quadraticCurveTo(0.75, 0.05, 0.4, -0.02); c.quadraticCurveTo(0.5, -0.32, 0.9, -0.36); }, 0.04); wash('#f4f1dc', 0.12, 0.28, 0.33, 0.16, 0.9, -0.6);
      wing(0.05, -0.2, 0.75, 0.22, -1.5 - f, 'rgba(180,236,214,.85)'); eye(0.6, -0.5, 0.15, o);
    },
    hornlizard(o) { lizard(o, '#c99a5c', '#e3bd80', '#8a5a34', true); },
    // -- The Amazon
    leafcutter(o) { ant(o, '#b5502f', '#c9623a', '#8a3820'); shape('#6fb344', c => { c.moveTo(0.75, -0.3); c.quadraticCurveTo(0.2, -1.5, -0.9, -1.35); c.quadraticCurveTo(-0.7, -0.45, 0.75, -0.3); }, 0.08); line(0.05, '#3f7a2c', c => { c.moveTo(0.7, -0.33); c.quadraticCurveTo(0, -0.85, -0.75, -1.22); }); },
    morpho(o) {
      const f = 0.4 + Math.abs(Math.sin(o.t * 7)) * 0.6; for (const s of [-1, 1]) { shape('#2f7fd8', c => { c.moveTo(0, -0.1); c.bezierCurveTo(s * 0.4 * f, -1.35, s * 1.6 * f, -1.2, s * 1.35 * f, -0.2); c.quadraticCurveTo(s * 0.7 * f, 0.1, 0, 0); }, 0.13); shape('#4aa3ec', c => { c.moveTo(0, 0); c.bezierCurveTo(s * 1.3 * f, -0.1, s * 1.2 * f, 0.95, s * 0.55 * f, 0.9); c.quadraticCurveTo(s * 0.1 * f, 0.6, 0, 0); }, 0.12); wash('#a8e4ff', s * 0.7 * f, -0.55, 0.3 * f, 0.22, 0.75); wash('#d8f5ff', s * 0.6 * f, 0.4, 0.17 * f, 0.15, 0.7); }
      shape('#2a2438', oval(0, 0.05, 0.13, 0.52), 0.05); eye(-0.1, -0.4, 0.13, o); eye(0.14, -0.4, 0.13, o);
    },
    piranha(o) {
      const k = Math.sin(o.t * 13) * 0.2; shape('#5f7c88', poly(-0.7, 0, -1.3, -0.55 + k, -1.1, k, -1.3, 0.55 + k), 0.08); shape('#5f7c88', c => { c.moveTo(0.3, -0.7); c.quadraticCurveTo(-0.15, -1.2, -0.55, -0.5); c.closePath(); }, 0.07);
      shape('#8aa9b2', c => { c.moveTo(0.95, -0.15); c.bezierCurveTo(0.5, -0.98, -0.5, -0.85, -0.85, 0); c.bezierCurveTo(-0.5, 0.9, 0.6, 1, 1.05, 0.35); c.lineTo(0.7, 0.18); c.closePath(); }, 0.08); shape('#e2553a', c => { c.moveTo(1, 0.36); c.bezierCurveTo(0.6, 0.95, -0.4, 0.85, -0.7, 0.28); c.quadraticCurveTo(0.1, 0.6, 1, 0.36); }, 0);
      for (let i = 0; i < 3; i++) shape('#fffbe8', poly(0.72 + i * 0.1, 0.2 + i * 0.04, 0.84 + i * 0.1, 0.24 + i * 0.04, 0.8 + i * 0.1, 0.02 + i * 0.02), 0.03); wash('#d6ecee', -0.05, -0.4, 0.45, 0.12, 0.7); eye(0.52, -0.22, 0.2, o);
    },
    // -- Antarctica
    krill(o) {
      const k = Math.sin(o.t * 14) * 0.12; for (let i = 0; i < 5; i++) line(0.06, INK, c => { const x = -0.4 + i * 0.2; c.moveTo(x, 0.15); c.lineTo(x - 0.12 + k, 0.6); }); line(0.05, '#c8573f', c => { c.moveTo(0.9, -0.15); c.quadraticCurveTo(1.5, -0.6, 1.9, -0.2); c.moveTo(0.9, -0.05); c.quadraticCurveTo(1.6, -0.1, 1.9, 0.35); });
      shape('#f0876c', poly(-0.95, 0.35, -1.5, 0.25 + k, -1.4, 0.7 + k), 0.08); shape('#f7a68a', c => { c.moveTo(1.05, -0.1); c.quadraticCurveTo(0.3, -0.75, -0.55, -0.2); c.quadraticCurveTo(-1, 0.1, -1.05, 0.45); c.quadraticCurveTo(-0.4, 0.15, 0.1, 0.3); c.quadraticCurveTo(0.7, 0.35, 1.05, -0.1); }, 0.1); line(0.05, '#c8573f', c => { for (const x of [-0.65, -0.35, -0.05, 0.25]) { c.moveTo(x, -0.2); c.quadraticCurveTo(x + 0.12, 0, x, 0.2); } }); eye(0.75, -0.15, 0.17, o);
    },
    icefish(o) {
      const k = Math.sin(o.t * 10) * 0.2; shape('#a9cfe0', poly(-0.9, 0, -1.5, -0.4 + k, -1.3, k, -1.5, 0.4 + k), 0.07); shape('#bfe0ec', c => { c.moveTo(0.3, -0.35); c.lineTo(-0.2, -0.85); c.lineTo(-0.7, -0.2); c.closePath(); }, 0.06);
      shape('#e3f3f7', c => { c.moveTo(1.4, 0.05); c.quadraticCurveTo(0.8, -0.5, 0.1, -0.42); c.quadraticCurveTo(-0.6, -0.3, -1, 0); c.quadraticCurveTo(-0.3, 0.45, 0.5, 0.4); c.quadraticCurveTo(1.1, 0.35, 1.4, 0.05); }, 0.08); for (const x of [-0.6, -0.25, 0.1]) wash('#6b9fc0', x, -0.12, 0.1, 0.24, 0.6, 0.3); line(0.05, INK, c => { c.moveTo(1.35, 0.08); c.lineTo(0.95, 0.15); }); shape('#bfe0ec', oval(0.25, 0.2 + k * 0.2, 0.28, 0.14, 0.5), 0.05); eye(0.82, -0.12, 0.18, o);
    },
    penguin(o) {
      const k = Math.sin(o.t * 8) * 0.12; g.save(); g.rotate(k * 0.6); for (const s of [-1, 1]) shape('#f2a33c', oval(0.05 + s * 0.3, 0.84, 0.28, 0.11), 0.06);
      shape('#2f3a4e', c => { c.moveTo(-0.72, 0.4); c.bezierCurveTo(-0.85, -0.7, -0.5, -1.3, 0.1, -1.3); c.bezierCurveTo(0.7, -1.3, 0.9, -0.6, 0.8, 0.4); c.quadraticCurveTo(0.05, 1.15, -0.72, 0.4); }, 0.08); shape('#fffaf0', c => { c.moveTo(-0.35, 0.4); c.bezierCurveTo(-0.45, -0.35, -0.2, -0.6, 0.2, -0.55); c.bezierCurveTo(0.7, -0.6, 0.72, 0, 0.66, 0.4); c.quadraticCurveTo(0.15, 0.95, -0.35, 0.4); }, 0.04); wash('#f7c948', 0.2, -0.48, 0.34, 0.12, 0.9);
      shape('#222b3c', c => { c.moveTo(-0.55, -0.4); c.quadraticCurveTo(-1.2, 0, -1.05 - k, 0.45); c.quadraticCurveTo(-0.7, 0.35, -0.55, 0.1); c.closePath(); }, 0.06); shape('#f2a33c', poly(0.6, -0.95, 1.1, -0.78, 0.58, -0.7), 0.06); eye(0.32, -0.9, 0.17, o); g.restore();
    },
  };
  function ant(o, body, belly, dark, fat = 1) {
    const k = Math.sin(o.t * 15) * 0.14; for (const [x, d] of [[-0.05, -0.35], [0.12, 0], [0.3, 0.35]]) line(0.09, INK, c => { c.moveTo(x, 0.15); c.lineTo(x + d * 0.7, 0.3); c.lineTo(x + d + k, 0.8); });
    shape(belly, oval(-0.62, 0.02 - (fat - 1) * 0.3, 0.52 * fat, 0.4 * fat, -0.15), 0.09); line(0.05, dark, c => { for (const x of [-0.85, -0.6, -0.38]) { c.moveTo(x, -0.25); c.quadraticCurveTo(x + 0.1, 0, x, 0.28); } }); wash('#fffbe8', -0.72, -0.2 - (fat - 1) * 0.5, 0.2, 0.08, 0.7, -0.3);
    shape(body, oval(0.12, 0.05, 0.3, 0.24), 0.08); shape(body, oval(0.68, -0.05, 0.36, 0.33), 0.08); line(0.06, INK, c => { c.moveTo(0.85, -0.3); c.lineTo(1.05, -0.7); c.lineTo(1.4, -0.75); c.moveTo(0.98, 0.1); c.lineTo(1.2, 0.2); }); eye(0.78, -0.12, 0.16, o);
  }
  function lizard(o, body, head, dark, horns) {
    const k = Math.sin(o.t * (o.scared ? 22 : 9)) * 0.18, tail = c => { c.moveTo(-0.6, 0.15); c.bezierCurveTo(-1.1, 0.35, -1.4, -0.2 + k, horns ? -1.4 : -2, 0.05 + k); };
    line(0.34, INK, tail); line(0.22, body, tail); for (const [x, s] of [[-0.5, 1], [0.4, -1]]) for (const q of [-1, 1]) limb(0.12, body, c => { c.moveTo(x, q * 0.2); c.lineTo(x + k * s * q + 0.1, q * 0.6); c.lineTo(x + 0.28 + k * s * q, q * 0.75); });
    const w = horns ? 0.56 : 0.38; if (horns) for (let i = 0; i < 6; i++) for (const q of [-1, 1]) shape('#fff0cf', poly(-0.75 + i * 0.22, q * 0.38, -0.7 + i * 0.22, q * 0.72, -0.55 + i * 0.22, q * 0.4), 0.04);
    shape(body, oval(-0.08, 0, 0.8, w), 0.08); for (let i = 0; i < 4; i++) wash(dark, -0.55 + i * 0.3, i % 2 ? 0.1 : -0.12, 0.12, 0.09, 0.75); if (horns) for (const [a, l] of [[-0.42, 0.5], [0.42, 0.5], [0, 0.3]]) shape('#fff0cf', poly(0.52, a - 0.1, 0.5 - l * 0.7, a * 1.6, 0.62, a + 0.1), 0.05);
    shape(head, c => { c.moveTo(1.25, 0); c.quadraticCurveTo(1, -0.42, 0.62, -0.38); c.quadraticCurveTo(0.4, 0, 0.62, 0.38); c.quadraticCurveTo(1, 0.42, 1.25, 0); }, 0.08); eye(0.85, -0.2, 0.16, o); eye(0.85, 0.2, 0.16, o);
  }

  // ---- What hunts it ---------------------------------------------------------------------------
  const hunters = {
    snake(o) {
      const run = o.run ? 14 : 5, y = x => Math.sin(x * 2.3 + o.t * run) * 0.34 * Math.min(1, (0.7 - x) * 0.8);
      const body = c => { c.moveTo(-3.3, y(-3.3) + 0.2); for (let x = -3.1; x <= 0.6; x += 0.2) c.lineTo(x, y(x) + 0.2); };
      line(0.62, INK, body); line(0.48, '#5d7f8f', body); line(0.12, '#e9dba3', body);
      for (let x = -2.9; x < 0.4; x += 0.48) shape('#34505f', poly(x - 0.12, y(x) - 0.02, x + 0.1, y(x) + 0.02, x + 0.02, y(x) + 0.42, x - 0.16, y(x) + 0.38), 0);
      const op = o.open || 0;
      if (op) { shape('#b33d44', poly(0.5, -0.1, 1.35, -0.42 * op, 1.0, 0.18, 1.3, 0.66 * op, 0.5, 0.5), 0.07); shape('#fffbe8', poly(1.1, -0.3 * op, 1.22, -0.34 * op, 1.13, 0.0), 0.03); }
      else line(0.06, '#d8404a', c => { c.moveTo(1.1, 0.2); c.lineTo(1.5, 0.2 + Math.sin(o.t * 18) * 0.1); c.lineTo(1.72, 0.08); c.moveTo(1.5, 0.2); c.lineTo(1.72, 0.36); });
      shape('#6e93a3', c => { c.moveTo(0.25, 0.05); c.bezierCurveTo(0.4, -0.62, 1.1, -0.5, 1.28, 0.08 - op * 0.35); c.quadraticCurveTo(0.95, 0.55 - op * 0.5, 0.3, 0.52); c.closePath(); }, 0.08);
      eye(0.78, -0.13, 0.19, o); sweat(0.2, -0.75, o);
    },
    snakehead(o) { // a long dark fish, all jaw
      const k = Math.sin(o.t * (o.run ? 16 : 6)) * 0.2, op = o.open || 0;
      shape('#54663f', poly(-1.35, 0, -2.05, -0.62 + k, -1.85, k, -2.05, 0.62 + k));
      shape('#6f8350', c => { c.moveTo(0.35, -0.5); for (let i = 0; i < 7; i++) { c.lineTo(0.1 - i * 0.24, -0.98 + (i % 2) * 0.16 + k * 0.15); } c.lineTo(-1.4, -0.12); c.closePath(); }, 0.06);
      shape('#6f8350', poly(-0.2, 0.5, -0.6, 0.95, -1.3, 0.2), 0.06);
      if (op) shape('#a33c44', poly(0.5, -0.2, 1.5, -0.5 * op, 1.05, 0.1, 1.5, 0.7 * op, 0.4, 0.5), 0.08);
      shape('#61754a', c => { c.moveTo(1.42, -op * 0.45); c.quadraticCurveTo(0.7, -0.75, 0, -0.62); c.quadraticCurveTo(-0.9, -0.5, -1.55, 0); c.quadraticCurveTo(-0.8, 0.68, 0.3, 0.62); c.quadraticCurveTo(0.95, 0.62, 1.4, 0.3 + op * 0.45); c.lineTo(0.85, 0.1); c.closePath(); }, 0.08);
      wash('#d9d79a', -0.05, 0.42, 0.9, 0.16, 0.7);
      for (const [x, y, s] of [[-1, -0.05, 0.16], [-0.6, -0.18, 0.2], [-0.2, 0.05, 0.19], [-0.65, 0.2, 0.13], [0.12, -0.34, 0.15]]) wash('#2f3c2a', x, y, s, s * 0.8, 0.75);
      for (const x of [1.0, 1.18, 1.34]) shape('#fffbe8', poly(x - 0.07, 0.02 - op * 0.3, x + 0.07, 0.0 - op * 0.36, x, 0.2 - op * 0.25), 0.03);
      shape('#7f9560', c => { c.moveTo(0.2, 0.2); c.quadraticCurveTo(-0.35, 0.25 + k, -0.42, 0.62 + k); c.quadraticCurveTo(0.05, 0.6, 0.2, 0.2); }, 0.06);
      eye(0.72, -0.34, 0.17, o); sweat(0.2, -1.05, o);
    },
    crayfish(o) {
      const up = o.open || 0, k = Math.sin(o.t * 12) * 0.08;
      for (const s of [-1, 1]) for (const x of [-0.4, -0.1, 0.2]) line(0.1, INK, c => { c.moveTo(x, s * 0.25); c.lineTo(x - 0.1 + k * s, s * 0.72); c.lineTo(x - 0.3 + k * s, s * 0.9); });
      for (const s of [-1, 1]) line(0.04, INK, c => { c.moveTo(0.7, s * 0.1); c.quadraticCurveTo(1.3, s * 0.6, 0.6 + k, s * 1.55); });
      shape('#c94f38', c => { c.moveTo(-0.95, 0); c.quadraticCurveTo(-1.5, -0.75, -1.75, -0.35); c.lineTo(-1.68, 0); c.lineTo(-1.75, 0.35); c.quadraticCurveTo(-1.5, 0.75, -0.95, 0); });
      for (let i = 0; i < 4; i++) shape(i % 2 ? '#e0694a' : '#cf5640', oval(-1.05 + i * 0.26, 0, 0.2, 0.28 + i * 0.045), 0.06);
      shape('#dd6244', c => { c.moveTo(-0.35, -0.42); c.quadraticCurveTo(0.55, -0.55, 0.98, 0); c.quadraticCurveTo(0.55, 0.55, -0.35, 0.42); c.closePath(); }); wash('#ffc79a', 0.1, -0.2, 0.36, 0.08, 0.8);
      for (const s of [-1, 1]) {
        const x = 1.2 + up * 0.3, y = s * (0.72 + up * 0.12), w = 0.14 + up * 0.24;
        limb(0.16, '#dd6244', c => { c.moveTo(0.45, s * 0.35); c.lineTo(0.72, s * 0.75); c.lineTo(x - 0.2, y); });
        shape('#e8714c', c => { c.moveTo(x - 0.3, y); c.quadraticCurveTo(x - 0.1, y - 0.48, x + 0.62, y - w); c.lineTo(x + 0.16, y); c.lineTo(x + 0.6, y + w); c.quadraticCurveTo(x - 0.1, y + 0.45, x - 0.3, y); }, 0.07);
      }
      eye(0.72, -0.2, 0.15, o); eye(0.72, 0.2, 0.15, o, -1); sweat(0.1, -0.9, o);
    },
    heron(o) { // o.stab: where the beak is, in its own units
      const step = Math.sin(o.t * 5) * 0.18, tip = o.stab || [1.42, -1.62], head = o.stab ? [tip[0] * 0.72 + 0.1, tip[1] * 0.72 - 0.3] : [0.62, -1.7];
      for (const s of [-1, 1]) line(0.09, '#4d3a30', c => { const x = s * 0.14, f = x + step * s; c.moveTo(x, -0.35); c.lineTo(x - 0.1 + step * s * 0.5, 0.2); c.lineTo(f, 0.8); c.lineTo(f + 0.28, 0.84); c.moveTo(f, 0.8); c.lineTo(f - 0.16, 0.86); });
      shape('#5b6f86', poly(-0.7, -0.75, -1.5, -0.35, -1.38, -0.2, -0.5, -0.32), 0.06);
      const neck = c => { c.moveTo(0.4, -0.7); if (o.stab) c.quadraticCurveTo(0.7, -1.1, head[0], head[1]); else c.bezierCurveTo(1.0, -1.0, 0.1, -1.25, head[0], head[1]); };
      line(0.36, INK, neck); line(0.24, '#e8ecea', neck);
      shape('#93a9bb', c => { c.moveTo(0.72, -0.72); c.quadraticCurveTo(0.3, -1.12, -0.6, -0.85); c.quadraticCurveTo(-1.15, -0.62, -1.25, -0.32); c.quadraticCurveTo(-0.1, 0.05, 0.6, -0.4); c.closePath(); }, 0.08);
      line(0.06, '#5b6f86', c => { c.moveTo(0.2, -0.75); c.quadraticCurveTo(-0.5, -0.62, -0.95, -0.38); c.moveTo(0.15, -0.55); c.quadraticCurveTo(-0.3, -0.42, -0.65, -0.32); }); wash('#eef4f2', 0.5, -0.52, 0.14, 0.2, 0.8);
      const a = Math.atan2(tip[1] - head[1], tip[0] - head[0]), nx = -Math.sin(a) * 0.12, ny = Math.cos(a) * 0.12;
      shape('#f0b23c', poly(head[0] + nx, head[1] + ny, tip[0], tip[1], head[0] - nx, head[1] - ny), 0.06);
      shape('#f3f5ee', oval(head[0], head[1], 0.26, 0.22, a * 0.4), 0.07); line(0.11, '#2f3a4c', c => { c.moveTo(head[0] - 0.02, head[1] - 0.18); c.quadraticCurveTo(head[0] - 0.4, head[1] - 0.3, head[0] - 0.75, head[1] - 0.02); });
      eye(head[0] + 0.06, head[1] - 0.04, 0.11, o); sweat(head[0] - 0.4, head[1] - 0.35, o);
    },
    weasel(o) {
      const k = Math.sin(o.t * (o.run ? 16 : 7)) * 0.16, air = o.air || 0;
      limb(0.26, '#a9562b', c => { c.moveTo(-1.0, 0.1); c.quadraticCurveTo(-1.6, 0.1 - k, -2.05, -0.45 - k); }); line(0.27, '#4d2b22', c => { c.moveTo(-1.93, -0.32 - k); c.lineTo(-2.08, -0.5 - k); });
      for (const [x, s] of [[-0.85, 1], [-0.65, -1], [0.45, 1], [0.65, -1]]) limb(0.17, '#a9562b', c => { c.moveTo(x, 0.25); c.lineTo(x + k * s + (x < 0 ? -air * 0.5 : air * 0.5), 0.78 - air * 0.3); });
      shape('#d9813d', c => { c.moveTo(-1.15, 0.35); c.bezierCurveTo(-1.35, -0.6, -0.4, -0.65, 0.1, -0.25); c.quadraticCurveTo(0.5, -0.7, 0.9, -0.6); c.lineTo(1.0, 0.1); c.quadraticCurveTo(0.3, 0.6, -1.15, 0.35); }, 0.08);
      wash('#fff0cf', 0.35, 0.2, 0.55, 0.13, 0.9); wash('#f5b468', -0.6, -0.25, 0.35, 0.1, 0.7);
      shape('#d9813d', oval(0.62, -0.88, 0.15, 0.17), 0.06); shape('#d9813d', oval(1.02, -0.9, 0.15, 0.17), 0.06);
      shape('#d9813d', c => { c.moveTo(0.45, -0.55); c.quadraticCurveTo(0.8, -1.08, 1.2, -0.72); c.quadraticCurveTo(1.72, -0.5, 1.6, -0.3); c.quadraticCurveTo(1.0, 0.0, 0.5, -0.2); c.closePath(); }, 0.08);
      shape('#fff0cf', c => { c.moveTo(1.6, -0.34); c.quadraticCurveTo(1.15, -0.08, 0.95, -0.2); c.quadraticCurveTo(1.2, -0.42, 1.6, -0.34); }, 0.04);
      if (o.open) for (const x of [1.15, 1.35]) shape('#fffbe8', poly(x - 0.05, -0.24, x + 0.06, -0.26, x + 0.01, -0.02), 0.03);
      g.fillStyle = INK; g.beginPath(); g.arc(1.62, -0.38, 0.09, 0, TAU); g.fill(); eye(1.06, -0.55, 0.15, o); sweat(0.3, -1.0, o);
    },
    tiger(o) { // after the round-eyed tigers of Korean folk painting
      const k = Math.sin(o.t * (o.run ? 15 : 5)) * 0.18, op = o.open || 0, fur = '#ee9a3a';
      limb(0.2, fur, c => { c.moveTo(-1.05, -0.2); c.bezierCurveTo(-1.8, 0.1, -1.55, -1.2 + k, -2.0, -1.15 + k); }); line(0.22, INK, c => { c.moveTo(-1.95, -1.14 + k); c.lineTo(-2.02, -1.16 + k); c.moveTo(-1.66, -0.78 + k); c.lineTo(-1.63, -0.7 + k); c.moveTo(-1.55, -0.3); c.lineTo(-1.5, -0.24); });
      for (const [x, s] of [[-0.85, 1], [-0.55, -1], [0.3, 1], [0.62, -1]]) { limb(0.3, fur, c => { c.moveTo(x, 0.1); c.lineTo(x + k * s, 0.72); }); shape('#fff2d2', oval(x + k * s + 0.08, 0.78, 0.23, 0.13), 0.06); }
      shape(fur, c => { c.moveTo(-1.15, 0.3); c.bezierCurveTo(-1.4, -0.8, -0.4, -0.8, 0.6, -0.65); c.lineTo(0.8, 0.3); c.quadraticCurveTo(-0.2, 0.58, -1.15, 0.3); }, 0.08);
      wash('#fff2d2', -0.2, 0.32, 0.75, 0.12, 0.95);
      for (const x of [-0.95, -0.62, -0.28, 0.06]) shape(INK, c => { c.moveTo(x - 0.08, -0.62); c.quadraticCurveTo(x + 0.13, -0.3, x - 0.03, 0.05); c.quadraticCurveTo(x - 0.03, -0.3, x - 0.08, -0.62); }, 0.02);
      for (const x of [0.32, 1.22]) { shape(fur, oval(x, -1.16, 0.2, 0.2), 0.07); wash('#5b2c22', x, -1.14, 0.1, 0.1, 0.7); }
      shape(fur, c => { c.moveTo(0.12, -0.5); c.bezierCurveTo(0.05, -1.35, 1.5, -1.35, 1.45, -0.5); c.bezierCurveTo(1.5, 0.2, 0.1, 0.2, 0.12, -0.5); }, 0.08);
      for (const s of [-1, 1]) { line(0.075, INK, c => { c.moveTo(0.78 + s * 0.62, -0.45); c.lineTo(0.78 + s * 0.44, -0.4); c.moveTo(0.78 + s * 0.6, -0.22); c.lineTo(0.78 + s * 0.42, -0.24); }); }
      line(0.08, INK, c => { c.moveTo(0.78, -1.1); c.lineTo(0.78, -0.86); c.moveTo(0.62, -1.02); c.lineTo(0.94, -1.02); c.moveTo(0.66, -0.9); c.lineTo(0.9, -0.9); });
      shape('#fff2d2', oval(0.82, -0.2, 0.36, 0.24), 0.05);
      if (op) { shape('#a33c44', oval(0.82, -0.08, 0.26, 0.1 + op * 0.2), 0.06); for (const x of [0.68, 0.96]) shape('#fffbe8', poly(x - 0.06, -0.14, x + 0.06, -0.14, x, 0.06), 0.03); }
      else line(0.055, INK, c => { c.moveTo(0.6, -0.14); c.quadraticCurveTo(0.72, -0.04, 0.82, -0.18); c.quadraticCurveTo(0.92, -0.04, 1.04, -0.14); });
      shape('#d8616a', poly(0.72, -0.38, 0.94, -0.38, 0.83, -0.25), 0.05);
      eye(0.52, -0.6, 0.2, o); eye(1.08, -0.6, 0.2, o, -1); sweat(0.0, -1.05, o);
    },
    hedgehog(o) {
      if (o.run && !o.scared) { g.save(); g.rotate(o.t * 16); shape('#6e4b34', c => { for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 2 ? 0.78 : 1.12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, 0.07); shape('#a87c55', oval(0, 0, 0.62, 0.62), 0); shape('#f0d2a4', oval(0.3, 0.1, 0.26, 0.2), 0.05); line(0.06, INK, c => { c.moveTo(0.2, 0); c.lineTo(0.42, 0.06); }); g.restore(); return; }
      const k = Math.sin(o.t * 9) * 0.1; for (const [x, s] of [[-0.6, 1], [-0.2, -1], [0.35, 1], [0.65, -1]]) limb(0.16, '#d9ab78', c => { c.moveTo(x, 0.45); c.lineTo(x + k * s, 0.78); });
      shape('#f0d2a4', c => { c.moveTo(0.3, -0.35); c.quadraticCurveTo(0.95, -0.4, 1.5, 0.2); c.quadraticCurveTo(1.2, 0.62, 0.2, 0.62); c.closePath(); }, 0.08);
      shape('#7a543a', c => { c.moveTo(0.62, 0.6); c.lineTo(0.5, 0.2); for (let i = 0; i <= 20; i++) { const a = -0.55 - i / 20 * 2.85, r = i % 2 ? 0.9 : 1.22; c.lineTo(-0.15 + Math.cos(a) * r, 0.15 + Math.sin(a) * r * 0.92); } c.lineTo(-1, 0.6); c.closePath(); }, 0.07); line(0.05, '#e0b98a', c => { for (let i = 0; i < 9; i++) { const a = -0.7 - i * 0.3; c.moveTo(-0.15 + Math.cos(a) * 0.5, 0.15 + Math.sin(a) * 0.45); c.lineTo(-0.15 + Math.cos(a) * 0.78, 0.15 + Math.sin(a) * 0.7); } });
      shape('#d9ab78', oval(0.42, -0.2, 0.2, 0.2), 0.06); g.fillStyle = INK; g.beginPath(); g.arc(1.5, 0.18, 0.12, 0, TAU); g.fill(); eye(0.9, 0.02, 0.16, o); if (o.open) shape('#a33c44', poly(0.95, 0.38, 1.3, 0.32, 1.1, 0.52), 0.05); sweat(0.2, -1.0, o);
    },
    owl(o) {
      const f = o.air || 0, k = Math.sin(o.t * 10) * 0.2 * f; for (const s of [-1, 1]) shape('#7d5636', c => { c.moveTo(s * 0.45, -0.6); c.quadraticCurveTo(s * (0.95 + f * 1.3), -0.9 - f * 0.7 + k, s * (0.95 + f * 1.4), 0.3 - f * 0.8 + k); for (let i = 1; i < 4; i++) c.lineTo(s * (0.95 + f * 1.4 - i * (0.12 + f * 0.36)), (i % 2 ? 0.55 : 0.4) - f * 0.55); c.closePath(); }, 0.07);
      for (const s of [-1, 1]) line(0.13, INK, c => { for (const d of [-0.14, 0, 0.14]) { c.moveTo(s * 0.3, 0.6); c.lineTo(s * 0.3 + d, 0.86); } });
      shape('#a87646', c => { c.moveTo(-0.7, 0.1); c.bezierCurveTo(-0.85, -1.4, 0.85, -1.4, 0.7, 0.1); c.quadraticCurveTo(0.45, 0.85, 0, 0.82); c.quadraticCurveTo(-0.45, 0.85, -0.7, 0.1); }, 0.08); shape('#ecd2a2', oval(0, 0.2, 0.46, 0.48), 0); line(0.06, '#7d5636', c => { for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) { const x = i * 0.26 + (r % 2) * 0.1, y = -0.02 + r * 0.22; c.moveTo(x - 0.08, y); c.lineTo(x, y + 0.1); c.lineTo(x + 0.08, y); } });
      for (const s of [-1, 1]) { shape('#7d5636', poly(s * 0.25, -1.08, s * 0.72, -1.55, s * 0.62, -0.85), 0.07); shape('#ecd2a2', oval(s * 0.31, -0.68, 0.34, 0.34), 0.06); shape(o.scared ? '#fffdf2' : '#f5a623', oval(s * 0.31, -0.68, 0.23, 0.23), 0.05); g.fillStyle = '#2a1c1f'; g.beginPath(); g.arc(s * 0.31 + 0.03, -0.68, o.scared ? 0.07 : 0.12, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.31 + 0.08, -0.74, 0.045, 0, TAU); g.fill(); if (o.angry) line(0.09, INK, c => { c.moveTo(s * 0.1, -0.86); c.lineTo(s * 0.62, -1.02); }); }
      shape('#5b4636', poly(-0.1, -0.6, 0.1, -0.6, 0, -0.3), 0.05); sweat(-0.75, -1.1, o);
    },
    hyena(o) {
      const k = Math.sin(o.t * (o.run ? 16 : 7)) * 0.18; limb(0.16, '#6b4a34', c => { c.moveTo(-1.1, -0.1); c.quadraticCurveTo(-1.5, 0.05, -1.5, 0.45 + k); });
      for (const [x, s] of [[-0.85, 1], [-0.62, -1], [0.35, 1], [0.6, -1]]) limb(0.18, '#b8946a', c => { c.moveTo(x, 0.1); c.lineTo(x + k * s, 0.76); });
      shape('#c9a676', c => { c.moveTo(-1.2, 0.2); c.bezierCurveTo(-1.25, -0.45, -0.4, -0.45, 0.35, -0.95); c.lineTo(0.95, -0.4); c.quadraticCurveTo(0.6, 0.35, -0.2, 0.35); c.closePath(); }, 0.08); for (const [x, y, r] of [[-0.85, -0.02, 0.13], [-0.5, -0.12, 0.14], [-0.6, 0.18, 0.1], [-0.12, -0.25, 0.14], [-0.15, 0.08, 0.12], [0.25, -0.35, 0.13]]) wash('#5b3a28', x, y, r, r * 0.85, 0.85);
      line(0.2, '#5b3a28', c => { c.moveTo(-0.5, -0.42); c.lineTo(0.3, -0.98); }); for (const x of [0.42, 0.85]) shape('#6b4a34', oval(x, -1.22, 0.2, 0.25), 0.07);
      shape('#c9a676', c => { c.moveTo(0.3, -0.75); c.quadraticCurveTo(0.45, -1.25, 0.95, -1.08); c.quadraticCurveTo(1.55, -0.85, 1.55, -0.6); c.quadraticCurveTo(1.1, -0.3, 0.55, -0.32); c.closePath(); }, 0.08); shape('#4d342a', c => { c.moveTo(1.2, -0.88); c.quadraticCurveTo(1.68, -0.8, 1.58, -0.56); c.lineTo(1.15, -0.5); c.closePath(); }, 0.06); if (o.open) shape('#a33c44', poly(0.85, -0.44, 1.45, -0.5, 1.2, -0.2), 0.06); line(0.045, '#fffbe8', c => { for (let i = 0; i < 4; i++) { c.moveTo(0.98 + i * 0.12, -0.46); c.lineTo(1.02 + i * 0.12, -0.36); } });
      eye(0.88, -0.82, 0.16, o); sweat(0.1, -1.25, o);
    },
    lion(o) {
      const k = Math.sin(o.t * (o.run ? 15 : 5)) * 0.18, op = o.open || 0, fur = '#e6b45a'; limb(0.14, fur, c => { c.moveTo(-1.05, -0.2); c.bezierCurveTo(-1.8, 0, -1.5, -0.9 + k, -1.95, -1 + k); }); shape('#8a4a24', oval(-2, -1.05 + k, 0.2, 0.26, 0.6), 0.06);
      for (const [x, s] of [[-0.85, 1], [-0.55, -1], [0.3, 1], [0.62, -1]]) { limb(0.28, fur, c => { c.moveTo(x, 0.1); c.lineTo(x + k * s, 0.72); }); shape('#f5dca0', oval(x + k * s + 0.08, 0.78, 0.22, 0.12), 0.06); }
      shape(fur, c => { c.moveTo(-1.15, 0.3); c.bezierCurveTo(-1.4, -0.75, -0.4, -0.7, 0.6, -0.65); c.lineTo(0.8, 0.3); c.quadraticCurveTo(-0.2, 0.55, -1.15, 0.3); }, 0.08); wash('#fff2d2', -0.2, 0.3, 0.7, 0.11, 0.9);
      const mane = (r, col) => shape(col, c => { for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, q = r * (1 + Math.sin(o.t * 3 + i) * 0.03); const x = 0.75 + Math.cos(a) * q, y = -0.55 + Math.sin(a) * q; if (i) c.quadraticCurveTo(0.75 + Math.cos(a - 0.22) * q * 1.24, -0.55 + Math.sin(a - 0.22) * q * 1.24, x, y); else c.moveTo(x, y); } }, 0.08); mane(0.92, '#8a4a24'); mane(0.72, '#b5662e');
      for (const x of [0.3, 1.2]) shape(fur, oval(x, -1.05, 0.17, 0.17), 0.06); shape('#efc470', oval(0.75, -0.55, 0.62, 0.6), 0.07); shape('#fff2d2', oval(0.8, -0.24, 0.34, 0.23), 0.05);
      if (op) { shape('#a33c44', oval(0.8, -0.1, 0.27, 0.1 + op * 0.2), 0.06); for (const x of [0.66, 0.94]) shape('#fffbe8', poly(x - 0.06, -0.16, x + 0.06, -0.16, x, 0.05), 0.03); } else line(0.055, INK, c => { c.moveTo(0.58, -0.18); c.quadraticCurveTo(0.7, -0.07, 0.8, -0.22); c.quadraticCurveTo(0.9, -0.07, 1.02, -0.18); });
      shape('#7d3f35', poly(0.66, -0.44, 0.94, -0.44, 0.8, -0.28), 0.05); eye(0.5, -0.64, 0.17, o); eye(1.04, -0.64, 0.17, o, -1); sweat(-0.2, -1.2, o);
    },
    moray(o) {
      const op = o.open || 0, y = x => Math.sin(x * 2 + o.t * 5) * 0.2 * Math.min(1, (0.7 - x) * 0.7), body = c => { c.moveTo(-2.8, y(-2.8) + 0.15); for (let x = -2.6; x <= 0.5; x += 0.2) c.lineTo(x, y(x) + 0.1); };
      line(0.95, INK, body); line(0.8, '#7f9a3c', body); for (let x = -2.6; x < 0.3; x += 0.33) { wash('#3f4f22', x, y(x) - 0.08, 0.12, 0.1, 0.8); wash('#dbe07a', x + 0.15, y(x) + 0.25, 0.08, 0.07, 0.8); } line(0.1, '#b9c95a', c => { c.moveTo(-2.7, y(-2.7) - 0.25); for (let x = -2.5; x <= 0.3; x += 0.2) c.lineTo(x, y(x) - 0.32); });
      shape('#a33c44', poly(0.5, 0, 1.35, -0.2 - 0.25 * op, 1.05, 0.2, 1.3, 0.35 + 0.35 * op, 0.4, 0.55), 0.07); for (const x of [0.95, 1.12, 1.28]) shape('#fffbe8', poly(x - 0.05, -0.14 - 0.2 * op, x + 0.05, -0.16 - 0.22 * op, x, 0.06 - 0.12 * op), 0.03);
      shape('#8fae48', c => { c.moveTo(0.1, -0.3); c.bezierCurveTo(0.3, -0.75, 1.2, -0.6, 1.5, -0.1 - 0.3 * op); c.lineTo(0.75, 0.08); c.lineTo(1.35, 0.32 + 0.35 * op); c.quadraticCurveTo(0.7, 0.75, 0.05, 0.5); c.closePath(); }, 0.08); for (const [x, q] of [[0.35, 0.3], [0.6, 0.45], [0.4, -0.15]]) wash('#3f4f22', x, q, 0.1, 0.08, 0.8); eye(0.85, -0.28, 0.16, o); sweat(0.2, -0.85, o);
    },
    shark(o) {
      const k = Math.sin(o.t * (o.run ? 15 : 5)) * 0.22, op = o.open || 0; shape('#6f8da0', poly(-1.35, 0, -2.1, -0.85 + k, -1.8, k, -2, 0.55 + k), 0.08); shape('#6f8da0', c => { c.moveTo(0.35, -0.5); c.quadraticCurveTo(-0.1, -0.9, -0.3, -1.35); c.quadraticCurveTo(-0.5, -0.8, -0.45, -0.45); c.closePath(); }, 0.08);
      shape('#7f9db0', c => { c.moveTo(1.6, -0.15); c.bezierCurveTo(0.9, -0.75, -0.4, -0.7, -1.5, 0); c.bezierCurveTo(-0.6, 0.6, 0.5, 0.7, 1.15, 0.35 + op * 0.25); c.lineTo(0.85, 0.12); c.closePath(); }, 0.08); shape('#f3f7f5', c => { c.moveTo(1.12, 0.33 + op * 0.25); c.bezierCurveTo(0.4, 0.68, -0.5, 0.52, -1.3, 0.05); c.quadraticCurveTo(-0.2, 0.25, 0.85, 0.12); c.closePath(); }, 0);
      if (op) shape('#a33c44', poly(0.82, 0.1, 1.45, -0.05, 1.12, 0.35 + op * 0.25), 0.05); for (let i = 0; i < 4; i++) shape('#fffbe8', poly(0.95 + i * 0.13, 0.07 - i * 0.04, 1.07 + i * 0.13, 0.04 - i * 0.04, 1.02 + i * 0.12, 0.2 - i * 0.04), 0.03);
      for (let i = 0; i < 5; i++) wash('#4f6b80', -1 + i * 0.34, -0.25, 0.07, 0.2, 0.6, 0.3); line(0.05, '#4f6b80', c => { for (const x of [0.25, 0.38, 0.51]) { c.moveTo(x, -0.12); c.quadraticCurveTo(x - 0.08, 0.05, x, 0.2); } }); shape('#6f8da0', poly(0.2, 0.35, -0.35, 1.05, -0.3, 0.4), 0.07); eye(0.92, -0.24, 0.16, o); sweat(0.4, -0.95, o);
    },
    scorpion(o) {
      const op = o.open || 0, k = Math.sin(o.t * 11) * 0.08; for (const s of [-1, 1]) for (const x of [-0.45, -0.15, 0.15]) line(0.1, INK, c => { c.moveTo(x, s * 0.2); c.lineTo(x - 0.08 + k * s, s * 0.62); c.lineTo(x - 0.3 + k * s, s * 0.88); });
      const tail = [[-0.8, 0], [-1.25, -0.2], [-1.5, -0.65], [-1.4, -1.1], [-1.02 + op * 0.3, -1.38]]; tail.forEach(([x, y], i) => shape(i % 2 ? '#c98a3c' : '#dba04c', oval(x, y, 0.27 - i * 0.02, 0.25 - i * 0.02), 0.07)); shape('#8a3a24', c => { c.moveTo(-0.95 + op * 0.3, -1.55); c.quadraticCurveTo(-0.5 + op * 0.4, -1.6, -0.45 + op * 0.45, -1.15); c.quadraticCurveTo(-0.65 + op * 0.4, -1.32, -0.95 + op * 0.3, -1.25); c.closePath(); }, 0.05);
      for (let i = 0; i < 4; i++) shape(i % 2 ? '#dba04c' : '#c98a3c', oval(-0.6 + i * 0.27, 0, 0.24, 0.34 + i * 0.03), 0.06);
      for (const s of [-1, 1]) { const x = 1.15 + op * 0.25, y = s * (0.6 + op * 0.12), w = 0.1 + op * 0.2; limb(0.13, '#dba04c', c => { c.moveTo(0.45, s * 0.25); c.lineTo(0.7, s * 0.68); c.lineTo(x - 0.2, y); }); shape('#e8b45c', c => { c.moveTo(x - 0.28, y); c.quadraticCurveTo(x - 0.05, y - 0.4, x + 0.55, y - w); c.lineTo(x + 0.14, y); c.lineTo(x + 0.55, y + w); c.quadraticCurveTo(x - 0.05, y + 0.38, x - 0.28, y); }, 0.07); }
      shape('#e8b45c', oval(0.48, 0, 0.36, 0.36), 0.07); eye(0.62, -0.16, 0.14, o); eye(0.62, 0.16, 0.14, o, -1); sweat(0.2, -0.85, o);
    },
    eagle(o) { bird(o, '#6b4428', '#8a5a34', '#d9a24a', '#f2b33c'); },
    toucan(o) {
      const f = o.air || 0, k = Math.sin(o.t * 14) * 0.25 * f; shape('#262838', poly(-0.6, 0.2, -1.5, 0.75, -1.2, 0.9, -0.3, 0.55), 0.07); line(0.1, '#5b7fa0', c => { c.moveTo(0, 0.55); c.lineTo(0, 0.85); c.lineTo(0.2, 0.86); c.moveTo(-0.22, 0.52); c.lineTo(-0.22, 0.85); c.lineTo(0, 0.88); });
      shape('#2d3044', c => { c.moveTo(-0.85, 0.35); c.bezierCurveTo(-0.7, -0.5, 0, -0.6, 0.1, -0.85); c.bezierCurveTo(0.3, -1.3, 0.95, -1.2, 0.9, -0.7); c.bezierCurveTo(0.85, 0.2, 0.3, 0.75, -0.85, 0.35); }, 0.08); shape('#fff6e0', c => { c.moveTo(0.35, -0.5); c.quadraticCurveTo(0.9, -0.7, 0.82, -0.25); c.quadraticCurveTo(0.65, 0.2, 0.35, 0.15); c.closePath(); }, 0.04); line(0.1, '#e2553a', c => { c.moveTo(0.35, 0.18); c.quadraticCurveTo(0.6, 0.2, 0.75, -0.02); });
      const op = (o.open || 0) * 0.18; shape('#e88a2c', c => { c.moveTo(0.75, -0.68); c.lineTo(1.75, -0.42 + op); c.quadraticCurveTo(1.3, -0.28 + op, 0.75, -0.42); c.closePath(); }, 0.06); shape('#f7b23a', c => { c.moveTo(0.72, -1.02 - op * 0.4); c.quadraticCurveTo(1.7, -1.28 - op, 2.02, -0.45 - op); c.quadraticCurveTo(1.4, -0.72 - op * 0.5, 0.75, -0.6); c.closePath(); }, 0.07); wash('#e2553a', 1.8, -0.75 - op, 0.17, 0.14, 0.8, 0.8);
      shape('#3c415c', c => { c.moveTo(0.2, -0.45); c.quadraticCurveTo(-0.5 - f * 0.4, -0.5 - f * 1.3 + k, -1.05, 0.2 - f * 1.4 + k); c.quadraticCurveTo(-0.5, 0.45, 0.15, 0.15); c.closePath(); }, 0.07); shape('#5fb0dc', oval(0.55, -0.85, 0.24, 0.22), 0.04); eye(0.57, -0.85, 0.16, o); sweat(0, -1.25, o);
    },
    caiman(o) {
      const k = Math.sin(o.t * (o.run ? 14 : 5)) * 0.2, op = o.open || 0; const tail = c => { c.moveTo(-0.7, 0.05); c.bezierCurveTo(-1.3, 0.1, -1.6, k, -2.3, 0.1 + k * 1.6); }; line(0.55, INK, tail); line(0.42, '#6b7f42', tail); for (let i = 0; i < 6; i++) shape('#4b5c2e', poly(-2 + i * 0.22, -0.1 + k * (1 - i / 6), -1.9 + i * 0.22, -0.34 + k * (1 - i / 6), -1.78 + i * 0.22, -0.12 + k * (1 - i / 6)), 0.04);
      for (const [x, s] of [[-0.6, 1], [0.3, -1]]) limb(0.2, '#6b7f42', c => { c.moveTo(x, 0.3); c.lineTo(x - 0.15 + k * s, 0.66); c.lineTo(x + 0.12 + k * s, 0.74); });
      shape('#7d9450', c => { c.moveTo(-1, 0); c.bezierCurveTo(-0.7, -0.55, 0.3, -0.55, 0.6, -0.3); c.lineTo(0.6, 0.35); c.quadraticCurveTo(-0.2, 0.68, -1, 0.2); c.closePath(); }, 0.08); wash('#e2dca0', -0.15, 0.4, 0.65, 0.12, 0.9); for (let i = 0; i < 5; i++) shape('#4b5c2e', poly(-0.75 + i * 0.25, -0.34, -0.63 + i * 0.25, -0.6, -0.5 + i * 0.25, -0.38), 0.04);
      shape('#a3b46a', c => { c.moveTo(0.4, 0.1); c.lineTo(1.85, 0.12 + op * 0.45); c.quadraticCurveTo(1.4, 0.45 + op * 0.4, 0.4, 0.42); c.closePath(); }, 0.07); if (op) shape('#a33c44', poly(0.55, 0.08, 1.7, -0.1 - op * 0.3, 1.7, 0.14 + op * 0.4), 0.04); shape('#7d9450', c => { c.moveTo(0.35, -0.3); c.quadraticCurveTo(0.65, -0.62, 0.95, -0.32); c.quadraticCurveTo(1.5, -0.28 - op * 0.2, 1.95, -0.2 - op * 0.45); c.quadraticCurveTo(2.02, 0 - op * 0.4, 1.85, 0.05 - op * 0.35); c.lineTo(0.4, 0.16); c.closePath(); }, 0.08);
      for (let i = 0; i < 6; i++) shape('#fffbe8', poly(0.85 + i * 0.17, 0.07 - op * i * 0.06, 0.95 + i * 0.17, 0.06 - op * i * 0.065, 0.9 + i * 0.17, 0.22 - op * i * 0.06), 0.025); g.fillStyle = INK; g.beginPath(); g.arc(1.8, -0.2 - op * 0.42, 0.05, 0, TAU); g.fill(); eye(0.68, -0.4, 0.17, o); sweat(0.2, -0.85, o);
    },
    seal(o) {
      const k = Math.sin(o.t * (o.run ? 13 : 5)) * 0.18, op = o.open || 0; shape('#7f8c98', poly(-1.3, 0.2, -2.05, -0.2 + k, -1.75, 0.25 + k * 0.5, -2, 0.62 + k), 0.07);
      shape('#94a3ae', c => { c.moveTo(1.55, -0.3 - op * 0.1); c.quadraticCurveTo(1.1, -0.85, 0.6, -0.62); c.bezierCurveTo(-0.1, -0.5, -0.8, -0.45, -1.45, 0.2); c.bezierCurveTo(-0.6, 0.72, 0.5, 0.75, 0.95, 0.15 + op * 0.2); c.quadraticCurveTo(1.3, 0.1 + op * 0.3, 1.45, 0 + op * 0.25); c.lineTo(1, -0.12); c.closePath(); }, 0.08); shape('#eef1ec', c => { c.moveTo(0.95, 0.12 + op * 0.2); c.bezierCurveTo(0.5, 0.7, -0.5, 0.65, -1.2, 0.3); c.quadraticCurveTo(-0.2, 0.3, 0.95, 0.12); }, 0);
      for (const [x, y, r] of [[-0.8, 0.05, 0.1], [-0.45, -0.1, 0.12], [-0.1, 0.1, 0.09], [0.15, -0.25, 0.12], [0.4, 0, 0.09], [-0.25, 0.42, 0.08], [0.3, 0.38, 0.09], [0.55, -0.4, 0.08]]) wash('#46535f', x, y, r, r * 0.8, 0.8); if (op) shape('#a33c44', poly(0.98, -0.1, 1.48, -0.18 - op * 0.1, 1.4, 0.02 + op * 0.22), 0.05); for (const x of [1.12, 1.28, 1.42]) shape('#fffbe8', poly(x - 0.05, -0.15, x + 0.05, -0.17, x, 0.0), 0.03);
      shape('#7f8c98', c => { c.moveTo(0.25, 0.4); c.quadraticCurveTo(0.1, 0.85 + k, -0.4, 0.95 + k); c.quadraticCurveTo(-0.3, 0.5, 0, 0.35); c.closePath(); }, 0.07); g.fillStyle = INK; g.beginPath(); g.arc(1.52, -0.34 - op * 0.1, 0.08, 0, TAU); g.fill(); eye(1.02, -0.44, 0.15, o); sweat(0.4, -0.95, o);
    },
    orca(o) {
      const k = Math.sin(o.t * (o.run ? 13 : 4)) * 0.2, op = o.open || 0; shape('#232b3a', poly(-1.35, 0, -2.1, -0.6 + k, -1.85, k, -2.1, 0.5 + k), 0.08); shape('#232b3a', c => { c.moveTo(0.15, -0.55); c.quadraticCurveTo(-0.15, -1, -0.5, -1.55); c.quadraticCurveTo(-0.6, -0.9, -0.6, -0.45); c.closePath(); }, 0.08);
      shape('#2f394b', c => { c.moveTo(1.55, -0.02 - op * 0.2); c.bezierCurveTo(1.3, -0.75, 0, -0.85, -1.5, 0); c.bezierCurveTo(-0.6, 0.7, 0.7, 0.8, 1.35, 0.35 + op * 0.25); c.lineTo(0.95, 0.12); c.closePath(); }, 0.08); shape('#fbf8ee', c => { c.moveTo(1.3, 0.33 + op * 0.25); c.bezierCurveTo(0.7, 0.78, 0, 0.6, -0.75, 0.35); c.quadraticCurveTo(-0.3, 0.05, -0.1, 0.32); c.quadraticCurveTo(0.4, 0.3, 0.95, 0.12); c.closePath(); }, 0);
      if (op) shape('#a33c44', poly(0.93, 0.1, 1.5, -0.05 - op * 0.18, 1.32, 0.34 + op * 0.22), 0.05); for (const x of [1.08, 1.22, 1.36]) shape('#fffbe8', poly(x - 0.06, 0.02 - op * 0.08, x + 0.06, 0 - op * 0.1, x, 0.17 - op * 0.06), 0.03); shape('#fbf8ee', oval(0.62, -0.36, 0.3, 0.13, 0.25), 0.03); wash('#8fa0b8', -0.35, -0.48, 0.4, 0.08, 0.7, -0.15); shape('#232b3a', c => { c.moveTo(0.25, 0.4); c.quadraticCurveTo(0.1, 1.05, -0.45, 1.05 + k); c.quadraticCurveTo(-0.35, 0.55, -0.05, 0.4); c.closePath(); }, 0.07); eye(1, -0.24, 0.14, o); sweat(0.5, -1, o);
    },
  };
  function bird(o, dark, body, head, beak) {
    const f = o.air || 0, k = Math.sin(o.t * 9) * 0.2 * f; shape(dark, poly(-0.6, 0.1, -1.55, 0.25, -1.45, 0.6, -0.45, 0.45), 0.07); for (const x of [-0.05, 0.25]) line(0.12, beak, c => { c.moveTo(x, 0.4); c.lineTo(x + 0.05, 0.75); c.lineTo(x + 0.25, 0.85); c.moveTo(x + 0.05, 0.75); c.lineTo(x - 0.1, 0.86); });
    const wingAt = (s, col) => shape(col, c => { c.moveTo(0.35, -0.5); c.quadraticCurveTo(-0.1 + s * f * 0.7, -0.9 - f * 1.3 + k, -0.9 + s * f * 0.9, -0.2 - f * 1.7 + k); for (let i = 1; i < 6; i++) c.lineTo(-0.95 + s * f * 0.9 + i * 0.2, (i % 2 ? 0.25 : 0.05) - f * (1.7 - i * 0.28) + k); c.closePath(); }, 0.07);
    if (f > 0.05) wingAt(1, dark); shape(body, c => { c.moveTo(-0.85, 0.3); c.bezierCurveTo(-0.6, -0.6, 0.2, -0.6, 0.35, -0.95); c.lineTo(0.95, -0.7); c.bezierCurveTo(0.95, 0.1, 0.3, 0.75, -0.85, 0.3); }, 0.08); for (const [x, y] of [[0.35, -0.1], [0.55, -0.3], [0.2, 0.2], [0.5, 0.1]]) line(0.05, dark, c => { c.moveTo(x - 0.08, y); c.lineTo(x, y + 0.1); c.lineTo(x + 0.08, y); }); wingAt(-0.6, dark);
    shape(head, c => { c.moveTo(0.2, -0.62); c.lineTo(0.05, -0.95); c.lineTo(0.28, -1); c.quadraticCurveTo(0.45, -1.5, 0.95, -1.3); c.quadraticCurveTo(1.25, -1.1, 1.05, -0.75); c.lineTo(0.85, -0.45); c.lineTo(0.68, -0.6); c.lineTo(0.5, -0.4); c.closePath(); }, 0.08);
    shape(beak, c => { c.moveTo(1.05, -1.18); c.quadraticCurveTo(1.55, -1.18, 1.5, -0.68); c.quadraticCurveTo(1.3, -0.88, 1.02, -0.85); c.closePath(); }, 0.06); eye(0.82, -1.05, 0.15, { ...o, angry: !o.scared }); sweat(0, -1.3, o);
  }

  // ---- The places ---------------------------------------------------------------------------
  const noise = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }; // same picture every time
  function tile(base, spots, seed, size = 1024) { // a wash that repeats without a seam
    const c = document.createElement('canvas'); c.width = c.height = size; const p = c.getContext('2d');
    p.fillStyle = base; p.fillRect(0, 0, size, size);
    for (let i = 0; i < 70; i++) {
      const x = noise(seed + i) * size, y = noise(seed + i + 200) * size, r = 60 + noise(seed + i + 400) * 170, col = spots[i % spots.length];
      for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
        if (x + dx + r < 0 || x + dx - r > size || y + dy + r < 0 || y + dy - r > size) continue;
        const gr = p.createRadialGradient(x + dx, y + dy, r * 0.2, x + dx, y + dy, r); // paint pools at its edge
        gr.addColorStop(0, col + '24'); gr.addColorStop(0.82, col + '30'); gr.addColorStop(0.93, col + '4a'); gr.addColorStop(1, col + '00');
        p.fillStyle = gr; p.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
    return c;
  }
  function paper() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const p = c.getContext('2d'), d = p.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 236 + noise(i) * 19; d.data[i] = v; d.data[i + 1] = v - 2; d.data[i + 2] = v - 7; d.data[i + 3] = 255; }
    p.putImageData(d, 0, 0); return c;
  }
  const props = { // drawn at radius 1, feet at y = 0
    lily(o) { shape('#8cc152', c => { c.moveTo(0, 0); c.ellipse(0, 0, 1, 0.68, 0, 0.35, TAU - 0.1); c.closePath(); }, 0.045, '#4d7d38'); wash('#c8e27a', -0.25, -0.18, 0.5, 0.24, 0.6); line(0.025, '#5d9040', c => { for (let a = 0.8; a < 6; a += 0.75) { c.moveTo(0, 0); c.lineTo(Math.cos(a) * 0.82, Math.sin(a) * 0.54); } });
      if (o.v > 0.55) for (let i = 0; i < 7; i++) shape(i % 2 ? '#ffd3de' : '#fff0f3', oval(-0.3 + Math.cos(i * 0.9) * 0.16, -0.22 + Math.sin(i * 0.9) * 0.1, 0.17, 0.08, i * 0.9), 0.02, '#b8697c'); },
    reed(o) { for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.22, s = Math.sin(o.t * 1.2 + i + o.v * 9) * 0.07; line(0.09, i % 2 ? '#6d9c44' : '#86b04f', c => { c.moveTo(x, 0); c.quadraticCurveTo(x * 1.2, -0.9, x * 1.7 + s, -1.5 - (i % 3) * 0.25); }); if (i % 2) shape('#96623a', oval(x * 1.6 + s, -1.45 - (i % 3) * 0.2, 0.08, 0.26, x * 0.2), 0.03); } },
    grass(o) { for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.17, s = Math.sin(o.t * 1.5 + i + o.v * 9) * 0.06; line(0.07, i % 2 ? o.a : o.b, c => { c.moveTo(x, 0); c.quadraticCurveTo(x, -0.4, x * 2 + s, -0.75 - (i % 2) * 0.2); }); } },
    flower(o) { line(0.06, '#6d9c44', c => { c.moveTo(0, 0); c.lineTo(0, -0.6); }); for (let i = 0; i < 5; i++) shape(o.v > 0.5 ? '#ffe28a' : '#f7b1c0', oval(Math.cos(i * 1.257) * 0.2, -0.7 + Math.sin(i * 1.257) * 0.2, 0.16, 0.13, i * 1.257), 0.025, '#b36a55'); shape('#e88a3a', oval(0, -0.7, 0.1, 0.1), 0.02); },
    leaf(o) { shape(o.v > 0.6 ? '#e2673a' : o.v > 0.3 ? '#e9a13c' : '#c9482f', c => { c.moveTo(0.5, 0); c.lineTo(0.15, -0.12); c.lineTo(0.12, -0.45); c.lineTo(-0.12, -0.18); c.lineTo(-0.5, -0.2); c.lineTo(-0.25, 0.05); c.lineTo(-0.35, 0.38); c.lineTo(0.02, 0.18); c.lineTo(0.3, 0.36); c.lineTo(0.2, 0.1); c.closePath(); }, 0.03, '#8a3a24'); },
    rock(o) { wash('#2f2a3a', 0.05, 0.12, 1.08, 0.42, 0.25);
      shape(o.a || '#a9a79f', c => { c.moveTo(-1, 0.1); c.lineTo(-0.82, -0.6 - o.v * 0.15); c.lineTo(-0.3, -0.98); c.lineTo(0.42, -0.9 + o.v * 0.12); c.lineTo(0.9, -0.42); c.lineTo(1, 0.15); c.quadraticCurveTo(0, 0.62, -1, 0.1); }, 0.055);
      shape(o.b || '#cfccc0', poly(-0.78, -0.56 - o.v * 0.12, -0.3, -0.92, 0.38, -0.84 + o.v * 0.1, 0.05, -0.5, -0.45, -0.38), 0); line(0.035, 'rgba(61,43,43,.45)', c => { c.moveTo(0.05, -0.5); c.lineTo(0.2, -0.1); c.lineTo(0.1, 0.2); c.moveTo(0.2, -0.1); c.lineTo(0.55, -0.02); });
      if (o.moss) { wash('#7ea04b', -0.35, -0.78, 0.38, 0.13, 0.85, -0.4); wash('#7ea04b', 0.6, 0.08, 0.28, 0.1, 0.7); } },
    tree(o) { wash('#2f2a3a', 0.1, 0.05, 1.3, 0.45, 0.25); limb(0.42, '#83573a', c => { c.moveTo(0, 0); c.lineTo(0.05, -1.4); c.moveTo(0.02, -0.9); c.lineTo(0.5, -1.5); });
      const s = Math.sin(o.t + o.v * 9) * 0.03, a = o.v > 0.5 ? ['#c9482f', '#e2673a', '#f0964a'] : ['#c9812c', '#e9a13c', '#f6c663'];
      const puff = (x, y, r, col) => shape(col, c => { for (let i = 0; i <= 9; i++) { const q = i / 9 * TAU, w = r * (i % 2 ? 1 : 0.86); const px = x + s + Math.cos(q) * w, py = y + Math.sin(q) * w * 0.85; if (i) c.quadraticCurveTo(x + s + Math.cos(q - 0.35) * r * 1.16, y + Math.sin(q - 0.35) * r, px, py); else c.moveTo(px, py); } }, 0.05, '#7d3423');
      puff(-0.55, -1.75, 0.72, a[0]); puff(0.65, -1.85, 0.7, a[0]); puff(0.05, -2.35, 0.8, a[1]); wash(a[2], -0.1, -2.6, 0.42, 0.24, 0.8); wash(a[2], 0.6, -2.1, 0.25, 0.14, 0.6); },
    fir(o) { wash('#2f2a3a', 0.1, 0.05, 1.1, 0.4, 0.25); limb(0.3, '#7a5238', c => { c.moveTo(0, 0); c.lineTo(0, -0.7); }); const s = Math.sin(o.t + o.v * 9) * 0.03, g1 = o.v > 0.5 ? '#3f6f52' : '#4d7d50'; for (let i = 0; i < 3; i++) { const y = -0.45 - i * 0.75, w = 1.05 - i * 0.26; shape(i % 2 ? '#5f8f5c' : g1, c => { c.moveTo(-w, y); c.quadraticCurveTo(-w * 0.4, y - 0.4, s * i, y - 1.15); c.quadraticCurveTo(w * 0.4, y - 0.4, w, y); for (let j = 1; j < 6; j++) c.lineTo(w - j * w / 3, y + (j % 2 ? 0.14 : 0)); c.closePath(); }, 0.05, '#2b4a38'); wash('#a9c983', -w * 0.25, y - 0.4, w * 0.2, 0.2, 0.5, 0.6); } },
    mushroom(o) { for (const [x, k] of [[0.45, 0.6], [-0.1, 1]]) { shape('#fff2d8', c => { c.moveTo(x - 0.15 * k, 0); c.lineTo(x - 0.1 * k, -0.6 * k); c.lineTo(x + 0.12 * k, -0.6 * k); c.lineTo(x + 0.18 * k, 0); c.closePath(); }, 0.05); shape(o.v > 0.5 ? '#d8402f' : '#c9824a', c => { c.moveTo(x - 0.55 * k, -0.5 * k); c.bezierCurveTo(x - 0.45 * k, -1.2 * k, x + 0.5 * k, -1.2 * k, x + 0.58 * k, -0.5 * k); c.quadraticCurveTo(x, -0.35 * k, x - 0.55 * k, -0.5 * k); }, 0.05); for (const [a, b] of [[-0.22, -0.72], [0.12, -0.88], [0.3, -0.64]]) shape('#fff6e6', oval(x + a * k, b * k, 0.08 * k, 0.06 * k), 0); } },
    fern(o) { for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52 + Math.sin(o.t * 1.2 + i) * 0.03, x = Math.cos(a), y = Math.sin(a); line(0.06, '#4b7a42', c => { c.moveTo(0, 0); c.quadraticCurveTo(x * 0.5, y * 0.9, x, y * 0.8); }); for (let j = 1; j < 6; j++) { const q = j / 6; for (const s of [-1, 1]) shape(i % 2 ? '#6fa04f' : '#5a8f4a', oval(x * q + s * 0.07 * y, y * q * (1.15 - q * 0.35) - s * 0.07 * x, 0.15 * (1.1 - q), 0.05, a + s * 0.9), 0); } } },
    baobab(o) { wash('#2f2a3a', 0.1, 0.05, 1.3, 0.42, 0.25); shape('#b08a68', c => { c.moveTo(-0.85, 0.1); c.bezierCurveTo(-0.45, -0.4, -0.75, -1.2, -0.5, -1.7); c.lineTo(-1.1, -2.35); c.lineTo(-0.95, -2.45); c.lineTo(-0.3, -1.95); c.lineTo(-0.1, -2.6); c.lineTo(0.08, -2.6); c.lineTo(0.25, -1.95); c.lineTo(0.95, -2.5); c.lineTo(1.08, -2.38); c.lineTo(0.5, -1.7); c.bezierCurveTo(0.75, -1.2, 0.5, -0.4, 0.9, 0.1); c.quadraticCurveTo(0, 0.35, -0.85, 0.1); }, 0.06); line(0.04, '#7d5a42', c => { for (const x of [-0.35, 0, 0.3]) { c.moveTo(x, -0.1); c.quadraticCurveTo(x * 0.7, -0.8, x * 0.9, -1.5); } }); for (const [x, y, r] of [[-1.05, -2.5, 0.42], [0, -2.75, 0.5], [1.05, -2.55, 0.42]]) { shape('#8a9c48', oval(x, y, r, r * 0.55), 0.045, '#57652c'); wash('#c5d077', x - 0.1, y - 0.12, r * 0.5, r * 0.2, 0.7); } },
    acacia(o) { wash('#2f2a3a', 0.1, 0.05, 1.4, 0.42, 0.22); const s = Math.sin(o.t + o.v * 9) * 0.03; limb(0.2, '#7d5636', c => { c.moveTo(0, 0); c.quadraticCurveTo(-0.15, -0.9, -0.1, -1.2); c.lineTo(-0.85, -2.05); c.moveTo(-0.1, -1.2); c.lineTo(0.1, -2.1); c.moveTo(-0.1, -1.2); c.lineTo(0.95, -1.95); }); shape('#7f9440', c => { c.moveTo(-1.65 + s, -2); c.bezierCurveTo(-1.4, -2.65, -0.6, -2.5, -0.1 + s, -2.72); c.bezierCurveTo(0.6, -2.85, 1.4, -2.55, 1.75 + s, -1.95); c.quadraticCurveTo(0.9, -1.8, 0.1, -1.98); c.quadraticCurveTo(-0.8, -1.8, -1.65 + s, -2); }, 0.055, '#4b5a26'); wash('#c5cf6c', -0.3, -2.45, 0.8, 0.13, 0.7); wash('#5d7030', 0.5, -2.05, 0.7, 0.1, 0.5); },
    bush(o) { wash('#6b4a20', 0, 0, 1.15, 0.4, 0.3); for (let i = 0; i < 15; i++) { const x = (i - 7) * 0.145, h = 0.75 + (i * 7 % 5) * 0.1, s = Math.sin(o.t * 1.6 + i * 0.6 + o.v * 9) * 0.07; line(0.1, ['#b98f3a', '#d9b354', '#c9a044'][i % 3], c => { c.moveTo(x, 0.12 + (i % 3) * 0.08); c.quadraticCurveTo(x, -h * 0.5, x * 1.3 + s, -h); }); if (i % 4 === 1) shape('#f0d890', oval(x * 1.32 + s, -h - 0.05, 0.05, 0.15, x * 0.3), 0.02, '#9a7430'); } },
    coral(o) { wash('#1f4f66', 0.05, 0.1, 1.05, 0.4, 0.3); const col = o.v > 0.66 ? ['#e8708a', '#ffb0bd'] : o.v > 0.33 ? ['#f2913d', '#ffc98a'] : ['#a878cf', '#d8b4ee']; const arm = (w, c0) => line(w, c0, c => { for (const [a, b, x, y] of [[-0.25, -0.5, -0.9, -1.05], [-0.1, -0.7, -0.35, -1.45], [0.1, -0.6, 0.4, -1.4], [0.25, -0.45, 0.95, -0.95], [-0.45, -0.4, -1, -0.35], [0.4, -0.35, 1, -0.3]]) { c.moveTo(0, 0.15); c.lineTo(a, b); c.lineTo(x, y); } }); arm(0.42, INK); arm(0.31, col[0]); for (const [x, y] of [[-0.9, -1.05], [-0.35, -1.45], [0.4, -1.4], [0.95, -0.95], [-0.2, -0.5], [0.2, -0.3]]) wash(col[1], x, y, 0.1, 0.1, 0.9); },
    fan(o) { const s = Math.sin(o.t * 1.1 + o.v * 9) * 0.06, c0 = o.v > 0.5 ? '#c85a9a' : '#e2a43c'; for (let i = 0; i < 7; i++) { const a = -2.5 + i * 0.31; line(0.07, c0, c => { c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * 0.6, Math.sin(a) * 0.8, Math.cos(a) + s, Math.sin(a) * 1.15); }); } line(0.04, c0, c => { for (const r of [0.5, 0.75, 0.98]) for (let i = 0; i <= 8; i++) { const a = -2.5 + i * 0.235; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r + s * r, Math.sin(a) * r * 1.15); } }); },
    kelp(o) { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.26, s = k => Math.sin(o.t * 1.3 + i + k + o.v * 9) * 0.12; line(0.13, i % 2 ? '#4f8f5a' : '#3f7a5c', c => { c.moveTo(x, 0.05); c.bezierCurveTo(x + s(0), -0.6, x - s(1), -1.1, x + s(2), -1.6 - (i % 3) * 0.25); }); for (let j = 1; j < 5; j++) shape(i % 2 ? '#6fae62' : '#5a9a68', oval(x + (j % 2 ? 0.13 : -0.13) + s(j * 0.5) * 0.7, -j * 0.34, 0.15, 0.06, j % 2 ? -0.5 : 0.5), 0); } },
    starfish(o) { shape(o.v > 0.5 ? '#f08a5a' : '#e2667a', c => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 0.4 : 1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, 0.08, '#8a3a34'); for (let i = 0; i < 5; i++) wash('#fff0d8', Math.cos(i * TAU / 5) * 0.45, Math.sin(i * TAU / 5) * 0.45, 0.09, 0.09, 0.8); },
    cactus(o) { wash('#6b3a20', 0.1, 0.05, 0.9, 0.35, 0.28); const p = c => { c.moveTo(0, 0.05); c.lineTo(0, -2.2); c.moveTo(0, -0.85); c.quadraticCurveTo(-0.7, -0.8, -0.72, -1.55); if (o.v > 0.35) { c.moveTo(0, -1.15); c.quadraticCurveTo(0.68, -1.1, 0.7, -1.85); } }; line(0.66, INK, p); line(0.55, '#5f9a5c', p); line(0.04, '#3a6b44', c => { for (const x of [-0.12, 0.08]) { c.moveTo(x, 0.1); c.lineTo(x, -2.25); } c.moveTo(-0.72, -1.6); c.quadraticCurveTo(-0.68, -0.95, -0.2, -0.85); }); line(0.07, '#b5d690', c => { c.moveTo(-0.2, -0.3); c.lineTo(-0.2, -2.1); }); for (const [x, y] of [[-0.1, -2.5], [0.12, -2.48], [-0.72, -1.86]]) shape('#f7a8c0', oval(x, y, 0.12, 0.1), 0.03); },
    agave(o) { for (let i = 0; i < 9; i++) { const a = -2.95 + i * 0.35, l = 0.75 + Math.sin(i * 0.39) * 0.35; shape(i % 2 ? '#7fae98' : '#5f927f', c => { c.moveTo(-0.14, 0.05); c.quadraticCurveTo(Math.cos(a) * l * 0.6 - 0.1, Math.sin(a) * l * 0.6, Math.cos(a) * l * 1.15, Math.sin(a) * l); c.quadraticCurveTo(Math.cos(a) * l * 0.6 + 0.12, Math.sin(a) * l * 0.5, 0.14, 0.05); }, 0.035, '#33594c'); } },
    barrel(o) { wash('#6b3a20', 0.05, 0.08, 0.8, 0.28, 0.28); shape('#6fa35a', oval(0, -0.45, 0.68, 0.62), 0.06); line(0.045, '#3f6f3c', c => { for (const x of [-0.4, -0.15, 0.15, 0.4]) { c.moveTo(x * 0.5, -1.02); c.quadraticCurveTo(x * 1.6, -0.45, x * 0.6, 0.12); } }); for (const x of [-0.2, 0.05, 0.28]) shape('#f2b33c', oval(x, -1.05, 0.13, 0.12), 0.03); },
    pebble(o) { for (const [x, y, r] of [[-0.4, 0, 0.4], [0.35, 0.1, 0.3], [0.05, -0.3, 0.22]]) shape(o.b || '#e3c9a0', oval(x, y, r, r * 0.65), 0.05, 'rgba(61,43,43,.5)'); },
    kapok(o) { wash('#1f2a2a', 0.1, 0.05, 1.3, 0.45, 0.3); shape('#8f7458', c => { c.moveTo(-0.95, 0.15); c.quadraticCurveTo(-0.35, -0.2, -0.28, -1.5); c.lineTo(0.28, -1.5); c.quadraticCurveTo(0.35, -0.2, 1, 0.15); c.lineTo(0.35, 0.05); c.lineTo(0.05, 0.28); c.lineTo(-0.3, 0.05); c.closePath(); }, 0.055); const s = Math.sin(o.t + o.v * 9) * 0.03; for (const [x, y, r, col] of [[-0.75, -1.7, 0.75, '#2f7a4a'], [0.8, -1.75, 0.72, '#2f7a4a'], [0, -2.25, 0.95, '#479a55']]) shape(col, c => { for (let i = 0; i <= 9; i++) { const q = i / 9 * TAU, a = x + s + Math.cos(q) * r, b = y + Math.sin(q) * r * 0.7; i ? c.quadraticCurveTo(x + s + Math.cos(q - 0.35) * r * 1.25, y + Math.sin(q - 0.35) * r * 0.9, a, b) : c.moveTo(a, b); } }, 0.05, '#1f4a30'); wash('#9ad67a', -0.2, -2.55, 0.5, 0.18, 0.7); line(0.05, '#5f9a4a', c => { for (const x of [-0.9, 0.55, 1.05]) { c.moveTo(x, -1.45); c.quadraticCurveTo(x + 0.1, -1, x + s * 3, -0.65); } }); },
    bigleaf(o) { for (const [x, a, k] of [[-0.45, -2.3, 0.9], [0.5, -0.85, 0.85], [0, -1.55, 1.1]]) { const s = a + Math.sin(o.t * 1.1 + x * 5) * 0.04; g.save(); g.rotate(s); g.scale(k, k); shape(x ? '#3f8f4f' : '#5cb060', c => { c.moveTo(0.1, 0); c.bezierCurveTo(0.3, -0.6, 1, -0.45, 1.25, 0); c.bezierCurveTo(1, 0.45, 0.3, 0.6, 0.1, 0); }, 0.045, '#1f5a34'); line(0.035, '#b9e08a', c => { c.moveTo(0, 0); c.lineTo(1.15, 0); for (const q of [0.4, 0.65, 0.9]) { c.moveTo(q - 0.12, 0); c.lineTo(q + 0.05, -0.28); c.moveTo(q - 0.12, 0); c.lineTo(q + 0.05, 0.28); } }); g.restore(); } },
    heliconia(o) { line(0.08, '#3f8f4f', c => { c.moveTo(0, 0); c.quadraticCurveTo(0.1, -0.7, 0, -1.4); }); for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = -0.55 - i * 0.24; shape('#e2402f', c => { c.moveTo(0, y); c.quadraticCurveTo(s * 0.35, y + 0.08, s * 0.55, y - 0.25); c.quadraticCurveTo(s * 0.2, y - 0.2, 0, y - 0.2); }, 0.035, '#7d1f1a'); wash('#ffd45c', s * 0.42, y - 0.17, 0.1, 0.04, 1, -s * 0.8); } },
    ice(o) { wash('#2f5a7a', 0.05, 0.12, 1.1, 0.4, 0.28); const h = 1.1 + o.v * 0.7; shape('#cfe9f4', c => { c.moveTo(-1, 0.1); c.lineTo(-0.75, -h * 0.6); c.lineTo(-0.3, -h); c.lineTo(0.2, -h * 0.72); c.lineTo(0.55, -h * 0.9); c.lineTo(1, 0.12); c.quadraticCurveTo(0, 0.5, -1, 0.1); }, 0.055, '#4f7f9c'); shape('#f7fdff', poly(-0.72, -h * 0.58, -0.3, -h * 0.95, 0.18, -h * 0.7, -0.1, -h * 0.35), 0); shape('#9fcde2', poly(0.2, -h * 0.7, 0.55, -h * 0.86, 0.93, 0.1, 0.35, 0.25), 0); line(0.03, '#7fb2cc', c => { c.moveTo(-0.1, -h * 0.35); c.lineTo(-0.2, 0.2); c.moveTo(-0.72, -h * 0.55); c.lineTo(-0.1, -h * 0.35); }); },
    snow(o) { shape('#ffffff', c => { c.moveTo(-1, 0.2); c.quadraticCurveTo(-0.6, -0.4, -0.1, -0.2); c.quadraticCurveTo(0.4, -0.5, 1, 0.2); c.quadraticCurveTo(0, 0.45, -1, 0.2); }, 0.035, '#a9cbdc'); wash('#b9d9ea', 0.2, 0.18, 0.6, 0.09, 0.7); },
    moss(o) { for (const [x, y, r] of [[-0.4, 0, 0.45], [0.35, 0.08, 0.38], [0, -0.22, 0.32]]) { wash(o.v > 0.5 ? '#7fa05a' : '#c98a4a', x, y, r, r * 0.55, 0.75); wash('#d6dc8a', x, y - 0.08, r * 0.45, r * 0.18, 0.7); } },
  };
  // Rough coastlines, [longitude, latitude, ...], for a map with the Pacific in the middle.
  const LANDS = [
    [-9, 43, -9, 37, -2, 36.5, 3, 42, 9, 44, 16, 38, 18, 41, 14, 45, 20, 40, 23, 36.5, 27, 41, 36, 36, 35, 31, 43, 13, 52, 16, 59, 23, 50, 30, 61, 25, 67, 25, 73, 18, 77, 8, 80, 15, 88, 22, 94, 16, 98, 8, 104, 1.5, 100, 13, 107, 10, 109, 18, 118, 24, 122, 31, 120, 38, 126, 35, 129, 36, 128, 41, 138, 47, 142, 56, 156, 60, 162, 57, 170, 61, 189, 66, 178, 70, 140, 73, 105, 77, 70, 73, 45, 67, 28, 71, 12, 65, 5, 60, 11, 58, 10, 54, 1, 50, -4, 48, -1, 44],
    [-5, 50, 1, 51.5, -1, 55, -3, 58.5, -6, 56], [-6, 35.5, 10, 37, 20, 32, 32, 31, 43, 12, 51, 11.5, 40, -4, 40, -16, 33, -27, 27, -34, 18, -34, 12, -17, 9, -1, 9, 4, -4, 5, -13, 9, -17, 15, -13, 27], [44, -16, 50, -14, 47, -25, 44, -24],
    [114, -22, 122, -18, 130, -12, 136, -12, 140, -17, 142, -11, 146, -19, 153, -27, 150, -37, 144, -38.5, 137, -34, 130, -32, 118, -35, 115, -33], [131, -1, 141, -3, 150, -10, 141, -9, 134, -4], [109, 1, 117, 7, 118, 0, 114, -4], [95, 5, 104, -2, 106, -6, 102, -4], [130, 32, 136, 34, 141, 36, 142, 43, 145, 44, 140, 42, 139, 38, 133, 35.5], [173, -35, 178, -38, 172, -44, 167, -46, 172, -41],
    [192, 66, 204, 71, 232, 70, 265, 69, 275, 62, 267, 59, 280, 52, 282, 62, 300, 58, 304, 50, 294, 45, 286, 41, 279, 32, 279, 25, 275, 30, 263, 28, 262, 20, 270, 21, 272, 16, 277, 9, 281, 8, 278, 7, 270, 13, 264, 15, 254, 20, 248, 30, 243, 33, 236, 41, 236, 48, 226, 58, 210, 60, 196, 55, 202, 60], [302, 77, 306, 66, 315, 60, 322, 68, 338, 74, 330, 78],
    [282, 8, 290, 12, 300, 9, 310, 1, 325, -6, 321, -14, 312, -24, 303, -35, 295, -40, 292, -50, 292, -55, 286, -50, 287, -35, 290, -20, 279, -6, 280, 1], [-20, -71, 20, -69, 60, -67, 100, -66, 140, -67, 170, -72, 200, -76, 240, -74, 285, -73, 298, -64, 300, -70, 320, -76, 340, -73, 340, -80, -20, -80],
  ];

  return {
    INK, LANDS, props, tile, paper, noise, kinds: { ...bugs, ...hunters },
    with(c, x, y, r, flip, tilt, fn) { g = c; c.save(); c.translate(x, y); c.scale(flip ? -r : r, r); if (tilt) c.rotate(tilt); fn(); c.restore(); },
    frog, draw(kind, o) { this.kinds[kind](o); }, prop(kind, o) { props[kind](o); },
  };
})();
