import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../api/ApiContext';
import type { Booking, EventItem } from '../api/types';
import { BookingConfirmation } from '../components/BookingConfirmation';
import { SeatBar } from '../components/SeatBar';
import { Button, ErrorNote } from '../components/ui';
import { CATEGORY_META } from '../lib/categories';
import { messageFor } from '../lib/errors';
import { formatEventDate, formatPrice } from '../lib/format';
import { bookingAvailability, maxTicketsFor } from '../lib/rules';

const closedLabel = { SOLD_OUT: 'Sold out', STARTED: 'Started' } as const;

/**
 * One event in full with a ticket picker. The API has no GET /events/:id,
 * so the page reads the event from the same list the dashboard uses.
 */
export function EventDetailsPage() {
  const { id } = useParams();
  const api = useApi();
  const [event, setEvent] = useState<EventItem | null | undefined>(undefined);
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    try {
      const events = await api.listEvents();
      setEvent(events.find((e) => e.id === id) ?? null);
    } catch (err) {
      setError(messageFor(err));
      setEvent(null);
    }
  }, [api, id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (event === undefined) {
    return <div className="h-96 animate-pulse rounded-3xl bg-ink-soft" aria-label="Loading event" />;
  }

  if (event === null) {
    return (
      <div className="space-y-6">
        {error && <ErrorNote>{error}</ErrorNote>}
        <div className="rounded-3xl border border-dashed border-ink-line p-16 text-center">
          <p className="font-display text-2xl">{error ? 'Could not load this event.' : 'Event not found.'}</p>
          <Link to="/events" className="mt-4 inline-block text-ember hover:underline">← Back to events</Link>
        </div>
      </div>
    );
  }

  const meta = CATEGORY_META[event.category];
  const availability = bookingAvailability(event);
  const max = maxTicketsFor(event.seatsAvailable);

  async function book() {
    if (!event) return;
    setBusy(true);
    setError(null);
    try {
      setBooked(await api.bookEvent(event.id, tickets));
      setTickets(1);
      await load(); // seats changed on the server
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <Link to="/events" className="text-sm text-muted hover:text-cream">← Back to events</Link>

      <section className={`relative overflow-hidden rounded-[2rem] border border-ink-line bg-gradient-to-br ${meta.gradient} p-8 sm:p-12`}>
        <span aria-hidden className="pointer-events-none absolute -right-6 -bottom-16 font-display text-[16rem] leading-none text-cream/10">{meta.glyph}</span>
        <div className="relative flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold tracking-wider uppercase backdrop-blur">{meta.label}</span>
          <span className="font-mono text-xs text-cream/80">{event.code}</span>
        </div>
        <h1 className="relative mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{event.name}</h1>
        <p className="relative mt-3 text-lg text-cream/80">{formatEventDate(event.startsAt)}</p>
      </section>

      {booked && <BookingConfirmation booking={booked} event={event} onDone={() => setBooked(null)} />}
      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <dl className="grid gap-4 rounded-3xl border border-ink-line bg-ink-soft p-6 sm:grid-cols-2">
          <div><dt className="text-xs tracking-wide text-muted uppercase">Venue</dt><dd className="mt-1 text-lg">{event.venue}</dd></div>
          <div><dt className="text-xs tracking-wide text-muted uppercase">Date and time</dt><dd className="mt-1 text-lg">{formatEventDate(event.startsAt)}</dd></div>
          <div><dt className="text-xs tracking-wide text-muted uppercase">Ticket price</dt><dd className="mt-1 text-lg">{formatPrice(event.price)}</dd></div>
          <div>
            <dt className="text-xs tracking-wide text-muted uppercase">Availability</dt>
            <dd className="mt-1 text-lg">{event.seatsAvailable} seats left</dd>
            <SeatBar seatsAvailable={event.seatsAvailable} className="mt-3" />
          </div>
        </dl>

        <aside className="h-fit rounded-3xl border border-ink-line bg-ink-soft p-6 lg:sticky lg:top-24">
          <p className="font-display text-3xl font-semibold">{formatPrice(event.price)}<span className="text-sm font-normal text-muted"> / ticket</span></p>
          {availability.open ? (
            <>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm text-muted">Tickets</span>
                <div className="flex items-center gap-3">
                  <button aria-label="Fewer tickets" className="h-9 w-9 rounded-full border border-ink-line disabled:opacity-30" disabled={tickets <= 1 || busy} onClick={() => setTickets(tickets - 1)}>−</button>
                  <span className="w-6 text-center text-lg font-semibold" aria-live="polite">{tickets}</span>
                  <button aria-label="More tickets" className="h-9 w-9 rounded-full border border-ink-line disabled:opacity-30" disabled={tickets >= max || busy} onClick={() => setTickets(tickets + 1)}>+</button>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink-line pt-4">
                <span className="text-muted">Total</span>
                <span data-testid="order-total" className="font-display text-2xl font-semibold">{formatPrice(event.price * tickets)}</span>
              </div>
              <Button className="mt-6 w-full py-3" onClick={book} disabled={busy}>
                {busy ? 'Booking…' : `Book ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`}
              </Button>
              <p className="mt-3 text-center text-xs text-muted">Up to {max} per booking · cancel any time before it starts</p>
            </>
          ) : (
            <Button className="mt-6 w-full py-3" disabled>{closedLabel[availability.reason]}</Button>
          )}
        </aside>
      </div>
    </div>
  );
}
