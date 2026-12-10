import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { disconnectDb, resetDb } from '../helpers/db';

const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'sup3rsecret' };

describe('POST /api/auth/register', () => {
  beforeEach(resetDb);
  afterEach(() => jest.restoreAllMocks());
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

  it.each(['name', 'email', 'password'])('responds 400 when %s is missing', async (field) => {
    const body: Record<string, string> = { ...validUser };
    delete body[field];

    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({ code: 'VALIDATION_ERROR', message: expect.stringContaining(field) });
  });

  it('responds 400 when the email is not a valid address', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('email');
  });

  it('responds 400 when the password is shorter than 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, password: 'short7!' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('password');
  });

  it('responds 409 when the email is already registered, ignoring case', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'ASHA@Example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'EMAIL_TAKEN',
      message: 'An account with this email already exists',
    });
  });

  it('always registers as USER, even if the payload asks for ADMIN', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('USER');
  });

  it('responds 409 EMAIL_TAKEN when a concurrent request wins the race to the unique index', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    // Simulate the race: our existence check runs before the other request's insert lands.
    jest.spyOn(prisma.user, 'findUnique').mockResolvedValueOnce(null);

    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });
});
