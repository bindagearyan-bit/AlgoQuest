# AlgoQuest — Architecture Review (Baseline Stage 1)

**Audit Date:** 2026-12-18  
**Phase:** Phase 0 / Stage 1 — Read-Only Architecture Assessment

---

## 1. System Topology

AlgoQuest follows a decoupled two-service architecture:
- **Frontend (`frontend/`):** Next.js 14 App Router (TypeScript), Tailwind CSS, Zustand (`userStore`, `stageStore`), TanStack React Query, Framer Motion, and Monaco Editor. Deployed on Vercel (`algoquest-dsa.vercel.app`) with `/api/v1/*` rewrites to the backend (`next.config.js`).
- **Backend (`backend/`):** Node.js + Express + TypeScript + Prisma ORM + Zod + Winston + `ioredis` (with in-memory Map fallback). Deployed as a Vercel Serverless Function (`backend/api/index.ts` + `backend/vercel.json`) at `algoquest-api.vercel.app`.
- **Database:** Supabase PostgreSQL accessed via dual URLs: `DATABASE_URL` (transaction pooler, port `6543`, `?pgbouncer=true`) for runtime queries and `DIRECT_URL` (session pooler, port `5432`) for schema sync.

---

## 2. Architectural Strengths

1. **Clean Route/Controller/Service Separation:** Backend routes (`backend/src/routes/`), controllers (`backend/src/controllers/`), and services (`backend/src/services/`) are cleanly separated and consistently wrapped in `sendSuccess` / `sendError` envelopes.
2. **Deterministic Daily Dungeon:** `dailyDungeonGenerator.ts` uses a pure UTC date string + Mulberry32 PRNG, making it stateless and consistent across serverless instances without requiring a shared cache or LLM calls.
3. **Adaptive Curriculum Model:** `SublevelType` (`THEORETICAL`, `HYBRID`, `CODE_BASED`) cleanly drives both backend stage generation and frontend stage rendering (`3`, `5`, or `8` stages).
4. **Resilient Redis Wrapper:** `backend/src/config/redis.ts` wraps `ioredis` with an automatic in-memory TTL fallback so rate-limiting and heart-regen keys do not crash the API when Redis is absent.

---

## 3. Architectural Risks & Bottlenecks

1. **Serverless Incompatibility of In-Memory Failover (`auth.service.ts`):**
   - `memoryUsers`, `memoryProgress`, `memoryUserBadges`, `memoryDailyRuns`, and `memorySubmissions` are stored in process memory and flushed to `os.tmpdir()/algoquest_data/user_state.json` on Vercel.
   - Across multiple Vercel serverless instances or cold starts, in-memory state is **ephemeral and isolated per instance**, causing split-brain accounts and lost progress if PostgreSQL is unreachable.
2. **Silent Error Swallowing in Services:**
   - Multiple services (`gamification.service.ts`, `user.service.ts`, `stage.service.ts`, `badge.service.ts`) wrap Prisma calls in broad `try { ... } catch { fallback }` blocks. Business logic errors (e.g., `Username already taken`, `Not enough gems`) thrown inside the `try` block are caught and treated as DB outages, returning mock/fallback success responses.
3. **Unconfigured External Execution (`judge0.service.ts`):**
   - In-memory rate limit maps (`runTimestamps`, `submitTimestamps`) do not persist across serverless cold starts/instances.
   - When `JUDGE0_API_KEY` is `'dummy_key'`, the fallback unconditionally marks all submissions `ACCEPTED`.
4. **Next.js Build & Type Safety (`frontend/next.config.js`):**
   - `typescript.ignoreBuildErrors: true` and `eslint.ignoreDuringBuilds: true` are enabled in `next.config.js`, allowing type or lint regressions to ship to production undetected during `next build`.
5. **Missing Database Migration History:**
   - Absence of `backend/prisma/migrations/` makes schema rollbacks, drift detection, and team-safe schema evolution difficult.
6. **UI-Only Modules Without Backend Backing:**
   - `/squad` and `/discussion` present interactive forms and party rosters to students without any API endpoints or database tables.
