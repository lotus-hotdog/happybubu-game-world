// PROTOTYPE - NOT FOR PRODUCTION
// Question: 눈덩이를 키울지 깨뜨릴지 고르며 눈 덮인 산에 봄 길을 내는 일이 네 장 내내 새롭고 신나는가?
// Date: 2027-01-02
// Every tuning value lives here, each with value, min, max and step; the game reads them through tune.<name>.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.55, min: 0, max: 1, step: 0.05 },
  music: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // the snowball
  ball_start: { value: 0.5, min: 0.3, max: 1, step: 0.05 },      // m, radius of a fresh ball
  ball_max: { value: 4.2, min: 2, max: 7, step: 0.1 },           // m
  ball_grow: { value: 0.021, min: 0.004, max: 0.04, step: 0.0005 }, // radius gained per m2 of snow, for a 1 m ball
  ball_grow_fall: { value: 1.75, min: 1, max: 2.5, step: 0.1 },   // how fast growth slows with size
  ball_melt: { value: 0.016, min: 0, max: 0.2, step: 0.005 },     // m of radius lost per m rolled on bare ground
  spa_melt: { value: 0.55, min: 0.1, max: 2, step: 0.05 },       // m/s lost in a hot spring
  ball_jar: { value: 0.13, min: 0, max: 0.5, step: 0.01 },       // m gained by swallowing a jar soldier
  // moving
  push_speed: { value: 6.4, min: 3, max: 10, step: 0.1 },        // m/s
  run_speed: { value: 7.6, min: 4, max: 12, step: 0.1 },
  track_bonus: { value: 1.3, min: 1, max: 2, step: 0.05 },       // on bare spring ground
  weight: { value: 0.075, min: 0, max: 0.3, step: 0.005 },       // speed lost per m of radius
  slope_pull: { value: 7, min: 0, max: 20, step: 0.5 },          // m/s2 on a slope of 1
  ice_grip: { value: 0.22, min: 0.05, max: 1, step: 0.01 },
  // the kick
  charge_time: { value: 0.8, min: 0.3, max: 1.5, step: 0.05 },   // s until the rings meet
  perfect_window: { value: 0.13, min: 0.05, max: 0.3, step: 0.01 }, // s
  kick_speed: { value: 15, min: 8, max: 30, step: 0.5 },         // m/s, a full normal kick
  kick_perfect: { value: 25, min: 12, max: 45, step: 0.5 },
  kick_drag: { value: 6.5, min: 1, max: 15, step: 0.5 },         // m/s2
  // the burst, spring loops, spring wind
  burst_base: { value: 1.8, min: 0.5, max: 4, step: 0.1 },       // m
  burst_per: { value: 1.7, min: 0.5, max: 4, step: 0.1 },        // m per m of radius
  loop_max: { value: 170, min: 40, max: 400, step: 10 },         // m2, the widest loop that blooms
  gust_radius: { value: 7, min: 3, max: 14, step: 0.5 },
  roar_radius: { value: 10, min: 4, max: 18, step: 0.5 },
  energy_max: { value: 4, min: 2, max: 8, step: 1 },
  energy_cost: { value: 2, min: 1, max: 4, step: 1 },
  energy_area: { value: 0.016, min: 0.002, max: 0.05, step: 0.001 }, // per m2 bloomed by a loop
  energy_perfect: { value: 0.35, min: 0, max: 1, step: 0.05 },
  // warmth and dangers
  warmth: { value: 5, min: 1, max: 9, step: 1 },
  hurt_rest: { value: 1.6, min: 0.5, max: 3, step: 0.1 },        // s safe after a hit
  tell_throw: { value: 0.8, min: 0.3, max: 1.5, step: 0.05 },    // s of warning
  tell_dash: { value: 0.75, min: 0.3, max: 1.5, step: 0.05 },
  tell_slam: { value: 0.9, min: 0.3, max: 1.5, step: 0.05 },
  tell_slide: { value: 1.8, min: 0.6, max: 3, step: 0.1 },
  dash_speed: { value: 15, min: 8, max: 25, step: 0.5 },
  turn_gap: { value: 0.9, min: 0, max: 3, step: 0.1 },            // s between two soldiers starting to attack
  foe_speed: { value: 2.9, min: 1, max: 6, step: 0.1 },
  flow_every: { value: 7, min: 2, max: 20, step: 0.5 },          // s between soldiers that rise from the snow
  dizzy: { value: 4.2, min: 0, max: 10, step: 0.5 },               // s a boss is dizzy after his leap
  ring_step: { value: 2, min: 0, max: 5, step: 0.1 },          // m the blizzard takes at each boss phase
  // seeds, combo, gifts
  combo_time: { value: 6, min: 1, max: 12, step: 0.5 },          // s
  combo_step: { value: 0.35, min: 0.1, max: 1, step: 0.05 },
  risk_seeds: { value: 3, min: 1, max: 5, step: 0.5 },
  bundle_need: { value: 90, min: 20, max: 300, step: 10 },       // planted seeds per gift bundle
  big_gift: { value: 0.05, min: 0.01, max: 0.5, step: 0.01 },
  big_gift_by: { value: 30, min: 5, max: 60, step: 1 },
  sun_time: { value: 10, min: 4, max: 20, step: 1 },             // s as the morning sun
  sun_chance: { value: 0.1, min: 0, max: 1, step: 0.01 },        // per soldier beaten, until one came
  // the avalanche ride
  ride_speed: { value: 14.5, min: 8, max: 25, step: 0.5 },
  ride_gain: { value: 4, min: 0, max: 12, step: 0.5 },           // m/s more by the end
  ride_steer: { value: 15, min: 5, max: 30, step: 0.5 },
  // the view
  cam_pitch: { value: 50, min: 30, max: 70, step: 1 },           // degrees
  cam_dist: { value: 15.5, min: 8, max: 30, step: 0.5 },
  cam_grow: { value: 4.4, min: 0, max: 10, step: 0.2 },          // m back per m of radius
};
