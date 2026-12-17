# AlgoQuest — Phase 4: Gamification Integrity Report

**Files Inspected:** `backend/src/services/gamification.service.ts`, `backend/src/services/stage.service.ts`, `backend/src/services/badge.service.ts`

1. **XP Farming / Duplicate Stage Completion (P1):**
   - `stageService.completeStage()` (`stage.service.ts:226-232`) increments `user.xp` by `totalXpToAdd` (up to `+100` stage XP + `+500` badge bonus XP) on **every** `POST /api/v1/stage/complete` call without checking if the stage or sublevel was already completed.
2. **Silent Fallback on Heart & Gem Operations (P1):**
   - `gamificationService.consumeHeart()` (`gamification.service.ts:44-52`) and `refillHearts()` (`gamification.service.ts:80-88`) wrap all logic in `try/catch` and return hardcoded `{ hearts: 4, maxHearts: 5 }` or `{ hearts: 5, gems: 50 }` if an error is thrown—including `Not enough gems`!
3. **Tier Graduation (+100 Gems):**
   - Implemented cleanly in `stage.service.ts:162-187`; promotes `BEGINNER -> INTERMEDIATE -> ADVANCED` when all sublevels of the current tier are completed.
4. **Daily Goal Calculation (`goals/page.tsx:46`):**
   - Compares total lifetime `user?.xp` against `50 XP DAILY TARGET` rather than XP earned today.
5. **Certificate Forgery / Ephemeral Codes (`badge.service.ts:117-120`):**
   - `AQ-CERT-${sub.id}-${Date.now().toString(36)}` is generated on the fly, not stored in DB, and `getSharePayload` does not verify whether `userId` actually earned the badge.
