import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { bearerFor } from '../helpers/auth';
import { fixedClock } from '../helpers/clock';
import { disconnectDb, resetDb } from '../helpers/db';
import { createEvent, createUser } from '../helpers/factories';

const NOW = '2027-01-10T09:00:00.000Z';
const app = createApp({ clock: fixedClock(NOW) });

const seatsLeft = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

describe('POST /api/events/:id/book', () => {
  let userAuth: string;
  let userId: string;

  beforeEach(async () => {
    await resetDb();
    const user = await createUser();
    userId = user.id;
    userAuth = bearerFor(user.id, 'USER');
  });
  afterAll(disconnectDb);

  const book = (eventId: string, body: unknown, auth = userAuth) =>
    request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send(body as object);

  it('books tickets: 201, total = price x tickets, CONFIRMED, and seats go down', async () => {
    const event = await createEvent({ priceCents: 75050, seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toEqual({
      id: expect.any(String),
      eventId: event.id,
      userId,
      tickets: 3,
      totalPrice: 2251.5,
      status: 'CONFIRMED',
      bookedAt: NOW,
      cancelledAt: null,
    });
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it.each([
    ['tickets is 0', { tickets: 0 }],
    ['tickets is negative', { tickets: -2 }],
    ['tickets is not a whole number', { tickets: 1.5 }],
    ['tickets is a string', { tickets: '2' }],
    ['tickets is missing', {}],
  ])('responds 400 and leaves seats unchanged when %s', async (_case, body) => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await book(event.id, body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('responds 409 NOT_ENOUGH_SEATS when asking for more tickets than are left, seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 2 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({ code: 'NOT_ENOUGH_SEATS', message: 'Only 2 seats left for this event' });
    expect(await seatsLeft(event.id)).toBe(2);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('responds 409 SOLD_OUT when no seats are left', async () => {
    const event = await createEvent({ seatsAvailable: 0 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({ code: 'SOLD_OUT', message: 'This event is sold out' });
  });

  it.each([
    ['already started', '2027-01-10T08:00:00.000Z'],
    ['starts exactly now', NOW],
  ])('responds 409 EVENT_STARTED, seats unchanged, when the event %s', async (_case, startsAt) => {
    const event = await createEvent({ startsAt: new Date(startsAt), seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({ code: 'EVENT_STARTED', message: 'Bookings close when the event starts' });
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('responds 404 when the event does not exist', async () => {
    const res = await book('00000000-0000-0000-0000-000000000000', { tickets: 1 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('keeps the booked total when the event price changes later', async () => {
    const event = await createEvent({ priceCents: 50000, seatsAvailable: 10 });
    const res = await book(event.id, { tickets: 2 });

    await prisma.event.update({ where: { id: event.id }, data: { priceCents: 99900 } });

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: res.body.booking.id } });
    expect(stored.totalPriceCents).toBe(100000);
  });

  it('responds 401 without a token', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});
