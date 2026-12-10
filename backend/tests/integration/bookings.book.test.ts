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
});
