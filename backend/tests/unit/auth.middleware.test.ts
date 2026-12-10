import express from 'express';
import request from 'supertest';
import { authenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';
import { bearerFor } from '../helpers/auth';

/** A throwaway app so the middleware is tested in isolation from any real route. */
function buildApp() {
  const app = express();
  app.get('/protected', authenticate, (req, res) => {
    res.json({ user: req.user });
  });
  app.use(errorHandler);
  return app;
}

describe('authenticate middleware', () => {
  const app = buildApp();

  it('responds 401 when no Authorization header is sent', async () => {
    const res = await request(app).get('/protected');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: 'UNAUTHENTICATED',
      message: 'Authentication token is missing',
    });
  });

  it('lets a request with a valid bearer token through and exposes the user', async () => {
    const res = await request(app).get('/protected').set('Authorization', bearerFor('user-1', 'ADMIN'));

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: 'user-1', role: 'ADMIN' });
  });
});
