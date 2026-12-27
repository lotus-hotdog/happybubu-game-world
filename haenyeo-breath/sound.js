// PROTOTYPE - NOT FOR PRODUCTION
// Question: 발차기를 아끼고 물살을 타는 것만으로 한 숨의 욕심 싸움이 재미있는가?
// Date: 2026-12-27
// All sound, made with Web Audio when it plays. Nothing starts before the first press.
'use strict';
window.SND = (() => {
  let ac = null, out, music, low, noiseBuf, muted = false, beat = 0, next = 0;
  const vol = k => CONFIG[k].value;
  function start() {
    if (!ac) {
      ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = muted ? 0 : vol('volume'); out.connect(ac.destination);
      low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 5000; // deeper is duller
      music = ac.createGain(); music.gain.value = vol('music'); music.connect(low); low.connect(out);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = ART.h(i) * 2 - 1;
      const sea = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      sea.buffer = noiseBuf; sea.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .16; lfo.frequency.value = .11; lg.gain.value = .08;
      lfo.connect(lg).connect(g.gain); sea.connect(f).connect(g).connect(music); sea.start(); lfo.start();
    }
    if (ac.state === 'suspended' && ac.resume) ac.resume();
  }
  function setMuted(m) { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : vol('volume'), ac.currentTime, .02); }
  function note(f, dur, { type = 'sine', v = .3, to = 0, at = 0, dest = out, a = .006 } = {}) {
    if (!ac || muted) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, f0, f1, v, at = 0, q = .8) {
    if (!ac || muted) return;
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .12); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, (t * 7 % 1)); s.stop(t + dur + .02);
  }
  const wood = (f = 700, v = .4, at = 0) => { note(f, .07, { type: 'triangle', v, to: f * .6, at }); noise(.04, 2400, 900, v * .5, at, 2); };
  const fx = {
    ui() { wood(620, .4); wood(900, .25, .07); },
    kick(p) { noise(.25 + p * .3, 260 + p * 200, 1100 + p * 900, .22 + p * .3); note(120, .16, { v: .22 + p * .2, to: 60 }); },
    ride() { noise(.7, 300, 1500, .14, 0, 2.5); },
    pick(n) { const s = [523, 587, 698, 784, 932, 1047, 1175][Math.min(n, 6)]; note(s, .22, { type: 'triangle', v: .34 }); note(s * 1.5, .3, { type: 'triangle', v: .2, at: .06 }); },
    pry() { wood(340, .28); },
    pop() { wood(500, .4); fx.pick(4); },
    sting() { note(420, .3, { type: 'sawtooth', v: .2, to: 90 }); noise(.22, 3000, 500, .3); },
    warn() { for (let i = 0; i < 3; i++) note(190, .1, { type: 'square', v: .14, at: i * .13 }); },
    bite() { wood(200, .6); note(260, .3, { type: 'sawtooth', v: .24, to: 60 }); },
    snag() { noise(.3, 900, 300, .35, 0, 3); note(150, .25, { type: 'square', v: .12, to: 100 }); },
    rip() { noise(.35, 700, 4000, .4, 0, 1.5); },
    heart() { note(62, .16, { v: .5, to: 44 }); note(56, .18, { v: .36, to: 40, at: .19 }); },
    surface() { noise(.5, 700, 2400, .32); },
    deposit(i) { wood(760 + i * 70, .3, i * .07); },
    whistle(good) { // ho-oi: a long breath let out through the teeth
      if (!ac || muted) return; if (!good) { noise(.5, 900, 1400, .16, 0, 5); return; }
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain();
      o.frequency.setValueAtTime(880, t); o.frequency.linearRampToValueAtTime(1010, t + .3); o.frequency.linearRampToValueAtTime(1720, t + .52); o.frequency.linearRampToValueAtTime(1560, t + 1.05);
      v.frequency.value = 6.5; vg.gain.value = 16; v.connect(vg).connect(o.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .08); g.gain.setValueAtTime(.2, t + .7); g.gain.exponentialRampToValueAtTime(.0008, t + 1.15);
      o.connect(g).connect(out); o.start(t); v.start(t); o.stop(t + 1.2); v.stop(t + 1.2); noise(1, 1500, 2600, .1, 0, 4);
    },
    blackout() { note(220, 1.3, { v: .4, to: 48 }); noise(1.2, 800, 90, .34); },
    clear() { [392, 466, 523, 698, 784].forEach((f, i) => note(f, .5, { type: 'triangle', v: .3, at: i * .11 })); wood(500, .4, .55); },
    win() { [392, 523, 587, 698, 784, 1047, 1175].forEach((f, i) => { note(f, .8, { type: 'triangle', v: .28, at: i * .14 }); note(f / 2, .8, { v: .2, at: i * .14 }); }); fx.whistle(true); },
    lose() { [392, 349, 294, 233].forEach((f, i) => note(f, .7, { type: 'triangle', v: .28, at: i * .24 })); },
    drop() { wood(300, .35); note(300, .25, { v: .2, to: 120 }); },
    tick() { wood(1100, .22); },
  };
  // Plucked strings on a five-note scale, in three phrases that take turns, with rests.
  const S = [196, 233, 262, 294, 349, 392, 466, 523, 587], A = '0..2.3..5..3.2..', B = '5.6.5..3..2.0...', D = '3..5.7..6.5..3..', E = '2...3.2.0.......';
  const SONG = [A, B, A, E, D, B, D, E].join('');
  function tick(dt, depth, tense) { // stepped by the game, so it stops when the game does
    if (!ac) return; next -= dt; if (next > 0) return;
    next += tense ? .24 : .3; const k = SONG[beat % SONG.length];
    low.frequency.setTargetAtTime(Math.max(480, 5200 - depth * 4.2), ac.currentTime, .3);
    if (k !== '.') { const f = S[+k] * (beat % 256 > 127 ? 1.5 : 1); note(f, 1.5, { type: 'triangle', v: .5, dest: music, a: .004 }); note(f * 2.003, .5, { v: .13, dest: music }); }
    if (beat % 16 === 0) note(98, 3.4, { v: .34, dest: music, a: .3 });
    beat++;
  }
  return { start, setMuted, get muted() { return muted; }, fx, tick, get on() { return !!ac; } };
})();
