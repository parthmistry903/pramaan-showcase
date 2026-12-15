// Measured results that live in Pramaan's docs rather than in the recorded JSON. Each line names its source in
// FINAL_Pramaan (README "Results", GUIDE.md, INTERVIEW.md, ARCHITECTURE.md §1 and §16). Do not round these up.

export const WORLD = {
  parcels: 10_000,
  villages: 20,
  seed: 42,
  model: "v1-8e40ce03",
  recordsAsOf: "2026-12-01",
  recordedOn: "2026-12-07",
} as const;

// README Results: title rules
export const RULES = { defectsPlanted: 4_852, parcelsWithDefects: 3_870, cleanParcels: 6_130, falseFlags: 0, chainRules: 7, gapRules: 5 } as const;

// README Results + model card (data.gold = 400, gold_scored = 375)
export const MODEL = {
  goldParcels: 400,
  prAuc: { xgboost: 0.632, logistic: 0.611, checklist: 0.417 },
  recallAt90: { xgboost: 0.25, logistic: 0.211, checklist: 0.039 },
  ece: 0.046,
  eceUncalibrated: 0.094,
  eceFloor: 0.051, // a perfectly calibrated model's expected ECE on 375 parcels (README, Scope)
  labelNoise: 0.08,
  falseClears: { forced: 20, abstaining: 15 },
  coverage: 0.938,
  unclearParcels: 587, // of 10,000 (admin stats tiers.UNCLEAR)
  tiers: { low: "under 15%", high: "from 40%" },
  cures: { parcels: 2_910, lowered: 2_758, raised: 140, raisedShare: 0.048 },
} as const;

// README Results + INTERVIEW Q9: option pricing
export const PRICING = {
  textbook: { steps: 200, paths: 20_000, agreement: 0.58 },
  chosen: { steps: 1_000, paths: 200_000 },
  minShareOfValue: 0.001, // "every option worth 0.1% of its parcel or more"
  parcels: 9_413,
  worstGap: 0.0175,
  msEach: 2,
  tolerance: 0.02,
} as const;

// README Results + DEPLOY.md B: backend under load (k6) and the ledger
export const BACKEND = {
  mapP95: "74–127 ms", // quiet laptop, 100 users; 192 ms under memory pressure; 0 failed requests
  users: 100,
  whatIfMedianMs: 57,
  whatIfP95Ms: 84,
  ledger: { clients: 50, payments: 1, racingMoves: 50, wins: 1, conflicts: 49 },
  seedSeconds: 32.5, // DEPLOY.md: the seed on the production stack
} as const;

// README Results + GUIDE §10; CI's latest run on GitHub is green (8 Dec 2026)
export const TESTS = { backend: 499, browser: 87, engineCoverage: 1, a11y: "axe, WCAG 2.2 AA" } as const;

// ARCHITECTURE.md §1 (cites DoLR's DILRMP-MIS 4.0 and its 2025 Quality Evaluation Study)
export const PROBLEM = {
  computerized: "99.7%",
  autoMutationStates: 17,
  titleSearchCost: "₹4,000–₹40,000+",
  titleSearchTime: "1–4 weeks",
} as const;
