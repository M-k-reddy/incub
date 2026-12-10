import bcrypt from 'bcryptjs';
import { prisma } from '../../src/lib/prisma';

export const DEFAULT_PASSWORD = 'sup3rsecret';

let sequence = 0;

/** Inserts a user directly, bypassing the API, for tests that need one to exist. */
export async function createUser(overrides: { email?: string; role?: 'USER' | 'ADMIN'; password?: string } = {}) {
  sequence += 1;
  const password = overrides.password ?? DEFAULT_PASSWORD;
  return prisma.user.create({
    data: {
      name: `Test User ${sequence}`,
      email: overrides.email ?? `user${sequence}@example.com`,
      role: overrides.role ?? 'USER',
      passwordHash: await bcrypt.hash(password, 4),
    },
  });
}

/** Inserts an event directly. Defaults to a future concert with 100 seats at 500.00. */
export async function createEvent(
  overrides: Partial<{
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: Date;
    priceCents: number;
    seatsAvailable: number;
  }> = {},
) {
  sequence += 1;
  return prisma.event.create({
    data: {
      code: overrides.code ?? `EVT-${sequence}`,
      name: overrides.name ?? `Event ${sequence}`,
      venue: overrides.venue ?? 'Shilpakala Vedika',
      category: overrides.category ?? 'CONCERT',
      startsAt: overrides.startsAt ?? new Date('2030-01-01T18:00:00.000Z'),
      priceCents: overrides.priceCents ?? 50000,
      seatsAvailable: overrides.seatsAvailable ?? 100,
    },
  });
}

/** Inserts a booking directly (no seat bookkeeping), for tests that need history to exist. */
export async function createBooking(
  data: { userId: string; eventId: string } & Partial<{
    tickets: number;
    totalPriceCents: number;
    status: 'CONFIRMED' | 'CANCELLED';
    bookedAt: Date;
  }>,
) {
  return prisma.booking.create({
    data: {
      userId: data.userId,
      eventId: data.eventId,
      tickets: data.tickets ?? 1,
      totalPriceCents: data.totalPriceCents ?? 50000,
      status: data.status ?? 'CONFIRMED',
      bookedAt: data.bookedAt ?? new Date('2027-01-01T00:00:00.000Z'),
    },
  });
}
