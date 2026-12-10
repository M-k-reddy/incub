import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { bearerFor } from '../helpers/auth';
import { fixedClock } from '../helpers/clock';
import { disconnectDb, resetDb } from '../helpers/db';
import { createEvent, createUser } from '../helpers/factories';

const app = createApp({ clock: fixedClock('2027-01-10T09:00:00.000Z') });

describe('concurrent bookings', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('never oversells when many users race for the last seats', async () => {
    const event = await createEvent({ seatsAvailable: 5 });
    const users = await Promise.all(Array.from({ length: 12 }, () => createUser()));

    const responses = await Promise.all(
      users.map((user) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', bearerFor(user.id, 'USER'))
          .send({ tickets: 2 }),
      ),
    );

    const statuses = responses.map((r) => r.status);
    expect(statuses.filter((s) => s === 201)).toHaveLength(2);
    expect(statuses.filter((s) => s !== 201).every((s) => s === 409)).toBe(true);

    const after = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    const booked = await prisma.booking.aggregate({ where: { eventId: event.id }, _sum: { tickets: true } });
    expect(after.seatsAvailable).toBe(1);
    expect(booked._sum.tickets).toBe(4);
  });
});
