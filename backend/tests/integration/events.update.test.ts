import request from 'supertest';
import { app } from '../../src/app';
import { bearerFor } from '../helpers/auth';
import { disconnectDb, resetDb } from '../helpers/db';
import { createEvent } from '../helpers/factories';

const adminAuth = () => bearerFor('admin-1', 'ADMIN');

describe('PUT /api/events/:id', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('applies a partial update and leaves other fields untouched', async () => {
    const event = await createEvent({ code: 'JAZZ-1', name: 'Jazz Evening', priceCents: 80000 });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', adminAuth())
      .send({ name: 'Late Jazz Evening', price: 950 });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({
      id: event.id,
      code: 'JAZZ-1',
      name: 'Late Jazz Evening',
      venue: event.venue,
      price: 950,
      seatsAvailable: event.seatsAvailable,
    });
  });
});
