// PROTOTYPE - NOT FOR PRODUCTION
// Question: 봉화로 습격을 미리 보고 맞는 군대를 길러 막아 낼 때 지휘하는 맛이 나는가?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 }, // master volume

  // Economy. Resources are rice and wood; times in seconds.
  start_rice: { value: 220, min: 55.0, max: 880, step: 1 }, // rice at the start
  start_wood: { value: 170, min: 42.5, max: 680, step: 1 }, // wood at the start
  carry: { value: 8, min: 1, max: 30, step: 1 }, // what a worker carries
  gather_time: { value: 3.6, min: 0.9, max: 14.4, step: 0.05 }, // seconds to fill the load
  tree_wood: { value: 130, min: 32.5, max: 520, step: 1 }, // wood in one tree
  paddy_slots: { value: 4, min: 1, max: 10, step: 1 }, // workers a paddy takes
  pop_hall: { value: 12, min: 3.0, max: 48, step: 1 }, // people the hall houses
  pop_house: { value: 6, min: 1, max: 20, step: 1 }, // people a house adds
  pop_max: { value: 60, min: 15.0, max: 240, step: 1 }, // most people
  repair_rate: { value: 14, min: 3.5, max: 56, step: 1 }, // health a second a worker repairs
  repair_wood: { value: 0.12, min: 0, max: 1, step: 0.01 }, // wood per point of health repaired

  // Beacons.
  beacon_light: { value: 5, min: 1, max: 20, step: 0.5 }, // seconds to light one
  beacon_douse: { value: 9, min: 1, max: 30, step: 0.5 }, // seconds the goblins need to put one out
  beacon_income: { value: 4, min: 0, max: 20, step: 1 }, // rice and wood each lit beacon sends
  beacon_every: { value: 4, min: 1, max: 20, step: 0.5 }, // seconds between those
  beacon_delay: { value: 14, min: 0, max: 60, step: 1 }, // seconds longer between raids with all four lit

  // Raids. A raid is bought from a budget: each goblin has a cost.
  first_wave: { value: 100, min: 25.0, max: 400, step: 1 }, // seconds to the first raid
  wave_every: { value: 68, min: 17.0, max: 272, step: 1 }, // seconds between raids
  wave_base: { value: 2.4, min: 0.6, max: 9.6, step: 0.05 }, // budget of the first raid
  wave_grow: { value: 1.7, min: 0.42, max: 6.8, step: 0.05 }, // budget added each raid
  wave_curve: { value: 0.13, min: 0, max: 1, step: 0.01 }, // budget added by the raid number squared
  beacon_raid: { value: 0.35, min: 0, max: 1, step: 0.05 }, // chance a raid goes for a lit beacon
  easy_budget: { value: 0.6, min: 0.15, max: 2.4, step: 0.05 }, // budget multiplier, easy
  hard_budget: { value: 1.35, min: 0.34, max: 5.4, step: 0.05 }, // budget multiplier, hard
  easy_time: { value: 1.25, min: 0.31, max: 5.0, step: 0.05 }, // raid timer multiplier, easy
  hard_time: { value: 0.88, min: 0.22, max: 3.52, step: 0.05 }, // raid timer multiplier, hard
  guard_every: { value: 15, min: 6.5, max: 104, step: 1 }, // seconds for the den to replace a guard
  guard_first: { value: 7, min: 0, max: 30, step: 1 }, // guards at the den before the first raid
  guard_grow: { value: 1.3, min: 0, max: 5, step: .1 }, // guards it adds each raid
  king_at: { value: 0.55, min: 0.1, max: 1, step: 0.05 }, // share of the den's health at which the king comes out

  // Fighting.
  counter: { value: 1.8, min: 1, max: 4, step: 0.1 }, // damage multiplier for the right match: foot beats swift, swift beats shot, shot beats foot
  aggro: { value: 6.5, min: 2, max: 14, step: 0.5 }, // distance at which an idle unit joins a fight
  heal: { value: 2.5, min: 0, max: 20, step: 0.5 }, // health a second near the hall, out of a fight
  giant_raze: { value: 2.4, min: 0.6, max: 9.6, step: 0.05 }, // giant damage multiplier on buildings
  rocket_raze: { value: 2, min: 0.5, max: 8, step: 0.05 }, // rocket cart damage multiplier on buildings

  // 일꾼.
  worker_hp: { value: 45, min: 11.25, max: 180, step: 1 }, // health
  worker_dmg: { value: 4, min: 1.0, max: 16, step: 0.05 }, // damage a hit
  worker_cd: { value: 1.2, min: 0.3, max: 4.8, step: 0.05 }, // seconds between hits
  worker_range: { value: 0.7, min: 0.17, max: 2.8, step: 0.05 }, // reach
  worker_speed: { value: 2.7, min: 0.68, max: 10.8, step: 0.05 }, // cells a second
  worker_rice: { value: 50, min: 12.5, max: 200, step: 1 }, // rice cost
  worker_wood: { value: 0, min: 0, max: 400, step: 5 }, // wood cost
  worker_time: { value: 8, min: 2.0, max: 32, step: 0.05 }, // seconds to train

  // 창병.
  spear_hp: { value: 95, min: 23.75, max: 380, step: 1 }, // health
  spear_dmg: { value: 11, min: 2.75, max: 44, step: 1 }, // damage a hit
  spear_cd: { value: 1, min: 0.25, max: 4, step: 0.05 }, // seconds between hits
  spear_range: { value: 1.2, min: 0.3, max: 4.8, step: 0.05 }, // reach
  spear_speed: { value: 2.5, min: 0.62, max: 10.0, step: 0.05 }, // cells a second
  spear_rice: { value: 55, min: 13.75, max: 220, step: 1 }, // rice cost
  spear_wood: { value: 15, min: 0, max: 400, step: 5 }, // wood cost
  spear_time: { value: 8, min: 2.0, max: 32, step: 0.05 }, // seconds to train

  // 궁수.
  archer_hp: { value: 58, min: 14.5, max: 232, step: 1 }, // health
  archer_dmg: { value: 9, min: 2.25, max: 36, step: 0.05 }, // damage a hit
  archer_cd: { value: 1.15, min: 0.29, max: 4.6, step: 0.05 }, // seconds between hits
  archer_range: { value: 6.5, min: 1.62, max: 26.0, step: 0.05 }, // reach
  archer_speed: { value: 2.5, min: 0.62, max: 10.0, step: 0.05 }, // cells a second
  archer_rice: { value: 40, min: 10.0, max: 160, step: 1 }, // rice cost
  archer_wood: { value: 40, min: 0, max: 400, step: 5 }, // wood cost
  archer_time: { value: 9, min: 2.25, max: 36, step: 0.05 }, // seconds to train

  // 기마병.
  horse_hp: { value: 115, min: 28.75, max: 460, step: 1 }, // health
  horse_dmg: { value: 13, min: 3.25, max: 52, step: 1 }, // damage a hit
  horse_cd: { value: 1, min: 0.25, max: 4, step: 0.05 }, // seconds between hits
  horse_range: { value: 1.1, min: 0.28, max: 4.4, step: 0.05 }, // reach
  horse_speed: { value: 4.4, min: 1.1, max: 17.6, step: 0.05 }, // cells a second
  horse_rice: { value: 90, min: 22.5, max: 360, step: 1 }, // rice cost
  horse_wood: { value: 30, min: 0, max: 400, step: 5 }, // wood cost
  horse_time: { value: 12, min: 3.0, max: 48, step: 1 }, // seconds to train

  // 화차.
  cart_hp: { value: 100, min: 25.0, max: 400, step: 1 }, // health
  cart_dmg: { value: 13, min: 3.25, max: 52, step: 1 }, // damage a hit, each of its rockets
  cart_cd: { value: 4.6, min: 1.15, max: 18.4, step: 0.05 }, // seconds between hits
  cart_range: { value: 9, min: 2.25, max: 36, step: 0.05 }, // reach
  cart_speed: { value: 1.7, min: 0.42, max: 6.8, step: 0.05 }, // cells a second
  cart_rice: { value: 110, min: 27.5, max: 440, step: 1 }, // rice cost
  cart_wood: { value: 130, min: 0, max: 400, step: 5 }, // wood cost
  cart_time: { value: 18, min: 4.5, max: 72, step: 1 }, // seconds to train

  // 방망이 도깨비.
  club_hp: { value: 85, min: 21.25, max: 340, step: 1 }, // health
  club_dmg: { value: 10, min: 2.5, max: 40, step: 1 }, // damage a hit
  club_cd: { value: 1.1, min: 0.28, max: 4.4, step: 0.05 }, // seconds between hits
  club_range: { value: 1, min: 0.25, max: 4, step: 0.05 }, // reach
  club_speed: { value: 2.1, min: 0.53, max: 8.4, step: 0.05 }, // cells a second

  // 불여우.
  fox_hp: { value: 66, min: 16.5, max: 264, step: 1 }, // health
  fox_dmg: { value: 11, min: 2.75, max: 44, step: 1 }, // damage a hit
  fox_cd: { value: 0.9, min: 0.23, max: 3.6, step: 0.05 }, // seconds between hits
  fox_range: { value: 0.9, min: 0.23, max: 3.6, step: 0.05 }, // reach
  fox_speed: { value: 4.1, min: 1.02, max: 16.4, step: 0.05 }, // cells a second

  // 외눈 돌팔매.
  sling_hp: { value: 52, min: 13.0, max: 208, step: 1 }, // health
  sling_dmg: { value: 9, min: 2.25, max: 36, step: 0.05 }, // damage a hit
  sling_cd: { value: 1.4, min: 0.35, max: 5.6, step: 0.05 }, // seconds between hits
  sling_range: { value: 6, min: 1.5, max: 24, step: 0.05 }, // reach
  sling_speed: { value: 2.2, min: 0.55, max: 8.8, step: 0.05 }, // cells a second

  // 두억시니.
  giant_hp: { value: 430, min: 107.5, max: 1720, step: 1 }, // health
  giant_dmg: { value: 34, min: 8.5, max: 136, step: 1 }, // damage a hit
  giant_cd: { value: 2.2, min: 0.55, max: 8.8, step: 0.05 }, // seconds between hits
  giant_range: { value: 1.4, min: 0.35, max: 5.6, step: 0.05 }, // reach
  giant_speed: { value: 1.5, min: 0.38, max: 6.0, step: 0.05 }, // cells a second

  // 도깨비 대왕.
  king_hp: { value: 1700, min: 300.0, max: 4800, step: 1 }, // health
  king_dmg: { value: 42, min: 10.5, max: 168, step: 1 }, // damage a hit
  king_cd: { value: 1.9, min: 0.47, max: 7.6, step: 0.05 }, // seconds between hits
  king_range: { value: 1.8, min: 0.45, max: 7.2, step: 0.05 }, // reach
  king_speed: { value: 2, min: 0.5, max: 8, step: 0.05 }, // cells a second

  // Buildings.
  hall_hp: { value: 1500, min: 375.0, max: 6000, step: 1 }, // 관아 health
  house_hp: { value: 320, min: 80.0, max: 1280, step: 1 }, // 초가집 health
  house_rice: { value: 0, min: 0, max: 400, step: 5 }, // rice cost
  house_wood: { value: 60, min: 0, max: 400, step: 5 }, // wood cost
  house_time: { value: 11, min: 2.75, max: 44, step: 1 }, // seconds for one worker to build
  barracks_hp: { value: 650, min: 162.5, max: 2600, step: 1 }, // 훈련장 health
  barracks_rice: { value: 0, min: 0, max: 400, step: 5 }, // rice cost
  barracks_wood: { value: 120, min: 0, max: 400, step: 5 }, // wood cost
  barracks_time: { value: 17, min: 4.25, max: 68, step: 1 }, // seconds for one worker to build
  tower_hp: { value: 420, min: 105.0, max: 1680, step: 1 }, // 망루 health
  tower_rice: { value: 40, min: 0, max: 400, step: 5 }, // rice cost
  tower_wood: { value: 90, min: 0, max: 400, step: 5 }, // wood cost
  tower_time: { value: 15, min: 3.75, max: 60, step: 1 }, // seconds for one worker to build
  den_hp: { value: 3600, min: 500.0, max: 8000, step: 1 }, // 도깨비굴 health
  totem_hp: { value: 420, min: 75.0, max: 1200, step: 1 }, // 가시 장승 health
  tower_dmg: { value: 13, min: 3.25, max: 52, step: 1 }, // damage a shot
  tower_cd: { value: 1, min: 0.25, max: 4, step: 0.05 }, // seconds between shots
  tower_range: { value: 8, min: 2.0, max: 32, step: 0.05 }, // reach
  totem_dmg: { value: 16, min: 3.25, max: 52, step: 1 }, // damage a shot
  totem_cd: { value: 1.3, min: 0.33, max: 5.2, step: 0.05 }, // seconds between shots
  totem_range: { value: 7, min: 1.75, max: 28, step: 0.05 }, // reach
};
