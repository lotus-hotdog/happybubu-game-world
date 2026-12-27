// PROTOTYPE - NOT FOR PRODUCTION
// Question: 어떤 업종이든 회사 하나를 진짜처럼 굴리는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step; read live as tune.<name>.
// Money inside the game is in 만원. "k" is an industry's scale: about its first quarter's revenue.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.4, min: 0, max: 1, step: 0.05 },

  // Time
  quarters: { value: 40, min: 4, max: 80, step: 4 },
  week_seconds: { value: 1.7, min: 0.4, max: 5, step: 0.1 },      // one week at normal speed; 13 weeks a quarter
  fast_speed: { value: 3, min: 1.5, max: 8, step: 0.5 },
  turbo_speed: { value: 10, min: 4, max: 30, step: 1 },

  // Start (times k)
  start_cash: { value: 2.2, min: 0.5, max: 6, step: 0.1 },
  easy_cash: { value: 1.5, min: 1, max: 3, step: 0.1 },           // times start_cash on easy
  hard_cash: { value: 0.75, min: 0.3, max: 1, step: 0.05 },
  easy_demand: { value: 1.15, min: 1, max: 1.5, step: 0.05 },
  hard_demand: { value: 0.92, min: 0.6, max: 1, step: 0.02 },

  // Demand
  score_pull: { value: 3, min: 1, max: 6, step: 0.1 },            // how hard product quality pulls buyers
  brand_pull: { value: 0.022, min: 0, max: 0.06, step: 0.002 },
  price_push: { value: 1, min: 0.4, max: 2, step: 0.05 },         // on top of each segment's own price sense
  variety: { value: 1.5, min: 0, max: 5, step: 0.1 },              // buyers' wish for something else as our share grows
  market_growth: { value: 0.035, min: 0, max: 0.12, step: 0.005 },// a year
  awareness_speed: { value: 0.075, min: 0.01, max: 0.3, step: 0.005 },
  awareness_cost: { value: 0.02, min: 0.002, max: 0.1, step: 0.002 }, // of a market's value, ad money that fills it
  brand_speed: { value: 0.016, min: 0.002, max: 0.08, step: 0.002 },
  trend_boost: { value: 1.7, min: 1, max: 3, step: 0.1 },

  // Making
  line_slack: { value: 1.2, min: 0.8, max: 2, step: 0.05 },       // capacity of the first two lines against k
  line_cost: { value: 0.45, min: 0.1, max: 1.5, step: 0.02 },     // one line, times k
  defect_base: { value: 0.045, min: 0, max: 0.2, step: 0.005 },
  scale_saving: { value: 0.05, min: 0, max: 0.12, step: 0.005 },  // unit cost saved each time volume doubles
  holding: { value: 0.002, min: 0, max: 0.02, step: 0.001 },      // storage a week, of the stock's value
  auto_cost: { value: 0.12, min: 0.02, max: 0.5, step: 0.01 },    // one automation level for one line, times k

  // People
  wage: { value: 1050, min: 400, max: 3000, step: 50 },           // one person a quarter
  overhead: { value: 0.16, min: 0, max: 0.6, step: 0.02 },        // rent and running costs, of payroll
  overhead_fix: { value: 0.045, min: 0, max: 0.2, step: 0.005 },  // of k, a quarter
  quit_base: { value: 0.0045, min: 0, max: 0.03, step: 0.0005 },  // a week
  hire_cost: { value: 0.25, min: 0, max: 1, step: 0.05 },         // of a quarter's pay
  fire_cost: { value: 0.6, min: 0, max: 2, step: 0.05 },

  // Research
  dev_pace: { value: 1, min: 0.3, max: 3, step: 0.05 },
  tech_pace: { value: 0.0042, min: 0.001, max: 0.02, step: 0.0002 },
  tree_pace: { value: 2.4, min: 0.3, max: 6, step: 0.05 },
  lead_drag: { value: 4, min: 0, max: 10, step: 0.5 },            // the further ahead, the slower research goes
  rival_pace: { value: 1, min: 0, max: 3, step: 0.05 },           // how fast rivals' technology grows

  // Money
  tax: { value: 0.22, min: 0, max: 0.5, step: 0.01 },
  depreciation: { value: 0.03, min: 0, max: 0.2, step: 0.005 },   // a quarter
  spread: { value: 0.012, min: 0, max: 0.1, step: 0.002 },        // on top of the base rate, a year
  exec_pay: { value: 0.005, min: 0.001, max: 0.03, step: 0.001 }, // of company size, plus as much per skill point
  dept_cost: { value: 0.008, min: 0.001, max: 0.04, step: 0.001 },
  loy_up: { value: 5, min: 0, max: 20, step: 1 },
  loy_down: { value: 6, min: 0, max: 20, step: 1 },

  // World
  event_chance: { value: 0.62, min: 0, max: 1, step: 0.02 },      // one mid-quarter event
  cycle: { value: 1, min: 0, max: 2.5, step: 0.1 },               // how hard the economy swings
  broke_quarters: { value: 2, min: 1, max: 6, step: 1 },

  // Company stages and final grades: company value, times the first industry's k
  stage_1: { value: 6, min: 2, max: 20, step: 1 },
  stage_2: { value: 30, min: 5, max: 100, step: 1 },
  stage_3: { value: 180, min: 20, max: 1000, step: 10 },
  stage_4: { value: 1200, min: 50, max: 5000, step: 50 },
};
