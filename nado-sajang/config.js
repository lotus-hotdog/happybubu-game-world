// PROTOTYPE - NOT FOR PRODUCTION
// Question: 패키지를 짜고 분기 실적을 받아보는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Money is in 만원 (10,000 KRW).
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.4, min: 0, max: 1, step: 0.05 },

  // Time
  quarters: { value: 40, min: 4, max: 80, step: 4 },             // length of a run
  quarter_seconds: { value: 30, min: 12, max: 60, step: 1 },     // one quarter at normal speed
  fast_speed: { value: 2.5, min: 1.5, max: 5, step: 0.5 },       // speed on key 2

  // Money
  start_cash: { value: 5500, min: 500, max: 10000, step: 100 },
  start_rep: { value: 30, min: 0, max: 100, step: 1 },
  fair_markup: { value: 1.36, min: 1.05, max: 2, step: 0.01 },    // price / cost that feels fair
  rent_0: { value: 300, min: 0, max: 2000, step: 20 },           // per quarter, by office size
  rent_1: { value: 900, min: 0, max: 4000, step: 20 },
  rent_2: { value: 1500, min: 0, max: 8000, step: 50 },
  rent_3: { value: 3500, min: 0, max: 15000, step: 50 },
  office_cost_1: { value: 2500, min: 500, max: 10000, step: 100 },
  office_cost_2: { value: 8000, min: 1000, max: 30000, step: 500 },
  office_cost_3: { value: 25000, min: 5000, max: 80000, step: 1000 },
  depreciation: { value: 0.04, min: 0, max: 0.2, step: 0.01 },   // of fixed assets, per quarter
  launch_fee: { value: 150, min: 0, max: 1000, step: 10 },       // plus 1.5x the fare
  refresh_rate: { value: 0.6, min: 0.1, max: 1, step: 0.05 },    // refresh cost as part of the launch fee

  // Customers
  arrivals: { value: 12, min: 4, max: 40, step: 1 },             // figures per quarter before rep and season
  people_per_party: { value: 5, min: 1, max: 12, step: 1 },      // travellers one party member stands for
  patience: { value: 11, min: 3, max: 30, step: 0.5 },           // seconds in the queue
  walk_speed: { value: 6, min: 2, max: 12, step: 0.5 },          // units per second
  service_time: { value: 2.9, min: 1, max: 10, step: 0.1 },      // seconds at the counter, skill 3
  winter_demand: { value: 0.6, min: 0.3, max: 1.2, step: 0.05 },
  price_sense: { value: 5, min: 1, max: 12, step: 0.25 },        // how hard a high price bites
  base_appeal: { value: -1.4, min: -4, max: 1, step: 0.1 },      // how easily anyone buys; lower is harder
  trend_bonus: { value: 0.7, min: 0, max: 2, step: 0.05 },
  fresh_decay: { value: 0.09, min: 0, max: 0.4, step: 0.01 },    // a package ages this much a quarter

  // Staff
  wage_base: { value: 480, min: 100, max: 1200, step: 10 },      // per quarter
  wage_skill: { value: 70, min: 0, max: 300, step: 5 },          // per point of best skill
  wage_raise: { value: 0.04, min: 0, max: 0.2, step: 0.01 },     // each year
  skill_growth: { value: 0.09, min: 0, max: 0.5, step: 0.01 },   // per quarter in the job
  guide_teams: { value: 3.4, min: 1, max: 12, step: 0.2 },       // tours a guide leads a quarter, plus 1.2 per skill

  // Goals
  goal_prize: { value: 100, min: 0, max: 1000, step: 10 },       // grows with the office
  year_goal: { value: 36000, min: 5000, max: 100000, step: 1000 }, // first year's revenue goal
  year_prize: { value: 0.01, min: 0, max: 0.1, step: 0.005 },     // of the year's revenue

  // Executives and the boardroom
  exec_base: { value: 130, min: 0, max: 1000, step: 10 },        // executive pay per quarter, grows with the office
  exec_skill: { value: 90, min: 0, max: 400, step: 5 },          // plus this per point of skill
  partner_pay: { value: 0.7, min: 0.1, max: 1, step: 0.05 },     // the founding partner takes less
  dept_cost: { value: 90, min: 10, max: 500, step: 10 },         // one budget step, grows with the office
  cap_budget: { value: 4, min: 0, max: 12, step: 0.5 },          // capability a budget step adds a quarter
  cap_exec: { value: 1.7, min: 0, max: 5, step: 0.1 },           // capability per point of executive skill
  cap_decay: { value: 3, min: 0, max: 10, step: 0.5 },           // capability lost each quarter
  loy_up: { value: 5, min: 0, max: 20, step: 1 },                // trust when you take their advice
  loy_down: { value: 6, min: 0, max: 20, step: 1 },              // trust lost when you do not
  proj_base: { value: 0.45, min: 0, max: 1, step: 0.05 },        // chance a project ends on time, plus skill
  online_share: { value: 0.45, min: 0, max: 2, step: 0.05 },     // online orders against walk-ins
  loan_rate: { value: 0.04, min: 0, max: 0.2, step: 0.005 },     // interest per quarter
  stage_1: { value: 8000, min: 1000, max: 50000, step: 500 },    // net assets for each company stage
  stage_2: { value: 30000, min: 5000, max: 200000, step: 1000 },

  // Technology investment
  rd_step: { value: 120, min: 10, max: 1000, step: 10 },         // one investment step a quarter, grows with the office
  rd_asset: { value: 0.6, min: 0, max: 1, step: 0.05 },          // part of research kept as an asset
  tech_cost_1: { value: 350, min: 50, max: 5000, step: 50 },     // research each level takes
  tech_cost_2: { value: 1100, min: 100, max: 10000, step: 50 },
  tech_cost_3: { value: 3500, min: 200, max: 30000, step: 100 },
  tech_cost_4: { value: 10000, min: 500, max: 80000, step: 500 },
  tech_book: { value: 0.25, min: 0, max: 1, step: 0.05 },        // online orders per level; the app project is 1
  tech_auto: { value: 0.05, min: 0, max: 0.2, step: 0.01 },      // counter time saved per level
  tech_data: { value: 0.1, min: 0, max: 0.5, step: 0.01 },       // appeal per level
  tech_supply: { value: 0.015, min: 0, max: 0.06, step: 0.005 }, // travel cost saved per level
  tech_risk: { value: 0.04, min: 0, max: 0.2, step: 0.01 },      // outage chance per level security lags behind

  // Reputation and trouble
  rep_speed: { value: 0.22, min: 0.02, max: 0.6, step: 0.02 },   // how fast reputation follows satisfaction
  event_chance: { value: 0.5, min: 0, max: 1, step: 0.05 },
  broke_quarters: { value: 2, min: 1, max: 6, step: 1 },         // quarters in the red before bankruptcy

  // Final grades: assets needed (만원)
  grade_2: { value: 25000, min: 5000, max: 100000, step: 1000 },
  grade_3: { value: 70000, min: 10000, max: 300000, step: 5000 },
  grade_4: { value: 150000, min: 20000, max: 600000, step: 5000 },
  grade_4_rep: { value: 75, min: 0, max: 100, step: 1 },
};
