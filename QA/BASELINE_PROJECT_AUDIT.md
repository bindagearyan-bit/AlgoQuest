# AlgoQuest — Stage 1: Baseline Project Audit & Testing Plan

**Audit Date:** 2026-12-18  
**Phase:** Phase 0 / Stage 1 — Project Discovery & Baseline Audit (Read-Only)  
**Scope:** Full-stack codebase inspection (`frontend/`, `backend/`, `backend/prisma/`, `QA/`)

---

## 1. Executive Baseline Summary

AlgoQuest is a full-stack Next.js 14 + Express + Prisma + Supabase PostgreSQL educational platform with a strong 16-bit pixel-art identity, a 6-unit/54-sublevel DSA curriculum, a Daily Algorithm Escape Room, and a Judge0 code execution integration.

However, a read-only baseline inspection of the actual source code reveals **major discrepancies between documented/README claims and actual implementation**, as well as **multiple critical (P0) security, educational correctness, and data-integrity defects** that must be addressed before the platform can be approved for real-world student use.

---

## 2. README & Claims vs. Reality Discrepancies

| Area | Claimed in README / Spec | Actual Codebase Reality | Gap Classification |
| :--- | :--- | :--- | :--- |
| **Judge0 Code Evaluation & Local Fallback** | "Executes against hidden and public test cases... Automated local evaluation fallback prevents downtime." | In `backend/src/services/judge0.service.ts` (lines 186–200, 331–345), when `JUDGE0_API_KEY` is `'dummy_key'` (its current value in `backend/.env`), the fallback **unconditionally returns `status: 'ACCEPTED', passed: true`** for all test cases without compiling or running code, awarding XP for empty/broken submissions. | **Broken / P0 Integrity Defect** |
| **Authentication: Duplicate Signup** | Standard registration & login flow. | In `backend/src/services/auth.service.ts` (lines 193–216), `signup()` with an existing email **overwrites the existing user's `passwordHash` and `username` and logs them in**. | **P0 Security Vulnerability (Account Takeover)** |
| **Refresh Token Rotation** | JWT access and refresh authentication. | `authService.refresh()` (`auth.service.ts` lines 397–420) issues a new access token without rotating, storing, or invalidating refresh tokens. | **Partially Implemented** |
| **Database Migrations** | "Prisma migrations" | `backend/prisma/migrations/` does not exist. Schema is synced via `prisma db push` only. | **Missing** |
| **Squad Feature (`/squad`)** | Social learning / party system with invite codes & shared gem rewards. | `frontend/app/(dashboard)/squad/page.tsx` uses hardcoded mock members (`PixelKnight`, `BinaryMage`, `StackRogue`) and a static invite code (`ALGO-QUEST-HERO-789`) with zero backend API or DB models. | **UI-Only Implementation** |
| **Tavern / Discussion (`/discussion`)** | Community discussion forum for heroes. | `frontend/app/(dashboard)/discussion/page.tsx` stores 3 hardcoded threads in React `useState`; new posts are lost on refresh with zero backend API or DB models. | **UI-Only Implementation** |
| **DSA Visualizers** | Interactive algorithm visualizations for Arrays, Sorting, Stacks, Queues, Linked Lists, Trees, Graphs. | Visualizers use hardcoded static step arrays (`ArrayVisualizer`, `SortingVisualizer`, `LinkedListVisualizer`, `TreeVisualizer`, `GraphVisualizer`). `StackQueueVisualizer` only implements Stack (no Queue), and `SortingVisualizer` only shows 6 hardcoded steps of Bubble Sort pass 1 without completing the sort. | **Partially Implemented / Educational Gap** |
| **Daily Escape Room Security** | Server-side enforcement of 1 scored run/day and time validation. | `arcade.controller.ts` uses `flexibleAuth` and accepts `req.body.userId` unauthenticated (`const userId = req.user?.userId || req.body.userId || 'user_default_aryan'`), allowing IDOR spoofing; `timeElapsed` is client-reported without server session start verification. | **P0/P1 Security & Integrity Defect** |
| **Certificate Verification** | "Unique verification IDs (`AQ-CERT-XX-XXXX`) and verifiable certificates." | `badgeService.getSharePayload()` generates a non-persisted timestamp string (`AQ-CERT-${sub.id}-${Date.now().toString(36)}`) and links to `https://algoquest.dev/verify/badge/${sub.id}` (non-existent verification route). | **Partially Implemented** |
| **Scheduled Cron Jobs** | 00:00 UTC dungeon pre-computation & hourly streak reset jobs. | No cron scheduler or scheduled job worker exists; dungeon is generated on-demand per request. | **Missing (Cron)** |

