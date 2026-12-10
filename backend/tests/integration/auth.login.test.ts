import request from 'supertest';
import { app } from '../../src/app';
import { disconnectDb, resetDb } from '../helpers/db';
import { createUser, DEFAULT_PASSWORD } from '../helpers/factories';

describe('POST /api/auth/login', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('responds 200 with a token and the public user for valid credentials', async () => {
    const user = await createUser({ email: 'ravi@example.com' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ravi@example.com', password: DEFAULT_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: user.id, name: user.name, email: user.email, role: 'USER' });
  });
});
