import { useCallback, useEffect, useState } from 'react';
import { useApi } from '../api/ApiContext';
import type { EventFilters, EventItem } from '../api/types';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { ErrorNote, SuccessNote } from '../components/ui';
import { messageFor } from '../lib/errors';
import { isEmptyFilter, toApiFilters } from '../lib/filters';
import { CATEGORY_META } from '../lib/categories';
import { formatEventDate, formatPrice } from '../lib/format';
import { featuredEvent } from '../lib/stats';
import { Link } from 'react-router-dom';

/** Home: upcoming events with search, filters and inline booking. */
export function EventsPage() {
  const api = useApi();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [filters, setFilters] = useState<EventFilters>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(
    async (f: EventFilters) => {
      try {
        setEvents(isEmptyFilter(f) ? await api.listEvents() : await api.searchEvents(toApiFilters(f)));
      } catch (err) {
        setError(messageFor(err));
        setEvents([]);
      }
    },
    [api],
  );

  useEffect(() => {
    void load({});
  }, [load]);

  const search = (f: EventFilters) => {
    setError(null);
    setFilters(f);
    void load(f);
  };

  async function book(eventId: string, tickets: number) {
    setError(null);
    setNotice(null);
    const event = events?.find((e) => e.id === eventId);
    try {
      const booking = await api.bookEvent(eventId, tickets);
      setNotice(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event?.name} · ${formatPrice(booking.totalPrice)} total. See them in My Bookings.`);
      await load(filters); // seats changed on the server; show the new count
    } catch (err) {
      setError(messageFor(err));
    }
  }

  const spotlight = events ? featuredEvent(events) : null;

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-medium tracking-[0.25em] text-ember uppercase">What's on</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Upcoming events</h1>
      </header>

      {spotlight && <Spotlight event={spotlight} />}

      <SearchFilters onSearch={search} />

      {notice && <SuccessNote>{notice}</SuccessNote>}
      {error && <ErrorNote>{error}</ErrorNote>}

      {events === null ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-3xl bg-ink-soft" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-line p-16 text-center">
          <p className="font-display text-2xl">No events match.</p>
          <p className="mt-2 text-muted">Try another search, or clear the filters.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => <EventCard key={event.id} event={event} onBook={book} />)}
        </div>
      )}
    </div>
  );
}

/** Hero card for the soonest event that can still be booked. */
function Spotlight({ event }: { event: EventItem }) {
  const meta = CATEGORY_META[event.category];
  return (
    <section aria-label="Next up" className={`relative overflow-hidden rounded-[2rem] border border-ink-line bg-gradient-to-br ${meta.gradient} p-8 sm:p-10`}>
      <span aria-hidden className="pointer-events-none absolute -right-4 -bottom-14 font-display text-[13rem] leading-none text-cream/10">{meta.glyph}</span>
      <p className="relative text-xs font-semibold tracking-[0.3em] text-cream/80 uppercase">Next up · {meta.label}</p>
      <p className="relative mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{event.name}</p>
      <p className="relative mt-2 text-cream/80">{event.venue} · {formatEventDate(event.startsAt)}</p>
      <div className="relative mt-6 flex flex-wrap items-center gap-4">
        <Link to={`/events/${event.id}`} className="rounded-full bg-cream px-6 py-3 text-sm font-semibold text-ink transition hover:bg-white">Get tickets</Link>
        <span className="text-sm text-cream/80">from {formatPrice(event.price)} · {event.seatsAvailable} seats left</span>
      </div>
    </section>
  );
}
