import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api/ApiContext';
import type { Booking, Category } from '../api/types';
import { Button, ErrorNote } from '../components/ui';
import { CATEGORY_META } from '../lib/categories';
import { messageFor } from '../lib/errors';
import { formatEventDate, formatPrice } from '../lib/format';
import { canCancelBooking } from '../lib/rules';

/** The signed-in user's bookings, newest first, with cancel where the rules allow it. */
export function MyBookingsPage() {
  const api = useApi();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.myBookings().then(setBookings).catch((err) => {
      setError(messageFor(err));
      setBookings([]);
    });
  }, [api]);

  async function cancel(id: string) {
    setError(null);
    try {
      const updated = await api.cancelBooking(id);
      // Keep the event summary we already have; the cancel response carries only booking fields.
      setBookings((list) => list?.map((b) => (b.id === id ? { ...b, ...updated, event: b.event } : b)) ?? null);
    } catch (err) {
      setError(messageFor(err));
    }
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-medium tracking-[0.25em] text-ember uppercase">Your tickets</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">My bookings</h1>
      </header>

      {error && <ErrorNote>{error}</ErrorNote>}

      {bookings === null ? (
        <div className="space-y-4">{[0, 1].map((i) => <div key={i} className="h-32 animate-pulse rounded-3xl bg-ink-soft" />)}</div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-line p-16 text-center">
          <p className="font-display text-2xl">No bookings yet.</p>
          <Link to="/events" className="mt-4 inline-block font-semibold text-ember hover:underline">Find something to see →</Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {bookings.map((b) => <BookingRow key={b.id} booking={b} onCancel={cancel} />)}
        </ul>
      )}
    </div>
  );
}

function BookingRow({ booking, onCancel }: { booking: Booking; onCancel: (id: string) => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const cancelled = booking.status === 'CANCELLED';
  const meta = CATEGORY_META[booking.event.category as Category];

  async function confirm() {
    setBusy(true);
    await onCancel(booking.id);
    setBusy(false);
    setConfirming(false);
  }

  return (
    <li className={`ticket-edge flex flex-col overflow-hidden rounded-3xl border border-ink-line bg-ink-soft sm:flex-row ${cancelled ? 'opacity-60' : ''}`}>
      <div className={`flex items-center justify-center bg-gradient-to-br p-6 sm:w-32 ${meta?.gradient ?? ''}`}>
        <span aria-hidden className="font-display text-5xl text-cream/70">{meta?.glyph}</span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:border-l sm:border-dashed sm:border-ink-line">
        <div>
          <p className="text-xs font-medium tracking-wide text-ember uppercase">{formatEventDate(booking.event.startsAt)}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{booking.event.name}</h3>
          <p className="text-sm text-muted">{booking.event.venue}</p>
          <p className="mt-2 text-sm">
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · <span className="font-semibold">{formatPrice(booking.totalPrice)}</span>
            <span className="text-muted"> · booked {formatEventDate(booking.bookedAt)}</span>
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wider uppercase ${cancelled ? 'bg-ink-line text-muted' : 'bg-sage/15 text-sage'}`}>
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
          {canCancelBooking(booking) &&
            (confirming ? (
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setConfirming(false)} disabled={busy}>Keep it</Button>
                <Button variant="danger" onClick={confirm} disabled={busy}>{busy ? 'Cancelling…' : 'Yes, cancel'}</Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setConfirming(true)}>Cancel booking</Button>
            ))}
        </div>
      </div>
    </li>
  );
}
