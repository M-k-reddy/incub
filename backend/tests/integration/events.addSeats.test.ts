import request from 'supertest';
import { app } from '../../src/app';
import { bearerFor } from '../helpers/auth';
import { disconnectDb, resetDb } from '../helpers/db';
import { createEvent } from '../helpers/factories';

const adminAuth = () => bearerFor('admin-1', 'ADMIN');
const addSeats = (id: string, body: unknown, auth = adminAuth()) =>
  request(app).post(`/api/events/${id}/add-seats`).set('Authorization', auth).send(body as object);

describe('POST /api/events/:id/add-seats', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('adds seats to the event and responds 200 with the updated event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 25 });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ id: event.id, seatsAvailable: 35 });
  });
});
