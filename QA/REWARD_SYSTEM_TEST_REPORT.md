# AlgoQuest — Phase 4: Reward System Test Report

| Reward Mechanic | Expected Behavior | Observed Behavior | Status |
| :--- | :--- | :--- | :---: |
| Stage XP (`XP_MAP`) | +10 to +100 XP per stage, awarded once | Awarded server-side, but repeatable on already-completed stages | **Partial (P1)** |
| Sublevel Completion Bonus | +500 XP + Pixel Badge | Awarded on `stageNumber >= maxStage`; badge persisted to `UserBadge` | **Pass (Repeatable XP Bug)** |
| Tier Graduation Bonus | +100 Gems once per tier promotion | Increments `gems` by 100 when `nextTier` unlocks | **Pass** |
| Heart Deduction & Refill | -1 heart on fail; 50 gems to refill to 5 | `refillHearts` error (`Not enough gems`) swallowed by `catch` returning mock success | **Fail (P1)** |
| Daily Escape Room Rewards | Base + Time + Speedrunner + Flawless XP | Verified via `arcade.test.ts`: 75s flawless run awarded >200 XP and `Escapist of` badge | **Pass (Test)** |
