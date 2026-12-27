// PROTOTYPE - NOT FOR PRODUCTION
// Question: 봉화로 습격을 미리 보고 맞는 군대를 길러 막아 낼 때 지휘하는 맛이 나는가?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 }, // master volume
  pan_speed: { value: 1.35, min: 0.3, max: 4, step: 0.05 }, // camera speed by keys and screen edge
  edge_zone: { value: 22, min: 4, max: 80, step: 1 }, // pixels from the edge where the pointer moves the camera
  glide: { value: 0.9, min: 0, max: 1, step: 0.05 }, // how far a flicked finger lets the camera run on

  // Economy. Resources are rice and wood; times in seconds. Both sides use the same values.
  start_rice: { value: 150, min: 37.5, max: 600, step: 1 }, // rice at the start
  start_wood: { value: 120, min: 30.0, max: 480, step: 1 }, // wood at the start
  carry: { value: 8, min: 1, max: 30, step: 1 }, // what a worker carries
  gather_time: { value: 3.6, min: 0.9, max: 14.4, step: 0.05 }, // seconds to fill the load
  tree_wood: { value: 170, min: 42.5, max: 680, step: 1 }, // wood in one tree
  paddy_rice: { value: 1700, min: 425.0, max: 6800, step: 1 }, // rice in one paddy
  paddy_slots: { value: 5, min: 1, max: 10, step: 1 }, // workers a paddy takes
  pop_hall: { value: 12, min: 3.0, max: 48, step: 1 }, // people a hall houses
  pop_house: { value: 8, min: 1, max: 20, step: 1 }, // people a house adds
  pop_max: { value: 80, min: 20.0, max: 320, step: 1 }, // most people
  repair_rate: { value: 14, min: 3.5, max: 56, step: 1 }, // health a second a worker repairs
  repair_wood: { value: 0.12, min: 0, max: 1, step: 0.01 }, // wood per point of health repaired
  up_rice: { value: 90, min: 22.5, max: 360, step: 1 }, // rice for the first upgrade, times its level after
  up_wood: { value: 90, min: 22.5, max: 360, step: 1 }, // wood for the first upgrade, times its level after
  up_time: { value: 45, min: 11.25, max: 180, step: 1 }, // seconds to research one
  up_step: { value: 0.12, min: 0, max: 1, step: 0.01 }, // damage or protection an upgrade adds
  up_max: { value: 3, min: 1, max: 5, step: 1 }, // levels of each upgrade

  // Sight and beacons.
  sight: { value: 8, min: 3, max: 20, step: 0.5 }, // cells a person sees
  beacon_sight: { value: 13, min: 4, max: 30, step: 1 }, // cells a lit beacon sees
  beacon_light: { value: 5, min: 1, max: 20, step: 0.5 }, // seconds to light one
  beacon_douse: { value: 7, min: 1, max: 30, step: 0.5 }, // seconds the goblins need to put one out

  // The rival.
  think_easy: { value: 4, min: 1.0, max: 16, step: 0.05 }, // seconds between its decisions, easy
  think_normal: { value: 1.4, min: 0.35, max: 5.6, step: 0.05 }, // seconds between its decisions, normal
  think_hard: { value: 0.7, min: 0.17, max: 2.8, step: 0.05 }, // seconds between its decisions, hard
  calm_easy: { value: 300, min: 75.0, max: 1200, step: 1 }, // seconds before its first attack, easy
  calm_normal: { value: 190, min: 47.5, max: 760, step: 1 }, // seconds before its first attack, normal
  calm_hard: { value: 100, min: 25.0, max: 400, step: 1 }, // seconds before its first attack, hard
  give_up: { value: 20, min: 5.0, max: 80, step: 1 }, // seconds without a hall before a side is out

  // Fighting.
  counter: { value: 1.6, min: 1, max: 4, step: 0.1 }, // damage multiplier for the right match: foot beats swift, swift beats shot, shot beats foot
  aggro: { value: 6.5, min: 2, max: 14, step: 0.5 }, // distance at which an idle unit joins a fight
  heal: { value: 1.5, min: 0, max: 20, step: 0.5 }, // health a second near a hall, out of a fight
  giant_raze: { value: 2.2, min: 0.55, max: 8.8, step: 0.05 }, // giant damage multiplier on buildings
  rocket_raze: { value: 2, min: 0.5, max: 8, step: 0.05 }, // rocket cart damage multiplier on buildings

  // 일꾼.
  worker_hp: { value: 45, min: 11.25, max: 180, step: 1 }, // health
  worker_dmg: { value: 4, min: 1.0, max: 16, step: 0.05 }, // damage a hit
  worker_cd: { value: 1.2, min: 0.3, max: 4.8, step: 0.05 }, // seconds between hits
  worker_range: { value: 0.7, min: 0.17, max: 2.8, step: 0.05 }, // reach
  worker_speed: { value: 2.7, min: 0.68, max: 10.8, step: 0.05 }, // cells a second
  worker_rice: { value: 50, min: 12.5, max: 200, step: 1 }, // rice cost
  worker_wood: { value: 0, min: 0, max: 400, step: 5 }, // wood cost
  worker_time: { value: 9, min: 2.25, max: 36, step: 0.05 }, // seconds to train

  // 창병.
  spear_hp: { value: 95, min: 23.75, max: 380, step: 1 }, // health
  spear_dmg: { value: 11, min: 2.75, max: 44, step: 1 }, // damage a hit
  spear_cd: { value: 1, min: 0.25, max: 4, step: 0.05 }, // seconds between hits
  spear_range: { value: 1.2, min: 0.3, max: 4.8, step: 0.05 }, // reach
  spear_speed: { value: 2.5, min: 0.62, max: 10.0, step: 0.05 }, // cells a second
  spear_rice: { value: 50, min: 12.5, max: 200, step: 1 }, // rice cost
  spear_wood: { value: 15, min: 0, max: 400, step: 5 }, // wood cost
  spear_time: { value: 10, min: 2.5, max: 40, step: 1 }, // seconds to train

  // 궁수.
  archer_hp: { value: 58, min: 14.5, max: 232, step: 1 }, // health
  archer_dmg: { value: 9, min: 2.25, max: 36, step: 0.05 }, // damage a hit
  archer_cd: { value: 1.15, min: 0.29, max: 4.6, step: 0.05 }, // seconds between hits
  archer_range: { value: 6.5, min: 1.62, max: 26.0, step: 0.05 }, // reach
  archer_speed: { value: 2.5, min: 0.62, max: 10.0, step: 0.05 }, // cells a second
  archer_rice: { value: 40, min: 10.0, max: 160, step: 1 }, // rice cost
  archer_wood: { value: 35, min: 0, max: 400, step: 5 }, // wood cost
  archer_time: { value: 11, min: 2.75, max: 44, step: 1 }, // seconds to train

  // 기마병.
  horse_hp: { value: 120, min: 30.0, max: 480, step: 1 }, // health
  horse_dmg: { value: 14, min: 3.5, max: 56, step: 1 }, // damage a hit
  horse_cd: { value: 1, min: 0.25, max: 4, step: 0.05 }, // seconds between hits
  horse_range: { value: 1.1, min: 0.28, max: 4.4, step: 0.05 }, // reach
  horse_speed: { value: 4.4, min: 1.1, max: 17.6, step: 0.05 }, // cells a second
  horse_rice: { value: 85, min: 21.25, max: 340, step: 1 }, // rice cost
  horse_wood: { value: 35, min: 0, max: 400, step: 5 }, // wood cost
  horse_time: { value: 15, min: 3.75, max: 60, step: 1 }, // seconds to train

  // 화차.
  cart_hp: { value: 100, min: 25.0, max: 400, step: 1 }, // health
  cart_dmg: { value: 12, min: 3.0, max: 48, step: 1 }, // damage a hit, each of its rockets
  cart_cd: { value: 4.6, min: 1.15, max: 18.4, step: 0.05 }, // seconds between hits
  cart_range: { value: 9, min: 2.25, max: 36, step: 0.05 }, // reach
  cart_speed: { value: 1.7, min: 0.42, max: 6.8, step: 0.05 }, // cells a second
  cart_rice: { value: 110, min: 27.5, max: 440, step: 1 }, // rice cost
  cart_wood: { value: 130, min: 0, max: 400, step: 5 }, // wood cost
  cart_time: { value: 24, min: 6.0, max: 96, step: 1 }, // seconds to train

  // 꼬마 도깨비.
  imp_hp: { value: 45, min: 11.25, max: 180, step: 1 }, // health
  imp_dmg: { value: 4, min: 1.0, max: 16, step: 0.05 }, // damage a hit
  imp_cd: { value: 1.2, min: 0.3, max: 4.8, step: 0.05 }, // seconds between hits
  imp_range: { value: 0.7, min: 0.17, max: 2.8, step: 0.05 }, // reach
  imp_speed: { value: 2.7, min: 0.68, max: 10.8, step: 0.05 }, // cells a second
  imp_rice: { value: 50, min: 12.5, max: 200, step: 1 }, // rice cost
  imp_wood: { value: 0, min: 0, max: 400, step: 5 }, // wood cost
  imp_time: { value: 9, min: 2.25, max: 36, step: 0.05 }, // seconds to train

  // 방망이 도깨비.
  club_hp: { value: 108, min: 27.0, max: 432, step: 1 }, // health
  club_dmg: { value: 12, min: 3.0, max: 48, step: 1 }, // damage a hit
  club_cd: { value: 1.05, min: 0.26, max: 4.2, step: 0.05 }, // seconds between hits
  club_range: { value: 1, min: 0.25, max: 4, step: 0.05 }, // reach
  club_speed: { value: 2.4, min: 0.6, max: 9.6, step: 0.05 }, // cells a second
  club_rice: { value: 50, min: 12.5, max: 200, step: 1 }, // rice cost
  club_wood: { value: 15, min: 0, max: 400, step: 5 }, // wood cost
  club_time: { value: 10, min: 2.5, max: 40, step: 1 }, // seconds to train

  // 불여우.
  fox_hp: { value: 112, min: 28.0, max: 448, step: 1 }, // health
  fox_dmg: { value: 15, min: 3.75, max: 60, step: 1 }, // damage a hit
  fox_cd: { value: 0.92, min: 0.23, max: 3.68, step: 0.05 }, // seconds between hits
  fox_range: { value: 0.9, min: 0.23, max: 3.6, step: 0.05 }, // reach
  fox_speed: { value: 4.5, min: 1.12, max: 18.0, step: 0.05 }, // cells a second
  fox_rice: { value: 85, min: 21.25, max: 340, step: 1 }, // rice cost
  fox_wood: { value: 35, min: 0, max: 400, step: 5 }, // wood cost
  fox_time: { value: 15, min: 3.75, max: 60, step: 1 }, // seconds to train

  // 외눈 돌팔매.
  sling_hp: { value: 62, min: 15.5, max: 248, step: 1 }, // health
  sling_dmg: { value: 10.5, min: 2.62, max: 42.0, step: 1 }, // damage a hit
  sling_cd: { value: 1.2, min: 0.3, max: 4.8, step: 0.05 }, // seconds between hits
  sling_range: { value: 6.5, min: 1.62, max: 26.0, step: 0.05 }, // reach
  sling_speed: { value: 2.4, min: 0.6, max: 9.6, step: 0.05 }, // cells a second
  sling_rice: { value: 40, min: 10.0, max: 160, step: 1 }, // rice cost
  sling_wood: { value: 35, min: 0, max: 400, step: 5 }, // wood cost
  sling_time: { value: 11, min: 2.75, max: 44, step: 1 }, // seconds to train

  // 두억시니.
  giant_hp: { value: 560, min: 140.0, max: 2240, step: 1 }, // health
  giant_dmg: { value: 38, min: 9.5, max: 152, step: 1 }, // damage a hit
  giant_cd: { value: 2.2, min: 0.55, max: 8.8, step: 0.05 }, // seconds between hits
  giant_range: { value: 1.4, min: 0.35, max: 5.6, step: 0.05 }, // reach
  giant_speed: { value: 1.6, min: 0.4, max: 6.4, step: 0.05 }, // cells a second
  giant_rice: { value: 130, min: 32.5, max: 520, step: 1 }, // rice cost
  giant_wood: { value: 140, min: 0, max: 400, step: 5 }, // wood cost
  giant_time: { value: 26, min: 6.5, max: 104, step: 1 }, // seconds to train

  // 도깨비 대왕.
  king_hp: { value: 1300, min: 325.0, max: 5200, step: 1 }, // health
  king_dmg: { value: 42, min: 10.5, max: 168, step: 1 }, // damage a hit
  king_cd: { value: 1.9, min: 0.47, max: 7.6, step: 0.05 }, // seconds between hits
  king_range: { value: 1.8, min: 0.45, max: 7.2, step: 0.05 }, // reach
  king_speed: { value: 2, min: 0.5, max: 8, step: 0.05 }, // cells a second
  king_rice: { value: 400, min: 100.0, max: 1600, step: 1 }, // rice cost
  king_wood: { value: 400, min: 0, max: 400, step: 5 }, // wood cost
  king_time: { value: 50, min: 12.5, max: 200, step: 1 }, // seconds to train

  // Buildings: the goblins' own share these.
  hall_hp: { value: 1500, min: 375.0, max: 6000, step: 1 }, // 관아, 도깨비굴: health
  hall_rice: { value: 100, min: 0, max: 400, step: 5 }, // rice cost
  hall_wood: { value: 300, min: 0, max: 600, step: 5 }, // wood cost
  hall_time: { value: 45, min: 11.25, max: 180, step: 1 }, // seconds for one worker to build
  house_hp: { value: 320, min: 80.0, max: 1280, step: 1 }, // 초가집, 버섯집: health
  house_rice: { value: 0, min: 0, max: 400, step: 5 }, // rice cost
  house_wood: { value: 70, min: 0, max: 600, step: 5 }, // wood cost
  house_time: { value: 14, min: 3.5, max: 56, step: 1 }, // seconds for one worker to build
  barracks_hp: { value: 750, min: 187.5, max: 3000, step: 1 }, // 훈련장, 싸움터: health
  barracks_rice: { value: 0, min: 0, max: 400, step: 5 }, // rice cost
  barracks_wood: { value: 130, min: 0, max: 600, step: 5 }, // wood cost
  barracks_time: { value: 24, min: 6.0, max: 96, step: 1 }, // seconds for one worker to build
  tower_hp: { value: 420, min: 105.0, max: 1680, step: 1 }, // 망루, 가시 장승: health
  tower_rice: { value: 30, min: 0, max: 400, step: 5 }, // rice cost
  tower_wood: { value: 90, min: 0, max: 600, step: 5 }, // wood cost
  tower_time: { value: 18, min: 4.5, max: 72, step: 1 }, // seconds for one worker to build
  forge_hp: { value: 500, min: 125.0, max: 2000, step: 1 }, // 대장간, 쇠가마: health
  forge_rice: { value: 40, min: 0, max: 400, step: 5 }, // rice cost
  forge_wood: { value: 110, min: 0, max: 600, step: 5 }, // wood cost
  forge_time: { value: 22, min: 5.5, max: 88, step: 1 }, // seconds for one worker to build
  stable_hp: { value: 600, min: 150.0, max: 2400, step: 1 }, // 마구간, 여우굴: health
  stable_rice: { value: 50, min: 0, max: 400, step: 5 }, // rice cost
  stable_wood: { value: 130, min: 0, max: 600, step: 5 }, // wood cost
  stable_time: { value: 26, min: 6.5, max: 104, step: 1 }, // seconds for one worker to build
  shop_hp: { value: 650, min: 162.5, max: 2600, step: 1 }, // 화포청, 두억 제단: health
  shop_rice: { value: 100, min: 0, max: 400, step: 5 }, // rice cost
  shop_wood: { value: 160, min: 0, max: 600, step: 5 }, // wood cost
  shop_time: { value: 32, min: 8.0, max: 128, step: 1 }, // seconds for one worker to build
  tower_dmg: { value: 14, min: 3.5, max: 56, step: 1 }, // damage a shot
  tower_cd: { value: 1, min: 0.25, max: 4, step: 0.05 }, // seconds between shots
  tower_range: { value: 7.5, min: 1.88, max: 30.0, step: 0.05 }, // reach
};
