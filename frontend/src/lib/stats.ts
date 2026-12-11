import type { EventItem } from '../api/types';
import { bookingAvailability } from './rules';

/** Seat count treated as "full house" for the scarcity bar; above it the bar reads empty. */
const SCARCITY_SCALE = 100;

export type EventStats = { total: number; bookable: number; soldOut: number; seatsLeft: number };

/** Headline numbers derived only from the events list the API already returns. */
export function eventStats(events: EventItem[], now: Date = new Date()): EventStats {
  return events.reduce<EventStats>(
    (acc, event) => {
      const availability = bookingAvailability(event, now);
      acc.total += 1;
      if (availability.open) acc.bookable += 1;
      else if (availability.reason === 'SOLD_OUT') acc.soldOut += 1;
      acc.seatsLeft += event.seatsAvailable;
      return acc;
    },
    { total: 0, bookable: 0, soldOut: 0, seatsLeft: 0 },
  );
}

/** The soonest event a user can still book, for the home page spotlight. */
export function featuredEvent(events: EventItem[], now: Date = new Date()): EventItem | null {
  const open = events.filter((e) => bookingAvailability(e, now).open);
  open.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return open[0] ?? null;
}

/** How "full" an event looks: fewer seats left means a fuller bar (0-100). */
export function seatFillPercent(seatsAvailable: number): number {
  const left = Math.min(Math.max(seatsAvailable, 0), SCARCITY_SCALE);
  return Math.round(((SCARCITY_SCALE - left) / SCARCITY_SCALE) * 100);
}
