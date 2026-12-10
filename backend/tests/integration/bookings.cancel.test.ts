import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { bearerFor } from '../helpers/auth';
import { fixedClock } from '../helpers/clock';
import { disconnectDb, resetDb } from '../helpers/db';
import { createBooking, createEvent, createUser } from '../helpers/factories';

const NOW = '2027-01-10T09:00:00.000Z';
const app = createApp({ clock: fixedClock(NOW) });

const seatsLeft = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

const cancel = (bookingId: string, auth: string) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', auth);

describe('POST /api/bookings/:id/cancel', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('cancels my booking, stamps cancelledAt, and returns the seats', async () => {
    const me = await createUser();
    const event = await createEvent({ seatsAvailable: 7 });
    const booking = await createBooking({ userId: me.id, eventId: event.id, tickets: 3 });

    const res = await cancel(booking.id, bearerFor(me.id, 'USER'));

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({ id: booking.id, status: 'CANCELLED', cancelledAt: NOW });
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it.each([
    ['another user', 'USER'],
    ['an admin', 'ADMIN'],
  ] as const)("responds 403 when %s tries to cancel someone else's booking, seats unchanged", async (_who, role) => {
    const owner = await createUser();
    const intruder = await createUser({ role });
    const event = await createEvent({ seatsAvailable: 7 });
    const booking = await createBooking({ userId: owner.id, eventId: event.id, tickets: 3 });

    const res = await cancel(booking.id, bearerFor(intruder.id, role));

    expect(res.status).toBe(403);
    expect(res.body.error).toEqual({ code: 'FORBIDDEN', message: 'You can only cancel your own bookings' });
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it('responds 404 when the booking does not exist', async () => {
    const me = await createUser();

    const res = await cancel('00000000-0000-0000-0000-000000000000', bearerFor(me.id, 'USER'));

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({ code: 'BOOKING_NOT_FOUND', message: 'Booking not found' });
  });

  it('responds 409 ALREADY_CANCELLED on a second cancel and does not return seats twice', async () => {
    const me = await createUser();
    const event = await createEvent({ seatsAvailable: 7 });
    const booking = await createBooking({ userId: me.id, eventId: event.id, tickets: 3 });
    await cancel(booking.id, bearerFor(me.id, 'USER'));

    const res = await cancel(booking.id, bearerFor(me.id, 'USER'));

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({ code: 'ALREADY_CANCELLED', message: 'This booking is already cancelled' });
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it.each([
    ['already started', '2027-01-10T08:00:00.000Z'],
    ['starts exactly now', NOW],
  ])('responds 409 EVENT_STARTED, booking and seats unchanged, when the event %s', async (_case, startsAt) => {
    const me = await createUser();
    const event = await createEvent({ startsAt: new Date(startsAt), seatsAvailable: 7 });
    const booking = await createBooking({ userId: me.id, eventId: event.id, tickets: 3 });

    const res = await cancel(booking.id, bearerFor(me.id, 'USER'));

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({ code: 'EVENT_STARTED', message: 'Bookings can no longer be cancelled once the event starts' });
    expect(await seatsLeft(event.id)).toBe(7);
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).status).toBe('CONFIRMED');
  });

  it('returns seats exactly once when the same booking is cancelled in parallel', async () => {
    const me = await createUser();
    const event = await createEvent({ seatsAvailable: 7 });
    const booking = await createBooking({ userId: me.id, eventId: event.id, tickets: 3 });

    const statuses = (
      await Promise.all(Array.from({ length: 5 }, () => cancel(booking.id, bearerFor(me.id, 'USER'))))
    ).map((r) => r.status);

    expect(statuses.sort()).toEqual([200, 409, 409, 409, 409]);
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('responds 401 without a token', async () => {
    const res = await request(app).post('/api/bookings/some-id/cancel');

    expect(res.status).toBe(401);
  });
});