---

## 3. Prioritised Preliminary Defect Register (Stage 1 Findings)

| ID | Severity | Subsystem | Summary of Finding |
| :--- | :---: | :--- | :--- |
| **DEF-001** | **P0** | Auth (`auth.service.ts`) | `signup()` overwrites `passwordHash` and `username` if an email already exists — trivial full account takeover. |
| **DEF-002** | **P0** | Judge0 (`judge0.service.ts`) | Unconfigured Judge0 (`dummy_key`) activates a fake fallback that marks every submission `ACCEPTED` (`passed: true`) and awards XP/completes stages without executing code. |
| **DEF-003** | **P0** | Arcade (`arcade.controller.ts`) | `submitEscapeRun`, `getUserStreakInfo`, `getUserCalendar` accept unauthenticated `userId` from body/query and fall back to `'user_default_aryan'`. |
| **DEF-004** | **P1** | Auth (`auth.service.ts`) | `getMe()` returns a synthetic `PixelKnight` user if userId is missing; refresh tokens are never rotated or revocable. |
| **DEF-005** | **P1** | User / Gamification (`user.service.ts`, `gamification.service.ts`) | `updateProfile()` catches `Username already taken` inside the DB `try/catch` and silently falls back to `memoryUsers`. `consumeHeart` / `refillHearts` silently return mock values on error. |
| **DEF-006** | **P1** | Arcade (`arcade.service.ts`) | `timeElapsed` is trusted directly from client payload without server-side session start timestamp validation. |
| **DEF-007** | **P1** | Visualizers (`SortingVisualizer.tsx`, `StackQueueVisualizer.tsx`, `GraphVisualizer.tsx`) | Sorting visualizer stops after 6 hardcoded steps (array remains unsorted); StackQueueVisualizer omits Queue; GraphVisualizer linearly iterates `['A','B','C','D']` without edges/adjacency structure. |
| **DEF-008** | **P2** | Social (`squad/page.tsx`, `discussion/page.tsx`) | Squad and Discussion are 100% UI-only with hardcoded mock data and no persistence. |
| **DEF-009** | **P2** | Database (`backend/prisma/`) | No `migrations/` directory exists; `prisma.ts` masks initialization errors with an all-throwing Proxy. |
| **DEF-010** | **P2** | Badges (`badge.service.ts`) | `shareUrl` points to `https://algoquest.dev/verify/badge/:id` instead of `algoquest-dsa.vercel.app`, and certificate codes are not persisted or verifiable. |

---

## 4. Enterprise QA Execution & Testing Plan (Stages 2–13)

1. **Stage 2 (Functional Testing):** Execute backend integration tests & manual/scripted flows for Auth, Onboarding, Dashboard, World Map, Tier Graduation, and Adaptive Stages (3/5/8).
2. **Stage 3 (DSA & Visualizer Audit):** Inspect all 6 visualizers + `VisualDebuggerConsole` against reference algorithms and edge cases; document all educational inaccuracies.
3. **Stage 4 (Monaco & Judge0 Audit):** Verify Monaco editor, `/run` vs `/execute` rate limits, hidden test redaction, and fallback security.
4. **Stage 5 (Gamification & Daily Dungeon):** Verify XP/Gems/Hearts math, `dailyDungeonGenerator.ts` UTC determinism across timezones, all 10 rooms, Room 5 checkpoint, and audio fallback.
5. **Stage 6 (Database & API):** Audit Prisma schema, Supabase dual-URL pooling (`6543`/`5432`), `auth.service.ts` memory failover limits, and API ownership/validation.
6. **Stage 7 (Frontend & UI/UX):** Audit Zustand stores, React Query cache, pixel-art consistency, mobile responsiveness, and accessibility.
7. **Stage 8 (Security Audit):** OWASP Top 10 review (Auth, IDOR, mass assignment, XSS, secrets, CORS, code execution isolation).
8. **Stage 9 (Performance & Reliability):** Measure Next.js bundle sizes, API latencies, and failure recovery.
9. **Stage 10 (Curriculum & Compatibility):** Audit all 6 units / 54 sublevels for first-year accuracy and cross-browser support.
10. **Stage 11 (Automated Testing):** Run and expand Jest/Supertest backend tests and evaluate frontend test coverage.
11. **Stage 12 (Production Readiness):** Audit Vercel deployment configs, env separation, and serverless statelessness.
12. **Stage 13 (Regression & Final Verdict):** Re-verify after approved fixes and issue final QA verdict (`APPROVED`, `APPROVED WITH LIMITATIONS`, or `NOT APPROVED`).
