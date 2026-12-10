import request from 'supertest';
import { app } from '../../src/app';

describe('request body parsing', () => {
  it('responds 400 MALFORMED_JSON when the body is not valid JSON', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name": "Asha", "email": ');

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: 'MALFORMED_JSON',
      message: 'Request body is not valid JSON',
    });
  });
});
