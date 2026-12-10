import request from 'supertest';
import { app } from '../../src/app';
import { bearerFor } from '../helpers/auth';
import { disconnectDb, resetDb } from '../helpers/db';
import { createBooking, createEvent, createUser } from '../helpers/factories';

describe('GET /api/bookings/me', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it("returns only the caller's bookings, newest first, each with an event summary", async () => {
    const me = await createUser();
    const someoneElse = await createUser();
    const event = await createEvent({ code: 'ROCK', name: 'Rock Night', venue: 'Gachibowli Stadium' });
    const older = await createBooking({ userId: me.id, eventId: event.id, bookedAt: new Date('2027-01-01T10:00:00.000Z') });
    const newer = await createBooking({ userId: me.id, eventId: event.id, bookedAt: new Date('2027-01-02T10:00:00.000Z') });
    await createBooking({ userId: someoneElse.id, eventId: event.id });

    const res = await request(app).get('/api/bookings/me').set('Authorization', bearerFor(me.id, 'USER'));

    expect(res.status).toBe(200);
    expect(res.body.bookings.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    expect(res.body.bookings[0].event).toEqual({
      id: event.id,
      code: 'ROCK',
      name: 'Rock Night',
      venue: 'Gachibowli Stadium',
      category: 'CONCERT',
      startsAt: event.startsAt.toISOString(),
    });
  });

  it('returns an empty list when I have no bookings', async () => {
    const me = await createUser();

    const res = await request(app).get('/api/bookings/me').set('Authorization', bearerFor(me.id, 'USER'));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toEqual([]);
  });

  it('responds 401 without a token', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });
});
