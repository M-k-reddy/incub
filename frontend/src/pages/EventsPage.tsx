import { useCallback, useEffect, useState } from 'react';
import { useApi } from '../api/ApiContext';
import type { EventFilters, EventItem } from '../api/types';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { ErrorNote, SuccessNote } from '../components/ui';
import { messageFor } from '../lib/errors';
import { isEmptyFilter, toApiFilters } from '../lib/filters';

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
      await api.bookEvent(eventId, tickets);
      setNotice(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event?.name}. See them in My Bookings.`);
      await load(filters); // seats changed on the server; show the new count
    } catch (err) {
      setError(messageFor(err));
    }
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-medium tracking-[0.25em] text-ember uppercase">What's on</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Upcoming events</h1>
      </header>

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
