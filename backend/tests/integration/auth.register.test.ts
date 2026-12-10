import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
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

  it('stores a hash of the password, never the plain text', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: validUser.email } });
    expect(stored.passwordHash).not.toBe(validUser.password);
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/);
  });
});
