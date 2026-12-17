# AlgoQuest — Phase 11: Performance Report

**Measured Frontend Build Metrics (Next.js 14.2.16):**
- Shared First Load JS: **87.2 kB** (lightweight).
- Route bundles: `/` (`112 kB`), `/dashboard` (`144 kB`), `/roadmap` (`147 kB`), `/arcade/escape-room` (`170 kB`), `/sublevel/[sublevelId]/stage/[stageNumber]` (`218 kB` due to Monaco Editor).
- Recent optimization (`4185748`): removed render-blocking CSS `@import` for Google Fonts, added `timeout: 8000` on Axios, added shallow equality guard in `userStore.ts`, and `transform-gpu` on `TopNavBar.tsx`.

**Measured Backend Latency:**
- `tests/auth.test.ts` (validation/unit-like): **9–25 ms**.
- `tests/arcade.test.ts` (`safeDb` 1500ms timeout): **1,519–3,041 ms** when DB is unreachable; **16 ms** for pure CPU `practice/:date`.
- `roadmap/levels` & `gamification/leaderboard`: **>5,000 ms** timeout when DB stalls (no `safeDb` timeout wrapper).
