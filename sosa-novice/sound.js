// PROTOTYPE - NOT FOR PRODUCTION
// Question: 무서우면 눈앞이 좁아지는 규칙이 초보 운전과 주차를 재미있게 만드는가?
// Date: 2026-12-27
// All sound, made with Web Audio while it plays. Nothing starts before the first press.
'use strict';
window.SND = (() => {
  let ac = null, out, music, noiseBuf, eng, engG, engF, rain, muted = false, beat = 0, next = 0;
  const vol = k => CONFIG[k].value;
  function start() {
    if (!ac) {
      ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = muted ? 0 : vol('volume'); out.connect(ac.destination); music = ac.createGain(); music.gain.value = vol('music'); music.connect(out);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = ART.hash(i, 3) * 2 - 1;
      eng = ac.createOscillator(); eng.type = 'sawtooth'; engF = ac.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 260; engG = ac.createGain(); engG.gain.value = 0; eng.frequency.value = 40; eng.connect(engF).connect(engG).connect(out); eng.start();
      const r = ac.createBufferSource(), f = ac.createBiquadFilter(); r.buffer = noiseBuf; r.loop = true; f.type = 'highpass'; f.frequency.value = 1800; rain = ac.createGain(); rain.gain.value = 0; r.connect(f).connect(rain).connect(out); r.start();
    }
    if (ac.state === 'suspended' && ac.resume) ac.resume();
  }
  function setMuted(m) { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : vol('volume'), ac.currentTime, .02); }
  function note(f, dur, { type = 'sine', v = .3, to = 0, at = 0, dest = out, a = .006 } = {}) { if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .02); }
  function noise(dur, f0, f1, v, at = 0, q = .8) { if (!ac || muted) return; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .12); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(out); s.start(t, (t * 7) % 1); s.stop(t + dur + .02); }
  const fx = {
    ui() { note(660, .07, { type: 'triangle', v: .25 }); }, talk(k) { note([330, 330, 392, 196, 494, 392][k] || 260, .045, { type: 'triangle', v: .12 }); },
    tick(k) { note(k ? 1150 : 860, .03, { type: 'square', v: .1 }); }, gear() { noise(.06, 600, 250, .4, 0, 2); note(140, .08, { type: 'square', v: .1 }); },
    horn(big) { for (const f of big ? [196, 247] : [415, 523]) { note(f, .22, { type: 'sawtooth', v: .13 }); note(f, .3, { type: 'sawtooth', v: .13, at: .28 }); } },
    skid() { noise(.45, 1500, 700, .22, 0, 4); }, scrape() { noise(.4, 2600, 900, .4, 0, 3); }, crash() { noise(.5, 900, 80, .8); note(90, .4, { type: 'square', v: .3, to: 40 }); },
    heart(v) { note(58, .15, { v: .35 * v + .12, to: 42 }); note(52, .17, { v: .28 * v + .08, to: 38, at: .18 }); },
    inhale() { noise(1.5, 400, 1500, .14, 0, 1.4); }, exhale(good) { noise(1.1, 1300, 300, .2, 0, 1.2); if (good) [523, 659, 784].forEach((f, i) => note(f, .6, { v: .16, at: i * .09 })); },
    good() { note(784, .14, { type: 'triangle', v: .25 }); note(1047, .22, { type: 'triangle', v: .25, at: .09 }); }, bad() { note(233, .16, { type: 'square', v: .13 }); note(196, .25, { type: 'square', v: .13, at: .13 }); }, warn() { for (let i = 0; i < 2; i++) note(880, .09, { type: 'square', v: .12, at: i * .14 }); },
    stamp() { noise(.09, 300, 120, .9, 0, 1); note(120, .14, { type: 'square', v: .25, to: 70 }); [659, 784, 988, 1319].forEach((f, i) => note(f, .35, { type: 'triangle', v: .2, at: .12 + i * .08 })); },
    lose() { [392, 330, 262, 196].forEach((f, i) => note(f, .45, { type: 'triangle', v: .22, at: i * .17 })); }, siren() { note(960, .5, { type: 'triangle', v: .14 }); note(720, .5, { type: 'triangle', v: .14, at: .5 }); },
    end() { [523, 659, 784, 1047, 988, 784, 1047, 1319].forEach((f, i) => { note(f, .9, { type: 'triangle', v: .2, at: i * .18 }); note(f / 2, .9, { v: .14, at: i * .18 }); }); },
  };
  function engine(v, gas, on) { if (!ac) return; const t = ac.currentTime; eng.frequency.setTargetAtTime(34 + Math.abs(v) * 5.2 % 46 + gas * 9, t, .08); engF.frequency.setTargetAtTime(190 + gas * 260 + Math.abs(v) * 14, t, .1); engG.gain.setTargetAtTime(on ? .05 + gas * .05 : 0, t, .12); }
  // Small-town tunes: a plucked melody over two bass notes, in phrases that take turns.
  const T = { day: { b: .23, s: [262, 294, 330, 392, 440, 523, 587, 659, 784], p: ['4.5.3...2.3.1...', '0.2.3.4.5...4...', '4.5.3...6.5.4...', '3.2.1.2.0.......', '..4.4.5.7...5...', '..3.3.4.5.4.2...', '6...5...4.3.2...', '1.2.3.1.0.......'], bass: [131, 98, 110, 98] }, rain: { b: .3, s: [220, 262, 294, 330, 392, 440, 523, 587, 659], p: ['5...4...2.......', '3...2...0.......', '5...6...4...2...', '1.......0.......', '..2...3...5.....', '..4...3...2.....'], bass: [110, 87, 98, 82] }, night: { b: .33, s: [196, 233, 262, 294, 349, 392, 466, 523, 587], p: ['0.......3.......', '....2.......1...', '0.......5...4...', '....3...2.......', '......7...5.....', '....4.......3...'], bass: [98, 78, 87, 73] } };
  T.dusk = { ...T.day, b: .29 }; T.morning = { ...T.day, b: .25, bass: [131, 110, 87, 98] };
  function tick(dt, theme, tense) { if (!ac) return; next -= dt; if (next > 0) return; const m = T[theme] || T.day; next += m.b; const ph = m.p[(beat >> 4) % m.p.length], k = ph[beat % 16]; if (k !== '.') { note(m.s[+k], 1.1, { type: 'triangle', v: .42, dest: music, a: .004 }); note(m.s[+k] * 2.003, .3, { v: .12, dest: music }); } if (beat % 8 === 0) note(m.bass[(beat >> 4) % 4], 1.6, { v: .4, dest: music, a: .02 }); if (tense && beat % 2 === 0) note(m.bass[0] / 2, .12, { type: 'square', v: .1, dest: music }); beat++; }
  function weather(on) { if (ac) rain.gain.setTargetAtTime(on ? .035 : 0, ac.currentTime, .4); }
  return { start, setMuted, get muted() { return muted; }, fx, tick, engine, weather };
})();
