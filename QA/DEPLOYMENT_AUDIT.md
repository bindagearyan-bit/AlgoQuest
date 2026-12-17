# AlgoQuest — Phase 15: Deployment Audit

**Frontend Deployment:** Vercel (`algoquest-dsa.vercel.app`) via `frontend/next.config.js`  
**Backend Deployment:** Vercel Serverless (`algoquest-api.vercel.app`) via `backend/vercel.json` + `backend/api/index.ts`

1. **API Proxy (`frontend/next.config.js`):** Rewrites `/api/v1/:path*` to `process.env.BACKEND_URL || 'https://algoquest-api.vercel.app'`.
2. **Serverless Cold-Start & Timeout Risk:** `backend/src/services/auth.service.ts` writes `user_state.json` to `os.tmpdir()`, which is non-shared across Vercel functions.
3. **Environment Separation:** `backend/.env` is properly gitignored. However, `env.ts` provides hardcoded default `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` values if production env vars are omitted.
4. **No Production Changes Made:** Per audit rules, no automatic deployments or production DB mutations were performed.
