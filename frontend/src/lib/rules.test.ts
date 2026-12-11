import { bookingAvailability, canCancelBooking, maxTicketsFor } from './rules';

const now = new Date('2026-12-11T10:00:00Z');
const event = (overrides: Partial<{ startsAt: string; seatsAvailable: number }> = {}) => ({
  startsAt: '2026-12-20T18:00:00Z',
  seatsAvailable: 40,
  ...overrides,
});

describe('bookingAvailability', () => {
  it('is open for a future event with seats', () => {
    expect(bookingAvailability(event(), now)).toEqual({ open: true });
  });

  it('is closed as SOLD_OUT when no seats remain', () => {
    expect(bookingAvailability(event({ seatsAvailable: 0 }), now)).toEqual({ open: false, reason: 'SOLD_OUT' });
  });

  it('is closed as STARTED once the start time is reached', () => {
    expect(bookingAvailability(event({ startsAt: now.toISOString() }), now)).toEqual({ open: false, reason: 'STARTED' });
  });

  it('reports STARTED ahead of SOLD_OUT', () => {
    const past = event({ startsAt: '2026-12-01T00:00:00Z', seatsAvailable: 0 });
    expect(bookingAvailability(past, now)).toEqual({ open: false, reason: 'STARTED' });
  });
});

describe('maxTicketsFor', () => {
  it('caps the picker at the seats available', () => {
    expect(maxTicketsFor(3)).toBe(3);
  });

  it('caps the picker at 10 per booking for large events', () => {
    expect(maxTicketsFor(500)).toBe(10);
  });
});

describe('canCancelBooking', () => {
  const booking = (status: string, startsAt = '2026-12-20T18:00:00Z') => ({ status, event: { startsAt } });

  it('allows cancelling a confirmed booking before the event', () => {
    expect(canCancelBooking(booking('CONFIRMED'), now)).toBe(true);
  });

  it('refuses an already cancelled booking', () => {
    expect(canCancelBooking(booking('CANCELLED'), now)).toBe(false);
  });

  it('refuses once the event has started', () => {
    expect(canCancelBooking(booking('CONFIRMED', '2026-12-11T09:59:59Z'), now)).toBe(false);
  });
});
