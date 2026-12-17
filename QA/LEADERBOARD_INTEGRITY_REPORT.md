# AlgoQuest — Phase 9: Leaderboard Integrity Report

1. **Main Guild Leaderboard (`gamification.service.ts:91-122`):**
   - Server-side `orderBy: { xp: 'desc' }` by `currentLeague`, `take: 50`.
   - **Risk:** Because `stage.service.ts` allows infinite XP farming on completed stages and `judge0.service.ts` (unconfigured) awards XP for any code, leaderboard XP rankings can be inflated.
   - **Fallback Risk:** Empty league or DB error returns `MOCK_LEADERBOARD` (`PixelMaster`, `AlgoNinja`, etc.) to students as if they were real users.
2. **Daily Escape Room Leaderboard (`arcade.service.ts`):**
   - Scoped by UTC `dateString`, ranked by `timeElapsed ASC`.
   - **Risk:** Unauthenticated `userId` spoofing in `arcade.controller.ts` and unverified client-supplied `timeElapsed` allow forged `1s` flawless leaderboard entries.
