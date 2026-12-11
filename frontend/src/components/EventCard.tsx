import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../api/types';
import { CATEGORY_META } from '../lib/categories';
import { formatEventDate, formatPrice } from '../lib/format';
import { bookingAvailability, maxTicketsFor } from '../lib/rules';
import { SeatBar } from './SeatBar';
import { Button } from './ui';

type Props = {
  event: EventItem;
  onBook: (eventId: string, tickets: number) => Promise<unknown> | void;
  /** Injected for tests; defaults to the current time. */
  now?: Date;
  /** Admin-only controls rendered in the card footer. */
  adminActions?: ReactNode;
};

const closedLabel = { SOLD_OUT: 'Sold out', STARTED: 'Started' } as const;

/** One event as a ticket stub, with an inline picker for how many tickets to book. */
export function EventCard({ event, onBook, now, adminActions }: Props) {
  const [picking, setPicking] = useState(false);
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const availability = bookingAvailability(event, now);
  const max = maxTicketsFor(event.seatsAvailable);
  const meta = CATEGORY_META[event.category];
  const lowStock = availability.open && event.seatsAvailable <= 10;

  async function confirm() {
    setBusy(true);
    try {
      await onBook(event.id, tickets);
      setPicking(false);
      setTickets(1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-ink-line bg-ink-soft transition hover:-translate-y-0.5 hover:border-cream/20">
      <div className={`relative h-28 bg-gradient-to-br ${meta.gradient}`}>
        <span aria-hidden className="absolute -right-2 -bottom-6 font-display text-[7rem] leading-none text-cream/15">{meta.glyph}</span>
        <span className="absolute top-4 left-4 rounded-full bg-ink/70 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase backdrop-blur">{meta.label}</span>
        <span className="absolute top-4 right-4 font-mono text-[11px] text-cream/70">{event.code}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-xs font-medium tracking-wide text-ember uppercase">{formatEventDate(event.startsAt)}</p>
        <h3 className="font-display text-xl leading-tight font-semibold">
          <Link to={`/events/${event.id}`} className="hover:text-ember focus:outline-none focus-visible:underline">{event.name}</Link>
        </h3>
        <p className="text-sm text-muted">{event.venue}</p>

        {availability.open && <SeatBar seatsAvailable={event.seatsAvailable} className="mt-1" />}

        <div className="mt-auto flex items-end justify-between border-t border-dashed border-ink-line pt-4">
          <div>
            <p className="font-display text-2xl font-semibold">{formatPrice(event.price)}</p>
            <p className={`text-xs ${lowStock ? 'text-ember' : 'text-muted'}`}>
              {availability.open ? `${event.seatsAvailable} seats left` : closedLabel[availability.reason]}
            </p>
          </div>
          {!picking && (
            <Button onClick={() => setPicking(true)} disabled={!availability.open}>
              {availability.open ? 'Book' : closedLabel[availability.reason]}
            </Button>
          )}
        </div>

        {picking && (
          <div className="rounded-2xl bg-ink p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Tickets</span>
              <div className="flex items-center gap-3">
                <button aria-label="Fewer tickets" className="h-8 w-8 rounded-full border border-ink-line disabled:opacity-30" disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)}>−</button>
                <span className="w-6 text-center font-semibold" aria-live="polite">{tickets}</span>
                <button aria-label="More tickets" className="h-8 w-8 rounded-full border border-ink-line disabled:opacity-30" disabled={tickets >= max} onClick={() => setTickets(tickets + 1)}>+</button>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted">Total</span>
              <span className="font-semibold">{formatPrice(event.price * tickets)}</span>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => setPicking(false)} disabled={busy}>Back</Button>
              <Button className="flex-1" onClick={confirm} disabled={busy}>
                {busy ? 'Booking…' : `Confirm ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`}
              </Button>
            </div>
          </div>
        )}

        {adminActions && <div className="flex flex-wrap gap-2 border-t border-ink-line pt-3">{adminActions}</div>}
      </div>
    </article>
  );
}
