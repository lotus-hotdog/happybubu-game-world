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
    if (trip > 1) { // a woven travel hat, pushed back
      g.save(); g.translate(0, -0.13);
      shape('#e2b863', c => { c.moveTo(-0.95, -0.78); c.quadraticCurveTo(-0.2, -1.05, 0.05, -1.62); c.quadraticCurveTo(0.35, -1.05, 1.08, -0.78); c.quadraticCurveTo(0.05, -0.56, -0.95, -0.78); }, 0.08);
      line(0.045, '#a97832', c => { c.moveTo(0.05, -1.55); c.lineTo(-0.5, -0.76); c.moveTo(0.05, -1.55); c.lineTo(0.06, -0.7); c.moveTo(0.05, -1.55); c.lineTo(0.62, -0.76); c.moveTo(-0.36, -1.02); c.quadraticCurveTo(0.08, -0.92, 0.5, -1.02); });
      g.restore();
    }
    sweat(1.05, -0.75, o);
  }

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
  };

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
  };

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
  };

  return {
    INK, props, tile, paper, noise, kinds: { ...bugs, ...hunters },
    with(c, x, y, r, flip, tilt, fn) { g = c; c.save(); c.translate(x, y); c.scale(flip ? -r : r, r); if (tilt) c.rotate(tilt); fn(); c.restore(); },
    frog, draw(kind, o) { this.kinds[kind](o); }, prop(kind, o) { props[kind](o); },
  };
})();
