// PROTOTYPE - NOT FOR PRODUCTION
// Question: 태엽 한 가닥을 어느 방에 감아 줄지 고르며 고래 뱃속을 뛰어다니는 일이 여섯 장 내내 새롭고 신나는가?
// Date: 2027-01-01
// Every road of the voyage: who flies there, what the weather does, and the great enemy at its end.
'use strict';
/** Chapter 0 is the prologue, one road. Chapters 1 to 6: a road, a fork (calm or storm), the great enemy. */
const ROADS = [
  [{ kind: 'road', len: 46, script: [[0.04, 'armor', 1], [0.34, 'armor', 2], [0.62, 'armor', 0], [0.66, 'armor', 1]], cap: 3, umb: [0.25] }],
  [{ kind: 'road', len: 74, pool: ['balloon', 'armor'], every: 7, cap: 3, script: [[0.03, 'balloon', 1], [0.2, 'armor', 2], [0.24, 'balloon', 0], [0.44, 'balloon', 2], [0.47, 'armor', 1], [0.62, 'armor', 0], [0.66, 'balloon', 1], [0.8, 'armor', 2], [0.83, 'balloon', 0]], umb: [0.3, 0.72], gate: 0.5 },
    { kind: 'road', len: 80, pool: ['armor', 'balloon', 'balloon', 'armor'], every: 6.5, cap: 3, mines: 11, umb: [0.25, 0.7], calm: 1, gold: 0.85 },
    { kind: 'boss', boss: 'crab' }],
  [{ kind: 'road', len: 78, pool: ['hawk', 'armor', 'hawk', 'balloon'], every: 6, cap: 3, umb: [0.35, 0.8], gate: 0.6, mines: 14 },
    { kind: 'road', len: 84, pool: ['hawk', 'balloon', 'armor'], every: 5.4, cap: 3, mines: 10, umb: [0.25, 0.75], calm: 1, gold: 0.8 },
    { kind: 'boss', boss: 'raven', mines: 1 }],
  [{ kind: 'road', len: 80, pool: ['armor', 'hawk', 'balloon'], every: 6.2, cap: 3, bolts: 9, leaks: 13, umb: [0.3, 0.8], gate: 0.45 },
    { kind: 'road', len: 86, pool: ['balloon', 'hawk', 'armor'], every: 5.6, cap: 3, bolts: 7.5, leaks: 11, umb: [0.2, 0.75], calm: 1, gold: 0.8 },
    { kind: 'boss', boss: 'eel' }],
  [{ kind: 'road', len: 82, pool: ['shark', 'armor', 'shark', 'hawk'], every: 6, cap: 3, umb: [0.3, 0.75], gate: 0.68, mines: 13 },
    { kind: 'road', len: 88, pool: ['shark', 'hawk', 'armor', 'balloon'], every: 5.4, cap: 3, mines: 11, umb: [0.2, 0.8], calm: 1, gold: 0.82 },
    { kind: 'boss', boss: 'orca' }],
  [{ kind: 'road', len: 80, pool: ['hawk', 'armor', 'balloon'], every: 6.2, cap: 3, umb: [0.35, 0.75], gate: 0.4, hush: 1, mines: 15 },
    { kind: 'road', len: 86, pool: ['balloon', 'shark', 'armor', 'hawk'], every: 5.8, cap: 3, umb: [0.25, 0.7], calm: 1, hush: 1, mines: 12, gold: 0.8 },
    { kind: 'boss', boss: 'hush', hush: 1 }],
  [{ kind: 'road', len: 86, pool: ['armor', 'balloon', 'hawk', 'shark'], every: 5.4, cap: 4, bolts: 12, mines: 12, umb: [0.25, 0.7], gate: 0.55, narrow: 0.35 },
    { kind: 'road', len: 92, pool: ['shark', 'hawk', 'armor', 'balloon'], every: 5, cap: 4, bolts: 10, leaks: 14, mines: 11, umb: [0.3, 0.8], calm: 1, gold: 0.8, narrow: 0.68 },
    { kind: 'boss', boss: 'anchor', mines: 1 }],
];
const CREWS = [['bori', 'chal'], ['bori', 'chal', 'hanui'], ['bori', 'chal', 'hanui'], ['bori', 'chal', 'hanui', 'crow'], ['bori', 'chal', 'hanui', 'crow'], ['bori', 'chal', 'hanui', 'crow'], ['bori', 'chal', 'hanui', 'crow']];
/** The options for one road. storm: the risky one, more of everything and the stars are worth more. */
function road(n, leg, storm) {
  const r = { ...ROADS[n][leg], n, leg, crew: CREWS[n], fork: n > 4 || n === 4 && leg === 2 };
  if (storm) { r.storm = 1; r.every *= 0.8; r.cap += 1; r.mines = r.mines ? r.mines * 0.7 : 9; r.bolts = r.bolts ? r.bolts * 0.8 : 13; r.umb = [...r.umb, 0.5]; }
  return r;
}
if (typeof module !== 'undefined') module.exports = { ROADS, CREWS, road };
