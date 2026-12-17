# AlgoQuest — Phase 7: API Test Report

**Automated Execution (`cd backend; npm test`):**
- **Total:** 20 tests across 4 suites (`18 passed`, `2 failed`, Duration: `34.294 s`).
- `tests/auth.test.ts`: **4/4 Passed** (validation, empty login, 401 on `/me`, logout).
- `tests/arcade.test.ts`: **7/7 Passed** (today dungeon, invalid submit 400, victory XP/badge, leaderboard, streak, practice, calendar).
- `tests/stage.test.ts`: **4/5 Passed, 1 Failed** (`GET /api/v1/roadmap/levels` timed out at `5016 ms`).
- `tests/gamification.test.ts`: **3/4 Passed, 1 Failed** (`GET /api/v1/gamification/leaderboard` timed out at `5008 ms`).

**API Endpoint & Authorization Audit:**
- Consistent `{ success, data }` / `{ success, message, errors }` response envelope via `utils/response.ts`.
- **Missing Auth Guards:** `arcade.routes.ts` uses `flexibleAuth` on `POST /escape-room/submit`, allowing unauthenticated `req.body.userId` spoofing.
- **Missing Ownership / Prerequisite Checks:** `POST /api/v1/stage/complete` does not verify if `sublevelId` or `stageNumber` is unlocked for the user.
