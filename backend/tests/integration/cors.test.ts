import request from 'supertest';
import { createApp } from '../../src/app';

describe('CORS', () => {
  const app = createApp({ corsOrigins: ['http://localhost:5173'] });

  it('allows the configured frontend origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
