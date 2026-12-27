// PROTOTYPE - NOT FOR PRODUCTION
// Question: 무서우면 눈앞이 좁아지는 규칙이 초보 운전과 주차를 재미있게 만드는가?
// Date: 2026-12-27
// Every tuning value: value, min, max, step. The game reads them live through tune.<name>.
const V = (value, min, max, step) => ({ value, min, max, step });
window.CONFIG = {
  seed: 1,
  volume: V(.6, 0, 1, .05), music: V(.34, 0, 1, .02),
  // the car (metres, seconds, degrees)
  accel: V(2.5, 1, 6, .1), brake: V(7, 3, 12, .25), drag: V(.55, .1, 2, .05), top_kmh: V(62, 30, 90, 1), back_kmh: V(9, 4, 20, 1), creep: V(1.1, 0, 2.5, .1),
  steer_max: V(37, 20, 50, 1), steer_rate: V(82, 30, 200, 2), steer_back: V(1.35, 0, 4, .05), steer_fast: V(.052, 0, .15, .002), wet_brake: V(.62, .3, 1, .02), hill: V(1.5, 0, 4, .1),
  // the heart: 0 calm, 100 frozen
  calm_idle: V(3.2, 0, 10, .2), calm_drive: V(1.5, 0, 6, .1), breath_good: V(26, 5, 60, 1), breath_poor: V(8, 0, 30, 1), breath_time: V(1.7, .8, 4, .1), breath_window: V(.34, .1, .8, .02),
  h_honk: V(8, 0, 30, 1), h_speed: V(5, 0, 20, .5), h_signal: V(30, 0, 60, 1), h_blinker: V(6, 0, 30, 1), h_walk: V(9, 0, 30, .5), h_scrape: V(20, 0, 60, 1), h_near: V(9, 0, 30, 1), h_centre: V(6, 0, 20, .5), h_rough: V(5, 0, 20, .5),
  see_far: V(1.18, .6, 2, .02), see_near: V(.2, .08, .6, .01), see_from: V(22, 0, 60, 1),
  crash_speed: V(2.6, .5, 8, .1), slack_kmh: V(6, 0, 20, 1),
  // traffic
  cars: V(9, 0, 24, 1), honk_after: V(4.5, 1, 12, .5), green: V(6.5, 3, 20, .5), yellow: V(2.2, 1, 4, .1), allred: V(1, 0, 4, .1), walk_speed: V(1.45, .6, 3, .05),
  // parking and stories
  park_slack: V(.34, .05, 1, .01), park_angle: V(13, 3, 40, 1), park_hold: V(.7, .2, 3, .1), helps_after: V(3, 1, 9, 1), kind_needed: V(8, 1, 14, 1),
  night: V(.76, 0, 1, .02), lookahead: V(1.25, 0, 3, .05),
};
