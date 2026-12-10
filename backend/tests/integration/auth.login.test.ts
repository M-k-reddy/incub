import jwt from 'jsonwebtoken';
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

  it('issues a token signed with the server secret that carries the user id and role', async () => {
    const admin = await createUser({ email: 'admin@example.com', role: 'ADMIN' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: DEFAULT_PASSWORD });

    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET as string) as jwt.JwtPayload;
    expect(payload.sub).toBe(admin.id);
    expect(payload.role).toBe('ADMIN');
    expect(payload.exp).toEqual(expect.any(Number));
  });

  it('responds 401 when no account exists for the email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: DEFAULT_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Email or password is incorrect',
    });
  });

  it('responds 401 with the same message as an unknown email when the password is wrong', async () => {
    await createUser({ email: 'ravi@example.com' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ravi@example.com', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Email or password is incorrect',
    });
    expect(res.body.token).toBeUndefined();
  });

  it.each([
    ['email is missing', { password: DEFAULT_PASSWORD }],
    ['password is missing', { email: 'ravi@example.com' }],
    ['email is blank', { email: '   ', password: DEFAULT_PASSWORD }],
    ['password is blank', { email: 'ravi@example.com', password: '' }],
  ])('responds 400 when %s', async (_case, body) => {
    const res = await request(app).post('/api/auth/login').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
