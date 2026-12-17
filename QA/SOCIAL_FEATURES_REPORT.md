# AlgoQuest — Phase 9: Social Features Report

| Feature | Route | Implementation Status | Findings |
| :--- | :--- | :---: | :--- |
| **Guild Hall Leaderboard** | `/leaderboard` | **Partially Implemented** | Queries `prisma.user` by `currentLeague`; falls back to hardcoded `MOCK_LEADERBOARD` if DB returns 0 rows or errors. |
| **Squad Fellowship** | `/squad` | **UI-Only** | Hardcoded invite code `ALGO-QUEST-HERO-789` and 3 static mock members. No backend routes or DB tables. |
| **Tavern / Discussion** | `/discussion` | **UI-Only** | Local `useState` with 3 mock threads. New posts are not persisted, not moderated, and have no backend XSS sanitization or rate limiting. |
| **Daily Goals** | `/goals` | **Partially Implemented** | Compares lifetime `user.xp` to `50 XP` instead of daily XP; badges come from `/api/v1/gamification/badges`. |
| **Hero Profile & Badges** | `/profile` | **Partially Implemented** | Displays stats and 54 pixel badges; certificate share links point to `algoquest.dev` without DB-backed verification. |
