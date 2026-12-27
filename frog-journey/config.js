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
  growth: { value: 0.3, min: 0.1, max: 1.2, step: 0.02 }, // share of a meal that becomes body
  eat_ratio: { value: 0.9, min: 0.6, max: 1.1, step: 0.02 }, // it can be eaten when its radius is under this share of the frog
  tongue_reach: { value: 6.2, min: 3, max: 10, step: 0.1 }, // reach, in frog radii
  tongue_speed: { value: 62, min: 20, max: 120, step: 1 }, // tip speed, in frog radii per second
  tongue_wide: { value: 0.55, min: 0.1, max: 1.2, step: 0.05 }, // how wide the tip catches, in frog radii
  auto_range: { value: 0.55, min: 0.3, max: 1, step: 0.02 }, // the tongue fires by itself at a meal this near, as a share of its reach
  king_rest: { value: 0.55, min: 0, max: 2, step: 0.05 }, // seconds between two hits on a king
  frog_grip: { value: 13, min: 1, max: 25, step: 0.5 }, // how fast the frog reaches the speed it is steered to
  sea_grip: { value: 5, min: 1, max: 25, step: 0.5 }, // the same, swimming in the coral sea
  ice_grip: { value: 2.8, min: 1, max: 25, step: 0.1 }, // the same, sliding on ice
  tongue_rest: { value: 0.28, min: 0, max: 0.6, step: 0.01 }, // seconds between two shots
  combo_time: { value: 1.8, min: 0.5, max: 5, step: 0.1 }, // seconds before a streak ends
  zoom: { value: 1.55, min: 0.8, max: 2.5, step: 0.05 }, // camera zoom on entering a region
  zoom_out: { value: 0.7, min: 0, max: 1, step: 0.05 }, // how much of the growth the camera backs away from (a power)
  crowd: { value: 0.9, min: 0.3, max: 2.5, step: 0.1 }, // how many bugs are about, times each place's own count
  safe_time: { value: 2, min: 0, max: 8, step: 0.5 }, // seconds nothing can catch the frog after arriving

  // The threat. Times in seconds, distances in world units.
  first_threat: { value: 8, min: 0, max: 60, step: 1 }, // when the first hunter appears in the pond
  threat_every: { value: 15, min: 5, max: 90, step: 1 }, // seconds until one more hunter joins
  threat_ramp: { value: 0.07, min: 0, max: 0.5, step: 0.01 }, // how much faster every hunter is in each later region
  boss_hits: { value: 3, min: 1, max: 8, step: 1 }, // tongue hits to swallow a king
  flee_share: { value: 0.8, min: 0.3, max: 1, step: 0.05 }, // top speed of a scared hunter, as a share of the frog
  stun_time: { value: 1.6, min: 0.3, max: 4, step: 0.1 }, // dizzy after running into a rock
  current: { value: 95, min: 0, max: 260, step: 5 }, // push of the river
  roar_slow: { value: 0.5, min: 0.2, max: 1, step: 0.05 }, // frog speed left while a roar holds it
  roar_time: { value: 1.1, min: 0.2, max: 3, step: 0.1 }, // how long a roar holds it

  next_threat: { value: 4, min: 0, max: 60, step: 1 }, // when the first hunter appears in every later place
  king_wake: { value: 22, min: 0, max: 120, step: 1 }, // seconds until the king comes looking for the frog
  king_tired: { value: 1.5, min: 0.4, max: 4, step: 0.1 }, // how long a king is worn out after its strikes: the only time a tongue works on it
  king_rage: { value: 0.13, min: 0, max: 0.3, step: 0.01 }, // how much shorter a king warns after each hit it takes
  warn_least: { value: 0.3, min: 0.1, max: 1, step: 0.05 }, // no strike warns for less than this many seconds
  big_every: { value: 7, min: 1, max: 40, step: 1 }, // once the hunters are food, seconds between bigger ones
  big_size: { value: 1.3, min: 1, max: 2, step: 0.05 }, // size of a bigger one, in frog radii
  big_many: { value: 2, min: 0, max: 6, step: 1 }, // how many bigger ones at once
  bush_sight: { value: 0.35, min: 0.05, max: 1, step: 0.05 }, // how much of its sight a hunter keeps when the frog is in tall grass
  wind_push: { value: 150, min: 0, max: 400, step: 10 }, // push of a sandstorm
  wind_every: { value: 13, min: 5, max: 40, step: 1 }, // seconds from one sandstorm to the next
  wind_time: { value: 4, min: 1, max: 12, step: 0.5 }, // how long one blows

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

  weevil_r: { value: 9, min: 4, max: 18, step: 1 }, // 도토리바구미 radius
  weevil_speed: { value: 60, min: 20, max: 180, step: 5 }, // 도토리바구미 speed
  snail_r: { value: 15, min: 7, max: 30, step: 1 }, // 달팽이 radius
  snail_speed: { value: 40, min: 13, max: 120, step: 5 }, // 달팽이 speed
  mouse_r: { value: 22, min: 11, max: 44, step: 1 }, // 들쥐 radius
  mouse_speed: { value: 180, min: 60, max: 540, step: 5 }, // 들쥐 speed
  hedgehog_r: { value: 35, min: 17, max: 70, step: 1 }, // 고슴도치 radius
  hedgehog_speed: { value: 95, min: 31, max: 285, step: 5 }, // 고슴도치 speed
  owl_r: { value: 65, min: 32, max: 130, step: 1 }, // 수리부엉이 radius
  owl_speed: { value: 150, min: 50, max: 450, step: 5 }, // 수리부엉이 speed
  termite_r: { value: 8, min: 4, max: 16, step: 1 }, // 흰개미 radius
  termite_speed: { value: 75, min: 25, max: 225, step: 5 }, // 흰개미 speed
  dung_r: { value: 15, min: 7, max: 30, step: 1 }, // 쇠똥구리 radius
  dung_speed: { value: 75, min: 25, max: 225, step: 5 }, // 쇠똥구리 speed
  agama_r: { value: 22, min: 11, max: 44, step: 1 }, // 아가마도마뱀 radius
  agama_speed: { value: 190, min: 63, max: 570, step: 5 }, // 아가마도마뱀 speed
  hyena_r: { value: 36, min: 18, max: 72, step: 1 }, // 하이에나 radius
  hyena_speed: { value: 130, min: 43, max: 390, step: 5 }, // 하이에나 speed
  lion_r: { value: 68, min: 34, max: 136, step: 1 }, // 사자 radius
  lion_speed: { value: 135, min: 45, max: 405, step: 5 }, // 사자 speed
  clownfish_r: { value: 9, min: 4, max: 18, step: 1 }, // 흰동가리 radius
  clownfish_speed: { value: 100, min: 33, max: 300, step: 5 }, // 흰동가리 speed
  seahorse_r: { value: 15, min: 7, max: 30, step: 1 }, // 해마 radius
  seahorse_speed: { value: 65, min: 21, max: 195, step: 5 }, // 해마 speed
  jelly_r: { value: 23, min: 11, max: 46, step: 1 }, // 해파리 radius
  jelly_speed: { value: 45, min: 15, max: 135, step: 5 }, // 해파리 speed
  moray_r: { value: 36, min: 18, max: 72, step: 1 }, // 곰치 radius
  moray_speed: { value: 80, min: 26, max: 240, step: 5 }, // 곰치 speed
  shark_r: { value: 68, min: 34, max: 136, step: 1 }, // 상어 radius
  shark_speed: { value: 140, min: 46, max: 420, step: 5 }, // 상어 speed
  honeyant_r: { value: 9, min: 4, max: 18, step: 1 }, // 꿀단지개미 radius
  honeyant_speed: { value: 60, min: 20, max: 180, step: 5 }, // 꿀단지개미 speed
  hummer_r: { value: 14, min: 7, max: 28, step: 1 }, // 벌새 radius
  hummer_speed: { value: 210, min: 70, max: 630, step: 5 }, // 벌새 speed
  hornlizard_r: { value: 22, min: 11, max: 44, step: 1 }, // 뿔도마뱀 radius
  hornlizard_speed: { value: 130, min: 43, max: 390, step: 5 }, // 뿔도마뱀 speed
  scorpion_r: { value: 35, min: 17, max: 70, step: 1 }, // 전갈 radius
  scorpion_speed: { value: 80, min: 26, max: 240, step: 5 }, // 전갈 speed
  eagle_r: { value: 67, min: 33, max: 134, step: 1 }, // 검독수리 radius
  eagle_speed: { value: 150, min: 50, max: 450, step: 5 }, // 검독수리 speed
  leafcutter_r: { value: 9, min: 4, max: 18, step: 1 }, // 잎꾼개미 radius
  leafcutter_speed: { value: 70, min: 23, max: 210, step: 5 }, // 잎꾼개미 speed
  morpho_r: { value: 16, min: 8, max: 32, step: 1 }, // 모르포나비 radius
  morpho_speed: { value: 120, min: 40, max: 360, step: 5 }, // 모르포나비 speed
  piranha_r: { value: 22, min: 11, max: 44, step: 1 }, // 피라냐 radius
  piranha_speed: { value: 130, min: 43, max: 390, step: 5 }, // 피라냐 speed
  toucan_r: { value: 36, min: 18, max: 72, step: 1 }, // 큰부리새 radius
  toucan_speed: { value: 180, min: 60, max: 540, step: 5 }, // 큰부리새 speed
  caiman_r: { value: 68, min: 34, max: 136, step: 1 }, // 카이만 radius
  caiman_speed: { value: 120, min: 40, max: 360, step: 5 }, // 카이만 speed
  krill_r: { value: 9, min: 4, max: 18, step: 1 }, // 크릴 radius
  krill_speed: { value: 90, min: 30, max: 270, step: 5 }, // 크릴 speed
  icefish_r: { value: 15, min: 7, max: 30, step: 1 }, // 남극빙어 radius
  icefish_speed: { value: 110, min: 36, max: 330, step: 5 }, // 남극빙어 speed
  penguin_r: { value: 23, min: 11, max: 46, step: 1 }, // 펭귄 radius
  penguin_speed: { value: 120, min: 40, max: 360, step: 5 }, // 펭귄 speed
  seal_r: { value: 37, min: 18, max: 74, step: 1 }, // 얼룩무늬물범 radius
  seal_speed: { value: 110, min: 36, max: 330, step: 5 }, // 얼룩무늬물범 speed
  orca_r: { value: 70, min: 35, max: 140, step: 1 }, // 범고래 radius
  orca_speed: { value: 140, min: 46, max: 420, step: 5 }, // 범고래 speed
  // Each hunter: how far it sees, how long it warns, how fast it strikes.
  snake_sight: { value: 400, min: 110, max: 660, step: 10 }, // 물뱀 sight
  snake_warn: { value: 0.61, min: 0.2, max: 2, step: 0.05 }, // 물뱀 warning
  snake_strike: { value: 580, min: 270, max: 1080, step: 10 }, // 물뱀 strike speed
  snakehead_sight: { value: 520, min: 143, max: 860, step: 10 }, // 가물치 sight
  snakehead_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 가물치 warning
  snakehead_strike: { value: 710, min: 330, max: 1320, step: 10 }, // 가물치 strike speed
  crayfish_sight: { value: 230, min: 63, max: 380, step: 10 }, // 가재 sight
  crayfish_warn: { value: 0.41, min: 0.2, max: 2, step: 0.05 }, // 가재 warning
  crayfish_strike: { value: 510, min: 235, max: 940, step: 10 }, // 가재 strike speed
  heron_sight: { value: 520, min: 143, max: 860, step: 10 }, // 왜가리 sight
  heron_warn: { value: 0.70, min: 0.2, max: 2, step: 0.05 }, // 왜가리 warning
  weasel_sight: { value: 520, min: 143, max: 860, step: 10 }, // 족제비 sight
  weasel_warn: { value: 0.53, min: 0.2, max: 2, step: 0.05 }, // 족제비 warning
  tiger_sight: { value: 670, min: 186, max: 1120, step: 10 }, // 호랑이 sight
  tiger_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 호랑이 warning
  tiger_strike: { value: 930, min: 430, max: 1720, step: 10 }, // 호랑이 strike speed
  hedgehog_sight: { value: 400, min: 110, max: 660, step: 10 }, // 고슴도치 sight
  hedgehog_warn: { value: 0.61, min: 0.2, max: 2, step: 0.05 }, // 고슴도치 warning
  hedgehog_strike: { value: 580, min: 270, max: 1080, step: 10 }, // 고슴도치 strike speed
  owl_sight: { value: 580, min: 160, max: 960, step: 10 }, // 수리부엉이 sight
  owl_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 수리부엉이 warning
  hyena_sight: { value: 460, min: 126, max: 760, step: 10 }, // 하이에나 sight
  hyena_warn: { value: 0.57, min: 0.2, max: 2, step: 0.05 }, // 하이에나 warning
  hyena_strike: { value: 630, min: 290, max: 1160, step: 10 }, // 하이에나 strike speed
  lion_sight: { value: 670, min: 186, max: 1120, step: 10 }, // 사자 sight
  lion_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 사자 warning
  lion_strike: { value: 890, min: 410, max: 1640, step: 10 }, // 사자 strike speed
  moray_sight: { value: 250, min: 70, max: 420, step: 10 }, // 곰치 sight
  moray_warn: { value: 0.41, min: 0.2, max: 2, step: 0.05 }, // 곰치 warning
  moray_strike: { value: 560, min: 260, max: 1040, step: 10 }, // 곰치 strike speed
  shark_sight: { value: 580, min: 160, max: 960, step: 10 }, // 상어 sight
  shark_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 상어 warning
  shark_strike: { value: 820, min: 380, max: 1520, step: 10 }, // 상어 strike speed
  scorpion_sight: { value: 240, min: 66, max: 400, step: 10 }, // 전갈 sight
  scorpion_warn: { value: 0.41, min: 0.2, max: 2, step: 0.05 }, // 전갈 warning
  scorpion_strike: { value: 520, min: 240, max: 960, step: 10 }, // 전갈 strike speed
  eagle_sight: { value: 620, min: 173, max: 1040, step: 10 }, // 검독수리 sight
  eagle_warn: { value: 0.61, min: 0.2, max: 2, step: 0.05 }, // 검독수리 warning
  toucan_sight: { value: 500, min: 140, max: 840, step: 10 }, // 큰부리새 sight
  toucan_warn: { value: 0.57, min: 0.2, max: 2, step: 0.05 }, // 큰부리새 warning
  caiman_sight: { value: 540, min: 150, max: 900, step: 10 }, // 카이만 sight
  caiman_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 카이만 warning
  caiman_strike: { value: 800, min: 370, max: 1480, step: 10 }, // 카이만 strike speed
  seal_sight: { value: 440, min: 123, max: 740, step: 10 }, // 얼룩무늬물범 sight
  seal_warn: { value: 0.57, min: 0.2, max: 2, step: 0.05 }, // 얼룩무늬물범 warning
  seal_strike: { value: 650, min: 300, max: 1200, step: 10 }, // 얼룩무늬물범 strike speed
  orca_sight: { value: 620, min: 173, max: 1040, step: 10 }, // 범고래 sight
  orca_warn: { value: 0.66, min: 0.2, max: 2, step: 0.05 }, // 범고래 warning
};
