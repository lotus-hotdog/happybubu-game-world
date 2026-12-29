// PROTOTYPE - NOT FOR PRODUCTION
// Question: 물살을 거스른 만큼 시간이 되돌아가고 뗏목만 시간에서 벗어나는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-29
// Sound made on the spot. Plucked strings follow the raft: when time winds back, each note swells and stops, played backward.
'use strict';
let audio = null, muted = false;
function startAudio() {
  if (!audio) { try { const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(), out = ac.createGain(), mus = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; mus.gain.value = tune.music; mus.connect(out); out.connect(ac.destination);
    const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * .97 + (hash(i, 5) * 2 - 1) * .03; d[i] = v * 6; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; s.loop = true; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .5; g.gain.value = .05; s.connect(f).connect(g).connect(out); s.start(); audio = { ac, out, mus, noise: n, f, g, next: 0, i: 0 }; } catch { return; } }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; document.getElementById('snd').classList.toggle('off', m); document.getElementById('snd').setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기'); }
addEventListener('tune', () => { setMuted(muted); if (audio) audio.mus.gain.value = tune.music; });
function tone(f, dur, o = {}) { if (!audio || muted) return; const { ac } = audio, t = ac.currentTime + (o.at || 0), q = ac.createOscillator(), g = ac.createGain(), v = o.v ?? .2; q.type = o.type || 'triangle'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  if (o.back) { g.gain.setValueAtTime(.0008, t); g.gain.exponentialRampToValueAtTime(v, t + dur * .94); g.gain.linearRampToValueAtTime(0, t + dur); } else { g.gain.setValueAtTime(.0008, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur); } q.connect(g).connect(o.mus ? audio.mus : audio.out); q.start(t); q.stop(t + dur + .02); }
function hiss(dur, f, v = .2, o = {}) { if (!audio || muted) return; const { ac } = audio, t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = audio.noise; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur); b.Q.value = o.q || .8; g.gain.setValueAtTime(o.back ? .001 : v, t); g.gain.exponentialRampToValueAtTime(o.back ? v : .001, t + dur); s.connect(b).connect(g).connect(audio.out); s.start(t, .3); s.stop(t + dur + .02); }
const SFX = {
  button: () => { tone(520, .09, { v: .12 }); tone(780, .12, { v: .08, at: .04 }); }, row: () => hiss(.28, 420, .16, { to: 900 }), plant: () => { hiss(.12, 260, .4); tone(120, .16, { v: .22, to: 70 }); }, surge: () => { hiss(.45, 500, .4, { to: 1800 }); },
  take: () => { [523, 659, 784].forEach((f, i) => tone(f, .25, { at: i * .07, v: .16 })); }, knot: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .5, { at: i * .09, v: .16 })); }, step: () => { [392, 523, 659].forEach((f, i) => tone(f, .4, { at: i * .1, v: .15 })); },
  no: () => { tone(240, .14, { v: .13, to: 200 }); }, hurt: () => { hiss(.3, 300, .7, { to: 90 }); tone(170, .3, { type: 'square', v: .14, to: 60 }); }, fail: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, .5, { at: i * .18, v: .17 })); },
  rock: () => { hiss(.35, 180, .7, { to: 70 }); hiss(.5, 1500, .16, { at: .1 }); }, rockback: () => { hiss(.45, 1500, .2, { back: 1 }); hiss(.35, 90, .6, { at: .15, to: 200, back: 1 }); }, warn: () => { tone(330, .16, { type: 'square', v: .1 }); tone(330, .16, { type: 'square', v: .1, at: .22 }); }, roar: () => { tone(90, 1.1, { type: 'sawtooth', v: .2, to: 45 }); hiss(1, 240, .5, { to: 90 }); },
  bell: () => { [110, 221, 331, 467, 658].forEach((f, i) => tone(f, 5 - i * .7, { v: .24 / (i + 1), type: 'sine' })); }, drum: () => { tone(110, .9, { v: .6, to: 48, type: 'sine' }); hiss(.12, 400, .4); }, end: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, 1.6, { at: i * .14, v: .13 })); }, tie: () => { tone(660, .3, { v: .2 }); hiss(.12, 900, .3); },
};
const PENTA = [0, 2, 4, 7, 9], TUNES = [[0, 2, 4, 3, 2, -1, 1, 0], [4, 3, 2, 4, 5, -1, 3, 2], [0, 1, 2, 4, 3, 2, 1, -1], [5, 4, 2, 4, 2, 1, 0, -1], [2, -1, 1, 0, -1, 1, 2, -1], [7, 5, 4, 5, 7, 8, 7, -1], [4, 5, 7, 5, 4, 2, 4, -1]], ROOT = [196, 220, 233, 196, 174.6, 164.8, 196];
function music(scene, st) { // called every frame: looks a little ahead of the clock
  if (!audio || muted) return; const { ac } = audio, now = ac.currentTime, rate = st ? st.rew || 0 : 0, sp = Math.min(1, Math.abs(rate)); audio.g.gain.setTargetAtTime(scene === 'play' ? .035 + sp * .1 : .02, now, .2); audio.f.frequency.setTargetAtTime(rate < 0 ? 900 + sp * 500 : 420 + sp * 300, now, .25);
  if (now < audio.next - .1) return; if (audio.next < now - .5) audio.next = now + .1; const n = st ? st.n : 0, T = TUNES[n], back = rate < -.12, tense = st && (st.boss || st.surf || st.serp), beat = tense ? .23 : .46; let i = audio.i; const len = T.length * 4, k = back ? (len - 1 - i % len) : i % len, d = T[(k + (Math.floor(i / 32) % 2) * 3) % T.length];
  if (d >= 0 && (k % 4 !== 3 || tense)) { const oct = Math.floor(i / 16) % 3 === 1 ? 2 : 1, f = ROOT[n] * 2 ** ((PENTA[d % 5] + 12 * Math.floor(d / 5)) / 12) * oct; const at = audio.next - now; tone(f, 1.1, { at, v: .24, mus: 1, back }); tone(f * 2.003, .5, { at, v: .06, mus: 1, back }); } if (i % 8 === 0) tone(ROOT[n] / 2, 2.2, { at: audio.next - now, v: .2, mus: 1, type: 'sine', back }); if (tense && i % 2 === 0) tone(80, .16, { at: audio.next - now, v: .4, mus: 1, to: 45, type: 'sine' });
  audio.i++; audio.next += beat;
}
