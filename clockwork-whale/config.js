// PROTOTYPE - NOT FOR PRODUCTION
// Question: 태엽 한 가닥을 어느 방에 감아 줄지 고르며 고래 뱃속을 뛰어다니는 일이 여섯 장 내내 새롭고 신나는가?
// Date: 2027-01-01
// Every tuning value lives here, each with value, min, max and step; the game reads them live through tune.<name>.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.5, min: 0, max: 1, step: 0.05 },
  run: { value: 4.4, min: 2, max: 9, step: 0.1 },            // captain, whale units a second
  climb: { value: 0.34, min: 0.1, max: 1, step: 0.02 },      // seconds a ladder
  crew_run: { value: 3, min: 1, max: 8, step: 0.1 },
  wind_mark: { value: 0.72, min: 0.3, max: 1.4, step: 0.02 }, // seconds of winding to the white mark
  wind_window: { value: 0.13, min: 0.04, max: 0.4, step: 0.01 }, // width of the perfect moment, seconds
  wind_slip: { value: 0.3, min: 0.1, max: 1, step: 0.02 },   // after the mark, until the key slips
  perfect: { value: 3, min: 1, max: 6, step: 0.25 },         // power of a perfect wind
  spring: { value: 6, min: 3, max: 12, step: 1 },            // most spring the heart holds
  hull: { value: 10, min: 4, max: 20, step: 1 },             // planks
  weak: { value: 3, min: 1, max: 5, step: 0.25 },            // the right weapon
  strong: { value: 0.15, min: 0, max: 1, step: 0.05 },        // the wrong weapon
  plain: { value: 0.5, min: 0.1, max: 1, step: 0.05 },        // neither right nor wrong
  heat_cut: { value: 0.8, min: 0, max: 3, step: 0.1 },       // power lost for each time a hot room is used again
  heat_fall: { value: 0.22, min: 0.05, max: 2, step: 0.05 },  // heat lost a second
  grow: { value: 0.6, min: 0, max: 1, step: 0.05 },         // enemies get tougher each chapter
  boss_grow: { value: 0.75, min: 0, max: 2, step: 0.05 },
  boss_part: { value: 20, min: 5, max: 60, step: 1 },        // a shield of the great enemy
  same_lane: { value: 1.4, min: 1, max: 3, step: 0.1 },      // a shot from the same lane
  crew_every: { value: 3, min: 1, max: 8, step: 0.1 },       // seconds between a crew member's own shots
  crew_power: { value: 0.3, min: 0.1, max: 2, step: 0.05 },
  combo_time: { value: 5, min: 1, max: 12, step: 0.25 },     // seconds; rooms are a run apart
  combo_step: { value: 0.25, min: 0.05, max: 1, step: 0.05 },
  lane_time: { value: 0.5, min: 0.2, max: 1.5, step: 0.05 }, // seconds to change a lane
  slide: { value: 5.6, min: 1, max: 12, step: 0.2 },         // how fast loose things slide on a tilt
  tele_shot: { value: 1.5, min: 0.5, max: 3, step: 0.05 },   // seconds of warning
  tele_hook: { value: 1.7, min: 0.5, max: 3, step: 0.05 },
  tele_dive: { value: 1.9, min: 0.5, max: 3, step: 0.05 },
  tele_bolt: { value: 1.8, min: 0.5, max: 3, step: 0.05 },
  tele_roar: { value: 3, min: 1, max: 5, step: 0.05 },
  enemy_rest: { value: 3.2, min: 1, max: 10, step: 0.1 },    // seconds between one enemy's attacks
  storm_stars: { value: 3, min: 1, max: 6, step: 0.5 },      // the risky road's star factor
  jar: { value: 40, min: 10, max: 200, step: 5 },            // banked stars that open a box
  jackpot: { value: 0.05, min: 0, max: 0.5, step: 0.01 },
  pity: { value: 30, min: 5, max: 60, step: 1 },             // boxes until a big one is certain
  gold_time: { value: 10, min: 3, max: 20, step: 0.5 },      // seconds of the whale's song
  shortcut: { value: 0.13, min: 0.05, max: 0.3, step: 0.01 }, // share of the road a wind gate saves
  boss_open: { value: 7, min: 3, max: 15, step: 0.5 },       // seconds the boss lies open
  boss_core: { value: 40, min: 10, max: 120, step: 2 },      // a phase of its heart
  need_saved: { value: 14, min: 1, max: 30, step: 1 },       // people to rescue for the brightest ending
  need_songs: { value: 4, min: 0, max: 6, step: 1 },
  few_saved: { value: 5, min: 0, max: 20, step: 1 },         // this few, and the island stays below
  road: { value: 1, min: 0.4, max: 2, step: 0.05 },          // length of every road
};
