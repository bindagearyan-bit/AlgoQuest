# AlgoQuest — Phase 10: OWASP Top 10 Review

| OWASP Category | Status | Observations |
| :--- | :---: | :--- |
| **A01: Broken Access Control** | **Fail (P0)** | `arcade.controller.ts` IDOR (`req.body.userId`); `stage.service.ts` lacks server-side prerequisite lock check. |
| **A02: Cryptographic Failures** | **Partial** | Passwords hashed with `bcryptjs` (10 rounds); JWT secrets have weak default fallbacks in `env.ts` if env vars are missing. |
| **A03: Injection** | **Pass** | Prisma ORM parameterized queries prevent SQLi; Zod validates auth inputs; no `dangerouslySetInnerHTML` in React components. |
| **A04: Insecure Design** | **Fail (P0)** | Duplicate email in `signup()` resets victim's password; Judge0 fallback approves all code; `ProblemStage.tsx` completes stage regardless of test results. |
| **A05: Security Misconfiguration** | **Warning (P2)** | `cors({ origin: true })` in `app.ts`; `typescript.ignoreBuildErrors: true` in `next.config.js`; no `helmet` security headers middleware. |
| **A07: Auth Failures** | **Fail (P0)** | Account takeover in `signup()`, non-rotating refresh tokens, hardcoded `DEFAULT_USER` (`password123`) in `auth.service.ts`. |
| **A09: Logging & Monitoring** | **Pass (Partial)** | Winston logs errors; secrets are not logged, though `backend/.env` exists locally (gitignored). |
