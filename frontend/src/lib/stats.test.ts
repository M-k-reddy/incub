import { makeEvent } from '../test/render';
import { eventStats, featuredEvent, seatFillPercent } from './stats';

const now = new Date('2027-01-01T00:00:00Z');
const events = [
  makeEvent({ id: 'a', startsAt: '2027-03-01T10:00:00Z', seatsAvailable: 40 }),
  makeEvent({ id: 'b', startsAt: '2027-02-01T10:00:00Z', seatsAvailable: 0 }),
  makeEvent({ id: 'c', startsAt: '2026-12-01T10:00:00Z', seatsAvailable: 10 }),
  makeEvent({ id: 'd', startsAt: '2027-01-20T10:00:00Z', seatsAvailable: 5 }),
];

describe('eventStats', () => {
  it('counts events, bookable ones, sold-out ones and seats left', () => {
    expect(eventStats(events, now)).toEqual({ total: 4, bookable: 2, soldOut: 1, seatsLeft: 55 });
  });

  it('is all zeros for no events', () => {
    expect(eventStats([], now)).toEqual({ total: 0, bookable: 0, soldOut: 0, seatsLeft: 0 });
  });
});

describe('featuredEvent', () => {
  it('picks the soonest event that can still be booked', () => {
    expect(featuredEvent(events, now)?.id).toBe('d');
  });

  it('is null when nothing can be booked', () => {
    expect(featuredEvent([events[1], events[2]], now)).toBeNull();
  });
});

describe('seatFillPercent', () => {
  it('maps seats left onto a 0-100 scarcity bar, capped', () => {
    expect(seatFillPercent(0)).toBe(100);
    expect(seatFillPercent(100)).toBe(0);
    expect(seatFillPercent(25)).toBe(75);
    expect(seatFillPercent(500)).toBe(0);
  });
});
