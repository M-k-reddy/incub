/**
 * Client-side mirror of the API's booking rules. The server stays the
 * source of truth; these only decide what the UI offers, so a button is
 * disabled for the same reason the request would be refused.
 */

/** Upper bound for the ticket picker, so one booking can't empty a large event by accident. */
export const MAX_TICKETS_PER_BOOKING = 10;

export type ClosedReason = 'SOLD_OUT' | 'STARTED';
export type Availability = { open: true } | { open: false; reason: ClosedReason };

type Bookable = { startsAt: string; seatsAvailable: number };
type Cancellable = { status: string; event: { startsAt: string } };

const hasStarted = (startsAt: string, now: Date) => new Date(startsAt).getTime() <= now.getTime();

export function bookingAvailability(event: Bookable, now: Date = new Date()): Availability {
  // A started event is closed whatever its seat count, matching EVENT_STARTED on the API.
  if (hasStarted(event.startsAt, now)) return { open: false, reason: 'STARTED' };
  if (event.seatsAvailable <= 0) return { open: false, reason: 'SOLD_OUT' };
  return { open: true };
}

export function maxTicketsFor(seatsAvailable: number): number {
  return Math.max(0, Math.min(seatsAvailable, MAX_TICKETS_PER_BOOKING));
}

export function canCancelBooking(booking: Cancellable, now: Date = new Date()): boolean {
  return booking.status === 'CONFIRMED' && !hasStarted(booking.event.startsAt, now);
}
