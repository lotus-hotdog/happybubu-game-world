// PROTOTYPE - NOT FOR PRODUCTION
// Question: 몸속 신경을 두드리면 거인이 돌아눕고 몸속의 위아래가 뒤집히는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-30
// Every tuning value lives here; the game reads them live through tune.<name>. Lengths are in tiles, times in seconds.
window.CONFIG = {
  seed: 1,
  walk: { value: 4.8, min: 2, max: 9, step: 0.1 },            // tiles a second
  grip: { value: 14, min: 3, max: 40, step: 0.5 },            // how fast she reaches walking speed
  gravity: { value: 34, min: 12, max: 60, step: 1 },
  jump: { value: 2.45, min: 1, max: 5, step: 0.05 },          // height of a full jump
  fall_max: { value: 15, min: 6, max: 25, step: 0.5 },
  coyote: { value: 0.1, min: 0, max: 0.3, step: 0.01 },       // a late jump still counts
  buffer: { value: 0.12, min: 0, max: 0.3, step: 0.01 },      // an early jump still counts
  reach: { value: 1.35, min: 0.8, max: 2.5, step: 0.05 },     // hammer
  swing: { value: 0.32, min: 0.15, max: 0.8, step: 0.01 },
  push: { value: 2.3, min: 0.5, max: 5, step: 0.1 },          // shoving a brass weight
  turn: { value: 0.95, min: 0.3, max: 2.5, step: 0.05 },      // how long the giant takes to roll over
  warmth: { value: 5, min: 1, max: 9, step: 1 },              // hearts in a room
  safe_time: { value: 1.3, min: 0.3, max: 3, step: 0.1 },
  bounce: { value: 5.2, min: 2, max: 9, step: 0.1 },          // height off a cushion
  mite_speed: { value: 1.3, min: 0.3, max: 4, step: 0.1 },
  hog_speed: { value: 2.5, min: 0.5, max: 6, step: 0.1 },
  flake_speed: { value: 1, min: 0.2, max: 3, step: 0.1 },
  breath: { value: 2.3, min: 1, max: 5, step: 0.1 },          // seconds of one breath in, or out
  breath_rest: { value: 0.7, min: 0, max: 2, step: 0.1 },
  wind: { value: 6.4, min: 2, max: 14, step: 0.2 },           // speed the wind carries her at
  beat: { value: 1.7, min: 0.8, max: 4, step: 0.05 },         // seconds between heartbeats
  bead_lift: { value: 1.5, min: 0.8, max: 3, step: 0.05 },    // how strongly beads hold her up
  swim: { value: 8.6, min: 3, max: 12, step: 0.2 },
  tap_window: { value: 0.2, min: 0.08, max: 0.4, step: 0.01 },// how close to the beat a tap must land
  wolf_warn: { value: 7.2, min: 3, max: 12, step: 0.2 },      // seconds from the wolf's gesture to its blow
  guard: { value: 5, min: 2, max: 9, step: 1 },               // blows Maru can take in the last chapter
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.32, min: 0, max: 1, step: 0.02 },
};
