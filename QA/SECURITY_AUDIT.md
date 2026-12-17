# AlgoQuest — Phase 10: Security Audit

**Scope:** Backend (`backend/src/`), Frontend (`frontend/`), Environment & Deployment Configs.

| Severity | Finding | Location | Remediation |
| :---: | :--- | :--- | :--- |
| **P0** | **Account Takeover on Duplicate Signup:** Submitting an existing email to `/auth/signup` overwrites `passwordHash` and `username` and returns valid JWTs. | `auth.service.ts:193-216` | Reject duplicate email/username with HTTP `409 Conflict`. |
| **P0** | **Fake Code Execution Approval:** With `JUDGE0_API_KEY="dummy_key"`, `submitCode` returns `ACCEPTED` (`passed: true`) for any payload. | `judge0.service.ts:331-345` | Fail closed (HTTP 503) when Judge0 is unconfigured instead of marking unexecuted code `ACCEPTED`. |
| **P0** | **IDOR on Escape Room Submit:** `POST /arcade/escape-room/submit` accepts arbitrary `req.body.userId` without `authGuard`. | `arcade.controller.ts:34`, `arcade.routes.ts` | Enforce `authGuard` on `/submit`, `/streak`, `/calendar` and read `req.user.userId` only. |
| **P1** | **Unbounded XP Farming:** `POST /stage/complete` increments XP repeatedly for already-completed stages without prerequisite checks. | `stage.service.ts:226-232` | Guard XP award on first-time stage completion only; enforce sequential unlock checks. |
| **P1** | **Refresh Token Non-Rotation & No Revocation:** Refresh tokens are stateless 7d JWTs never rotated or invalidated on logout. | `auth.service.ts:397-420` | Persist refresh token hashes/JTIs in DB or Redis and rotate/revoke on refresh and logout. |
| **P1** | **Hardcoded Default User & Secret Fallbacks:** `env.ts` has fallback JWT secrets; `auth.service.ts` seeds `bindagearyan@gmail.com` / `password123` in `DEFAULT_USER`. | `env.ts:10-11`, `auth.service.ts:79-97` | Remove hardcoded credentials in production; require `JWT_*` secrets in `NODE_ENV=production`. |
| **P2** | **Permissive CORS (`origin: true`):** Reflects any request `Origin` with `credentials: true`. | `app.ts:10-15` | Restrict `origin` to `env.FRONTEND_ORIGIN` allowlist in production. |
| **P2** | **Cookies Stored Client-Side Without `HttpOnly`:** `access_token` and `refresh_token` managed via `js-cookie` (accessible to JS/XSS). | `frontend/lib/api/axios.ts` | Migrate refresh token to `HttpOnly; Secure; SameSite=Lax` cookie. |
