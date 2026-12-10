import request from 'supertest';
import { app } from '../../src/app';
import { disconnectDb, resetDb } from '../helpers/db';

const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'sup3rsecret' };

describe('POST /api/auth/register', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('creates a user and responds 201 without exposing the password', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'USER',
    });
    expect(JSON.stringify(res.body)).not.toContain(validUser.password);
  });
});
