# AlgoQuest — Phase 6: Database Integrity Report

**Schema:** `backend/prisma/schema.prisma` (PostgreSQL)

1. **Schema Strengths:**
   - Clean relational integrity with `onDelete: Cascade` across `User`, `UserProgress`, `UserBadge`, `Submission`, `UserAchievement`, `QuizAttempt`, `DailyEscapeRun`.
   - Unique constraints on `User.email`, `User.username`, `UserProgress(userId, sublevelId)`, `UserBadge(userId, badgeId)`, `Stage(sublevelId, stageNumber)`.
2. **Dual Connection Configuration:**
   - `datasource db` configures `url = env("DATABASE_URL")` (port `6543`, `?pgbouncer=true`) and `directUrl = env("DIRECT_URL")` (port `5432`).
   - Verified in `backend/.env`: URL-encoded password (`%23`, `%24`) is properly formatted.
3. **Defects Found:**
   - **Missing Unique Constraint on `DailyEscapeRun`:** Only non-unique `@@index([userId, dateString])` exists; concurrent scored submissions are not prevented at the DB level.
   - **Silent Error Masking (`prisma.ts` & services):** `prisma.ts` wraps initialization failure in a throwing Proxy, and services catch any Prisma exception (even constraint/validation errors) as a DB outage.
   - **Timeout Hanging:** `roadmap.service.ts` and `gamification.service.ts` lack query timeouts, causing `stage.test.ts` and `gamification.test.ts` to exceed 5000ms Jest timeouts when DB is unreachable from sandboxed environments.
