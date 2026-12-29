// PROTOTYPE - NOT FOR PRODUCTION
// Question: 물살을 거스른 만큼 시간이 되돌아가고 뗏목만 시간에서 벗어나는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-29
// Every tuning value lives here; the game reads them live through tune.<name>.
window.CONFIG = {
  seed: 1,
  pole: { value: 190, min: 100, max: 320, step: 5 },        // rowing speed through the water, px a second
  grip: { value: 3.2, min: 1, max: 8, step: 0.1 },          // how fast the raft takes a new speed
  heavy: { value: 0.66, min: 0.4, max: 1, step: 0.02 },     // rowing speed with the great bell aboard
  surge: { value: 2.3, min: 1, max: 4, step: 0.1 },         // rowing speed during a hard push
  surge_time: { value: 0.42, min: 0.1, max: 1, step: 0.02 },
  surge_wait: { value: 1.3, min: 0.3, max: 4, step: 0.1 },
  edge_flow: { value: 0.16, min: 0.02, max: 0.6, step: 0.02 }, // current at the bank against the middle
  time_rate: { value: 1, min: 0.3, max: 3, step: 0.05 },    // how much time a stretch of current holds
  ropes: { value: 5, min: 1, max: 9, step: 1 },
  hurt_speed: { value: 215, min: 80, max: 500, step: 5 },   // a rock met faster than this cuts a rope
  safe_time: { value: 1.6, min: 0.3, max: 4, step: 0.1 },   // seconds without harm after a hit
  dock_reach: { value: 120, min: 60, max: 220, step: 5 },
  serpent_speed: { value: 212, min: 100, max: 400, step: 5 },
  serpent_turn: { value: 1.5, min: 0.5, max: 5, step: 0.1 }, // radians a second
  serpent_lunge: { value: 2.0, min: 1, max: 4, step: 0.1 },
  serpent_wait: { value: 4.2, min: 1.5, max: 10, step: 0.1 }, // seconds between lunges
  surf_speed: { value: 300, min: 150, max: 600, step: 10 }, // the great flood in the last chapter
  seats: { value: 3, min: 1, max: 5, step: 1 },
  zoom_phone: { value: 0.72, min: 0.4, max: 1.2, step: 0.02 },
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.35, min: 0, max: 1, step: 0.05 },
};
