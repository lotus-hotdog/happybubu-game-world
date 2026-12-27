// PROTOTYPE - NOT FOR PRODUCTION
// Question: 발차기를 아끼고 물살을 타는 것만으로 한 숨의 욕심 싸움이 재미있는가?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name>. Lengths are world units (the diver is about 120 long), times are seconds.
window.CONFIG = {
  seed: 7,
  // the kick
  kick_speed: { value: 540, min: 200, max: 900, step: 10 },   // speed of a full kick
  kick_min: { value: 0.28, min: 0.1, max: 0.6, step: 0.02 },  // a tap's share of a full kick
  charge_time: { value: 0.6, min: 0.2, max: 1.5, step: 0.05 },
  kick_gap: { value: 0.22, min: 0, max: 1, step: 0.02 },
  water_drag: { value: 1.35, min: 0.4, max: 3, step: 0.05 },
  // breath
  breath_max: { value: 100, min: 50, max: 200, step: 5 },
  breath_long: { value: 125, min: 100, max: 200, step: 5 },   // after a well-timed sumbisori
  breath_idle: { value: 1.2, min: 0, max: 6, step: 0.1 },     // lost each second, whatever you do
  breath_kick: { value: 7.5, min: 4, max: 30, step: 0.5 },     // cost of a full kick
  breath_kick_pow: { value: 1.5, min: 1, max: 2.5, step: 0.1 }, // above 1: soft kicks go further per breath
  breath_low: { value: 28, min: 10, max: 60, step: 1 },       // the warning starts here
  breath_refill: { value: 48, min: 10, max: 200, step: 2 },
  // weight: an empty net floats, a full one sinks
  float_up: { value: 34, min: 0, max: 100, step: 2 },
  sink_per_weight: { value: 8.5, min: 0, max: 25, step: 0.5 },
  sink_max: { value: 80, min: 20, max: 160, step: 5 },
  // catch: value and weight
  sora_value: { value: 1, min: 1, max: 10, step: 1 }, sora_weight: { value: 1, min: 0, max: 6, step: 0.5 },
  abalone_value: { value: 3, min: 1, max: 10, step: 1 }, abalone_weight: { value: 2, min: 0, max: 6, step: 0.5 },
  octopus_value: { value: 5, min: 1, max: 15, step: 1 }, octopus_weight: { value: 3, min: 0, max: 8, step: 0.5 },
  pry_time: { value: 0.85, min: 0.2, max: 3, step: 0.05 },
  octopus_out: { value: 2.8, min: 0.5, max: 8, step: 0.1 }, octopus_in: { value: 2, min: 0.5, max: 8, step: 0.1 },
  respawn: { value: 26, min: 5, max: 90, step: 1 },
  bonus1_at: { value: 6, min: 2, max: 30, step: 1 }, bonus1: { value: 1.5, min: 1, max: 4, step: 0.1 },
  bonus2_at: { value: 11, min: 4, max: 40, step: 1 }, bonus2: { value: 2, min: 1, max: 5, step: 0.1 },
  // dangers
  jelly_cost: { value: 13, min: 0, max: 50, step: 1 },
  moray_cost: { value: 16, min: 0, max: 50, step: 1 },
  moray_warn: { value: 0.75, min: 0.2, max: 2, step: 0.05 },
  moray_see: { value: 215, min: 80, max: 400, step: 5 },
  moray_reach: { value: 150, min: 60, max: 300, step: 5 },
  net_kicks: { value: 3, min: 1, max: 8, step: 1 },
  net_drain: { value: 5, min: 0, max: 20, step: 0.5 },       // extra breath lost each second while caught
  blackouts: { value: 2, min: 1, max: 5, step: 1 },          // this many end the day
  // sumbisori: the beat at the surface
  whistle_time: { value: 1.5, min: 0.6, max: 4, step: 0.1 },
  whistle_from: { value: 0.56, min: 0.1, max: 0.9, step: 0.02 }, whistle_to: { value: 0.78, min: 0.2, max: 1, step: 0.02 },
  // the three tides
  quota1: { value: 14, min: 1, max: 60, step: 1 }, tide1: { value: 75, min: 20, max: 240, step: 5 },
  quota2: { value: 21, min: 1, max: 90, step: 1 }, tide2: { value: 90, min: 20, max: 240, step: 5 },
  quota3: { value: 24, min: 1, max: 120, step: 1 }, tide3: { value: 115, min: 20, max: 240, step: 5 },
  time_bonus: { value: 0.3, min: 0, max: 3, step: 0.1 },     // score for each second left
  rank_mid: { value: 80, min: 10, max: 400, step: 5 }, rank_top: { value: 105, min: 10, max: 500, step: 5 },
  // sound
  volume: { value: 0.55, min: 0, max: 1, step: 0.05 },
  music: { value: 0.3, min: 0, max: 1, step: 0.05 },
};
