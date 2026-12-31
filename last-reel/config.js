// PROTOTYPE - NOT FOR PRODUCTION
// Question: 필름 칸을 잘라 순서를 바꾸면 길이 바뀌고, 불꽃의 빛이 발판이 되어 칸과 함께 옮겨 가는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-31
// Every tuning value lives here; the game reads them live through tune.<name>. Lengths are in tiles, times in seconds.
window.CONFIG = {
  seed: 1,
  walk: { value: 4.9, min: 2, max: 9, step: 0.1 },            // tiles a second
  grip: { value: 14, min: 3, max: 40, step: 0.5 },            // how fast she reaches walking speed
  air_grip: { value: 9, min: 1, max: 40, step: 0.5 },
  gravity: { value: 34, min: 12, max: 60, step: 1 },
  jump: { value: 2.3, min: 1, max: 5, step: 0.05 },           // height of a full jump
  fall_max: { value: 14, min: 6, max: 25, step: 0.5 },
  coyote: { value: 0.1, min: 0, max: 0.3, step: 0.01 },       // a late jump still counts
  buffer: { value: 0.12, min: 0, max: 0.3, step: 0.01 },      // an early jump still counts
  climb: { value: 4.4, min: 1, max: 9, step: 0.1 },           // up a strand of willow light
  hop: { value: 8, min: 2, max: 14, step: 0.2 },              // the push off the top of a strand
  embers: { value: 2, min: 1, max: 5, step: 1 },              // fireworks a brazier gives
  range: { value: 3.8, min: 2, max: 8, step: 0.1 },           // how far a firework flies
  slope: { value: 0.38, min: 0, max: 0.9, step: 0.02 },       // how steeply the slanting shot climbs: one jump reaches its light
  shot_speed: { value: 13, min: 4, max: 30, step: 0.5 },
  light: { value: 7, min: 2, max: 20, step: 0.5 },            // how long the light holds
  cloud: { value: 1.25, min: 0.5, max: 3, step: 0.05 },       // half the width of a platform of light
  willow: { value: 4.5, min: 2, max: 8, step: 0.5 },          // length of the willow strands
  lit: { value: 2.3, min: 1, max: 5, step: 0.1 },             // how far light drives shadow walls away
  blast: { value: 1.9, min: 0.5, max: 4, step: 0.1 },         // how far a burst kills a shadow
  kindle: { value: 1.6, min: 0.5, max: 4, step: 0.05 },       // how close a burst must be to light a lantern
  lives: { value: 5, min: 1, max: 9, step: 1 },
  safe_time: { value: 1.4, min: 0.3, max: 3, step: 0.1 },
  crawl: { value: 1.1, min: 0.3, max: 4, step: 0.1 },
  moth: { value: 1.9, min: 0.5, max: 5, step: 0.1 },
  tide_back: { value: 6, min: 2, max: 12, step: 0.5 },        // how far the dark falls back after it catches her
  char: { value: 1.3, min: 0.4, max: 4, step: 0.1 },          // seconds a burning cloud holds her
  boss_gap: { value: 2.2, min: 0.5, max: 6, step: 0.1 },      // rest between two blows
  boss_warn: { value: 1.7, min: 0.6, max: 4, step: 0.1 },     // from the raised hand to the blow
  boss_eye: { value: 4.4, min: 1.5, max: 9, step: 0.1 },      // how long the eye stays open
  eye_reach: { value: 1.75, min: 0.5, max: 4, step: 0.05 },
  cut_time: { value: 0.42, min: 0.1, max: 1.5, step: 0.02 },  // how long frames take to slide into place
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.3, min: 0, max: 1, step: 0.02 },
};
