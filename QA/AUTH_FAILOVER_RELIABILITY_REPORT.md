# AlgoQuest — Phase 6: Auth Failover Reliability Report

**File Inspected:** `backend/src/services/auth.service.ts`

1. **How Failover Works:**
   - Maintains in-memory `Map`s (`memoryUsers`, `memoryProgress`, `memoryUserBadges`, `memoryDailyRuns`, `memorySubmissions`) persisted to `os.tmpdir()/algoquest_data/user_state.json` on Vercel or `./data/user_state.json` locally.
2. **Critical Limitations & Risks:**
   - **Non-Durable on Serverless:** Vercel `/tmp` is ephemeral and isolated per Lambda instance. Accounts or progress written to `memoryUsers` during a DB hiccup disappear on cold start and are invisible to other instances.
   - **Split-Brain State:** A user created in memory during a DB outage will fail DB foreign-key lookups once PostgreSQL reconnects.
   - **Synthetic `PixelKnight` Fallback (`auth.service.ts:446-463`):** `getMe(userId)` returns a hardcoded `PixelKnight` profile if `userId` is missing from both DB and `memoryUsers` instead of returning `401/404`.
   - **P0 Account Takeover in `signup()` (`auth.service.ts:193-216`):** Re-registering with an existing email overwrites that user's password and username instead of rejecting with `409 Conflict`.
