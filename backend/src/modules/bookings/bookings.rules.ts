import type { Booking, Event } from '@prisma/client';
import { ConflictError, ForbiddenError } from '../../lib/errors';

/** Booking lifecycle states (stored as strings: SQLite has no enums). */
export const BookingStatus = { CONFIRMED: 'CONFIRMED', CANCELLED: 'CANCELLED' } as const;

/** Sales and cancellations close the moment an event starts (now >= startsAt). */
export const hasStarted = (event: Pick<Event, 'startsAt'>, now: Date): boolean => event.startsAt <= now;

/** The price is snapshotted at booking time; later price edits never touch a booking. */
export const totalPriceCents = (event: Pick<Event, 'priceCents'>, tickets: number): number =>
  event.priceCents * tickets;

/**
 * Explains why a booking was refused, given the event as it is now.
 * Only called after the atomic seat decrement matched no row.
 */
export function bookingRejection(event: Pick<Event, 'startsAt' | 'seatsAvailable'>, now: Date): ConflictError {
  if (hasStarted(event, now)) return new ConflictError('EVENT_STARTED', 'Bookings close when the event starts');
  if (event.seatsAvailable === 0) return new ConflictError('SOLD_OUT', 'This event is sold out');
  return new ConflictError('NOT_ENOUGH_SEATS', `Only ${event.seatsAvailable} seats left for this event`);
}

/** Throws unless `userId` may cancel this booking now. Status is enforced atomically by the caller. */
export function assertCancellable(
  booking: Pick<Booking, 'userId'> & { event: Pick<Event, 'startsAt'> },
  userId: string,
  now: Date,
): void {
  if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
  if (hasStarted(booking.event, now)) {
    throw new ConflictError('EVENT_STARTED', 'Bookings can no longer be cancelled once the event starts');
  }
}

export const alreadyCancelled = () => new ConflictError('ALREADY_CANCELLED', 'This booking is already cancelled');
