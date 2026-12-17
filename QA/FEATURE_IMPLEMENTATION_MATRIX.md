# AlgoQuest — Feature Implementation Matrix (Baseline Stage 1)

**Status Classification Legend:**
- **Fully Implemented:** Complete frontend UI + backend API + database persistence working end-to-end.
- **Partially Implemented:** Core flow exists, but has missing edge cases, hardcoded fallbacks, or incomplete mechanics.
- **UI-Only Implementation:** Frontend screen exists with mock/local state only; no backend API or DB persistence.
- **Backend-Only Implementation:** API/service exists without frontend integration.
- **Broken:** Implemented, but fails its core requirement or produces incorrect/unsafe behavior.
- **Missing:** Documented/expected feature with no implementation found.

---

| Feature / Module | Frontend Location | Backend Location | Status | Notes & Evidence |
| :--- | :--- | :--- | :---: | :--- |
| **User Signup & Login** | `app/(auth)/signup`, `login` | `auth.controller.ts`, `auth.service.ts` | **Broken (Security)** | `signup()` overwrites existing user password if email matches (`auth.service.ts:193-216`). |
| **JWT Access & Refresh** | `lib/api/axios.ts` | `utils/jwt.ts`, `auth.service.ts` | **Partially Implemented** | Access token works; refresh token is not rotated, stored, or revocable. |
| **In-Memory Auth Failover** | — | `auth.service.ts`, `data/user_state.json` | **Partially Implemented** | File/memory fallback works on single node, but not durable/shared across Vercel serverless instances. |
| **Onboarding & Placement Quiz** | `app/(onboarding)/*` | `onboarding.controller.ts` | **Partially Implemented** | Quiz UI and endpoints exist; tier selection persists on User. |
| **Dashboard** | `app/(dashboard)/dashboard/page.tsx` | `user.controller.ts`, `arcade.controller.ts` | **Fully Implemented** | Displays active quest, XP, hearts, streak, and Escape Room summary. |
| **World Map & 6 Biomes / 54 Sublevels** | `app/(dashboard)/roadmap/page.tsx` | `roadmap.service.ts`, `data/curriculum*.ts` | **Fully Implemented** | Locked to user's `selectedLevel` tier; sequential unlocking enforced. |
| **Adaptive Stage Engine (3/5/8 stages)** | `app/(dashboard)/sublevel/[sublevelId]/*` | `stage.service.ts` | **Partially Implemented** | Renders 3/5/8 stages correctly; server-side prerequisite enforcement on `/stage/complete` needs audit. |
| **Automatic Tier Graduation (+100 Gems)** | `TierPromotionModal.tsx` | `stage.service.ts` | **Fully Implemented** | Automatically promotes `BEGINNER → INTERMEDIATE → ADVANCED` and awards +100 gems. |
| **DSA Visualizers (6 Types)** | `components/visualizers/*` | — | **Partially Implemented** | Static/hardcoded step arrays; `SortingVisualizer` incomplete (6 steps); `StackQueueVisualizer` lacks Queue; `GraphVisualizer` lacks edges. |
| **Monaco Code Editor (C/C++/Java/Py)** | `components/stages/CodeEditor.tsx` | `judge0.service.ts` | **Fully Implemented** | Supports all 4 languages with Zustand per-language code caching. |
| **Judge0 Run & Submit** | `ProblemStage.tsx`, `GuidedCodeStage.tsx` | `judge0.controller.ts`, `judge0.service.ts` | **Broken (When Unconfigured)** | With `JUDGE0_API_KEY=dummy_key`, fallback unconditionally returns `ACCEPTED` (`passed: true`) for any code. |
| **Pixel Badges (54) & Certificates** | `PixelBadge.tsx`, `profile/page.tsx` | `badge.service.ts`, `pixelBadgeCatalog.ts` | **Partially Implemented** | 54 SVG badges work; certificate verification codes (`AQ-CERT-...`) are ephemeral and `shareUrl` points to `algoquest.dev`. |
| **Daily Algorithm Escape Room (10 Rooms)** | `components/games/escape-room/*` | `arcade.service.ts`, `dailyDungeonGenerator.ts` | **Partially Implemented** | 10 rooms, deterministic UTC Mulberry32 seed, calendar, leaderboard, share card, and audio work; `submit` lacks strict auth and server-side time validation. |
| **8-Bit Chiptune Audio** | `lib/audio/dungeonAudio.ts`, `soundManager.ts` | — | **Fully Implemented** | Web Audio API synthesizer with mute persistence in `localStorage`. |
| **Guild Hall Leaderboard** | `app/(dashboard)/leaderboard/page.tsx` | `gamification.service.ts` | **Partially Implemented** | Queries DB by league, but falls back to `MOCK_LEADERBOARD` if DB query is empty or fails. |
| **Daily Goals & Achievements** | `app/(dashboard)/goals/page.tsx` | `gamification.service.ts` | **Partially Implemented** | Uses total `user.xp` against 50 XP daily target instead of today's earned XP. |
| **Squad Fellowship** | `app/(dashboard)/squad/page.tsx` | None | **UI-Only Implementation** | Hardcoded invite code and 3 static mock party members. |
| **Tavern / Community Discussion** | `app/(dashboard)/discussion/page.tsx` | None | **UI-Only Implementation** | Local React `useState` with 3 mock threads; zero persistence. |
| **Database Migrations** | — | `backend/prisma/schema.prisma` | **Missing** | No `prisma/migrations/` folder; relies on `prisma db push`. |
| **Scheduled Cron Jobs (00:00 UTC)** | — | None | **Missing** | No cron worker; daily dungeon generated on-demand per request. |
| **Vercel Analytics** | `app/layout.tsx` | — | **Fully Implemented** | `@vercel/analytics` mounted in RootLayout. |
