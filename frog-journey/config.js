// PROTOTYPE - NOT FOR PRODUCTION
// Question: 쫓기던 상대를 삼키는 순간이 통쾌하고, 다음 지역이 궁금해지는가?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 }, // master volume

  // The frog. World units; the frog enters every region with radius frog_r.
  frog_r: { value: 22, min: 14, max: 34, step: 1 }, // radius on entering a region
  frog_speed: { value: 255, min: 120, max: 420, step: 5 }, // units per second at that radius
  speed_growth: { value: 0.55, min: 0, max: 1, step: 0.05 }, // how much of the growth turns into speed (a power)
  growth: { value: 0.44, min: 0.1, max: 1.2, step: 0.02 }, // share of a meal that becomes body
  eat_ratio: { value: 0.9, min: 0.6, max: 1.1, step: 0.02 }, // it can be eaten when its radius is under this share of the frog
  tongue_reach: { value: 6.2, min: 3, max: 10, step: 0.1 }, // reach, in frog radii
  tongue_speed: { value: 62, min: 20, max: 120, step: 1 }, // tip speed, in frog radii per second
  tongue_wide: { value: 0.55, min: 0.1, max: 1.2, step: 0.05 }, // how wide the tip catches, in frog radii
  tongue_rest: { value: 0.09, min: 0, max: 0.6, step: 0.01 }, // seconds between two shots
  combo_time: { value: 1.8, min: 0.5, max: 5, step: 0.1 }, // seconds before a streak ends
  zoom: { value: 1.55, min: 0.8, max: 2.5, step: 0.05 }, // camera zoom on entering a region
  zoom_out: { value: 0.7, min: 0, max: 1, step: 0.05 }, // how much of the growth the camera backs away from (a power)
  crowd: { value: 1, min: 0.3, max: 2.5, step: 0.1 }, // how many bugs are about, times each place's own count
  safe_time: { value: 2.5, min: 0, max: 8, step: 0.5 }, // seconds nothing can catch the frog after arriving

  // The threat. Times in seconds, distances in world units.
  first_threat: { value: 20, min: 0, max: 60, step: 1 }, // when the first hunter appears in the pond
  threat_every: { value: 32, min: 5, max: 90, step: 1 }, // seconds until one more hunter joins
  threat_ramp: { value: 0.12, min: 0, max: 0.5, step: 0.01 }, // how much faster every hunter is in each later region
  boss_hits: { value: 3, min: 1, max: 8, step: 1 }, // tongue hits to swallow a king
  flee_share: { value: 0.7, min: 0.3, max: 1, step: 0.05 }, // top speed of a scared hunter, as a share of the frog
  stun_time: { value: 1.6, min: 0.3, max: 4, step: 0.1 }, // dizzy after running into a rock
  current: { value: 95, min: 0, max: 260, step: 5 }, // push of the river
  roar_slow: { value: 0.5, min: 0.2, max: 1, step: 0.05 }, // frog speed left while a roar holds it
  roar_time: { value: 1.1, min: 0.2, max: 3, step: 0.1 }, // how long a roar holds it

  // Each creature: radius and speed.
  gnat_r: { value: 8, min: 4, max: 16, step: 1 }, // 하루살이 radius
  gnat_speed: { value: 60, min: 20, max: 180, step: 5 }, // 하루살이 speed
  beetle_r: { value: 14, min: 7, max: 28, step: 1 }, // 물방개 radius
  beetle_speed: { value: 85, min: 28, max: 255, step: 5 }, // 물방개 speed
  dragonfly_r: { value: 22, min: 11, max: 44, step: 1 }, // 잠자리 radius
  dragonfly_speed: { value: 230, min: 76, max: 690, step: 5 }, // 잠자리 speed
  snake_r: { value: 34, min: 17, max: 68, step: 1 }, // 물뱀 radius
  snake_speed: { value: 95, min: 31, max: 285, step: 5 }, // 물뱀 speed
  snakehead_r: { value: 62, min: 31, max: 124, step: 1 }, // 가물치 radius
  snakehead_speed: { value: 120, min: 40, max: 360, step: 5 }, // 가물치 speed
  strider_r: { value: 9, min: 4, max: 18, step: 1 }, // 소금쟁이 radius
  strider_speed: { value: 170, min: 56, max: 510, step: 5 }, // 소금쟁이 speed
  minnow_r: { value: 15, min: 7, max: 30, step: 1 }, // 피라미 radius
  minnow_speed: { value: 105, min: 35, max: 315, step: 5 }, // 피라미 speed
  butterfly_r: { value: 22, min: 11, max: 44, step: 1 }, // 나비 radius
  butterfly_speed: { value: 95, min: 31, max: 285, step: 5 }, // 나비 speed
  crayfish_r: { value: 35, min: 17, max: 70, step: 1 }, // 가재 radius
  crayfish_speed: { value: 80, min: 26, max: 240, step: 5 }, // 가재 speed
  heron_r: { value: 63, min: 31, max: 126, step: 1 }, // 왜가리 radius
  heron_speed: { value: 75, min: 25, max: 225, step: 5 }, // 왜가리 speed
  ladybug_r: { value: 9, min: 4, max: 18, step: 1 }, // 무당벌레 radius
  ladybug_speed: { value: 55, min: 18, max: 165, step: 5 }, // 무당벌레 speed
  hopper_r: { value: 16, min: 8, max: 32, step: 1 }, // 메뚜기 radius
  hopper_speed: { value: 250, min: 83, max: 750, step: 5 }, // 메뚜기 speed
  stag_r: { value: 23, min: 11, max: 46, step: 1 }, // 사슴벌레 radius
  stag_speed: { value: 70, min: 23, max: 210, step: 5 }, // 사슴벌레 speed
  weasel_r: { value: 36, min: 18, max: 72, step: 1 }, // 족제비 radius
  weasel_speed: { value: 190, min: 63, max: 570, step: 5 }, // 족제비 speed
  tiger_r: { value: 66, min: 33, max: 132, step: 1 }, // 호랑이 radius
  tiger_speed: { value: 130, min: 43, max: 390, step: 5 }, // 호랑이 speed

  // Each hunter: how far it sees, how long it warns, how fast it strikes.
  snake_sight: { value: 330, min: 110, max: 660, step: 10 }, // 물뱀 sight
  snake_warn: { value: 0.75, min: 0.2, max: 2, step: 0.05 }, // 물뱀 warning
  snake_strike: { value: 540, min: 270, max: 1080, step: 10 }, // 물뱀 strike speed
  snakehead_sight: { value: 430, min: 143, max: 860, step: 10 }, // 가물치 sight
  snakehead_warn: { value: 0.8, min: 0.2, max: 2, step: 0.05 }, // 가물치 warning
  snakehead_strike: { value: 660, min: 330, max: 1320, step: 10 }, // 가물치 strike speed
  crayfish_sight: { value: 190, min: 63, max: 380, step: 10 }, // 가재 sight
  crayfish_warn: { value: 0.5, min: 0.2, max: 2, step: 0.05 }, // 가재 warning
  crayfish_strike: { value: 470, min: 235, max: 940, step: 10 }, // 가재 strike speed
  heron_sight: { value: 430, min: 143, max: 860, step: 10 }, // 왜가리 sight
  heron_warn: { value: 0.85, min: 0.2, max: 2, step: 0.05 }, // 왜가리 warning
  weasel_sight: { value: 430, min: 143, max: 860, step: 10 }, // 족제비 sight
  weasel_warn: { value: 0.65, min: 0.2, max: 2, step: 0.05 }, // 족제비 warning
  tiger_sight: { value: 560, min: 186, max: 1120, step: 10 }, // 호랑이 sight
  tiger_warn: { value: 0.8, min: 0.2, max: 2, step: 0.05 }, // 호랑이 warning
  tiger_strike: { value: 860, min: 430, max: 1720, step: 10 }, // 호랑이 strike speed
};
