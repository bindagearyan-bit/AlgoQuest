# AlgoQuest — Phase 3: Judge0 Integration Report

**Files Inspected:** `backend/src/services/judge0.service.ts`, `backend/src/controllers/judge0.controller.ts`, `backend/src/routes/judge0.routes.ts`, `backend/.env`

| Check | Status | Evidence |
| :--- | :---: | :--- |
| Language Catalog (`GET /api/v1/judge0/languages`) | **Pass** | Returns C (50), C++ (54), Java (62), Python (71). |
| Run Rate Limit (20/min) | **Pass (Single Node)** | `checkRateLimit(userId, 'run')` enforces 20/min in-memory (`Map`), returning HTTP 429 on exceed. Not shared across serverless instances. |
| Submit Rate Limit (10/min) | **Pass (Single Node)** | `checkRateLimit(userId, 'submit')` enforces 10/min in-memory (`Map`). |
| Live Judge0 Execution | **Blocked / Unconfigured** | `backend/.env` has `JUDGE0_API_KEY="dummy_key"`, so `isJudge0Configured` is `false`. Live Judge0 API calls are bypassed. |
| Fallback Behavior (`runCode` & `submitCode`) | **Fail (P0)** | When `isJudge0Configured` is `false`, lines 186–200 and 331–345 unconditionally mark every test case `status: 'ACCEPTED', passed: true`, awarding XP and completing stages for empty or broken code. |
| Hidden Test Case Redaction | **Pass (Code)** | Lines 310–312 redact `input`, `expected`, and `stdout` (`[HIDDEN]` / `[REDACTED ON FAIL]`) when `tc.isHidden` is true. |
| Heart Gate (`submitCode`) | **Pass (Code)** | Checks `currentHearts <= 0` and throws `403` before execution; deducts 1 heart on failure. |
