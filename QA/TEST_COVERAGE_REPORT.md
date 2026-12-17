# AlgoQuest — Phase 14: Test Coverage Report

| Area | Automated Coverage | Gap Analysis |
| :--- | :---: | :--- |
| **Auth** | **Low** (4 basic tests) | Missing tests for signup success, duplicate email conflict, login, token refresh, and invalid token handling. |
| **Stages & Tier Graduation** | **Low** (5 tests, 1 failing timeout) | Missing tests for `THEORETICAL` (3), `HYBRID` (5), `CODE_BASED` (8), XP idempotency, and tier promotion. |
| **Judge0 Code Execution** | **0%** | Zero automated tests for `/judge0/run`, `/judge0/execute`, rate limits, or hidden test redaction. |
| **Daily Escape Room** | **Medium** (7 tests) | Good endpoint smoke coverage; missing multi-date determinism & duplicate-run concurrency tests. |
| **Badges & Certificates** | **0%** | No tests for `/badges/all`, `/badges/earned`, or `/badges/:id/share`. |
| **Frontend (UI / Visualizers / Stores)** | **0%** | No Vitest, React Testing Library, or Playwright tests exist. |
