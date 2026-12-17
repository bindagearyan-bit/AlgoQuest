# AlgoQuest — Phase 5: Arcade Reward Integrity Report

1. **XP Breakdown (`arcade.service.ts:150-154`):**
   - Victory Base: `+50`, Defeat Participation: `+15`
   - Time Bonus: `(180 - clampedTime) * 2`
   - Flawless (`clampedLives === 5`): `+150`
   - Speedrunner (`clampedTime <= 90`): `+75`
   - Verified in `arcade.test.ts` (75s, 5 lives -> `totalXpEarned > 200`, `485` XP).
2. **Integrity Gaps:**
   - **P0 (`arcade.controller.ts:34`):** `const userId = req.user?.userId || req.body.userId || 'user_default_aryan';` allows unauthenticated callers to spoof runs for any user ID.
   - **P1 (`arcade.service.ts:107`):** `timeElapsed` is clamped `1..180` from client input with no server-side session start timestamp validation, allowing forged `timeElapsed: 1` submissions.
   - **P2 (`DailyEscapeRun` schema):** No `@@unique([userId, dateString, isPractice])` DB constraint (only `@@index([userId, dateString])`), so concurrent requests during `safeDb` races could insert duplicate scored runs.
