import request from 'supertest';
import app from '../src/app';
import { signAccessToken } from '../src/utils/jwt';

describe('Security & Integrity Regression Tests', () => {
  const token = signAccessToken({
    userId: 'sec-test-user-1',
    email: 'sec@algoquest.dev',
    username: 'SecTester',
  });

  it('POST /api/v1/arcade/escape-room/submit should require authentication (401)', async () => {
    const res = await request(app)
      .post('/api/v1/arcade/escape-room/submit')
      .send({
        userId: 'victim-user',
        timeElapsed: 10,
        livesRemaining: 5,
        roomsCleared: 10,
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/judge0/execute should fail closed (503) when Judge0 is unconfigured', async () => {
    const res = await request(app)
      .post('/api/v1/judge0/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({
        problemId: 1,
        language: 'python',
        sourceCode: 'print(42)',
      });

    // When JUDGE0_API_KEY is dummy_key, must NOT return ACCEPTED
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/v1/auth/me should return 404 for non-existent user instead of synthetic fallback', async () => {
    const ghostToken = signAccessToken({
      userId: 'non-existent-ghost-id-99999',
      email: 'ghost@algoquest.dev',
      username: 'GhostUser',
    });

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${ghostToken}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
