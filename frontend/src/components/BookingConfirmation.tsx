import { Link } from 'react-router-dom';
import type { Booking, EventItem } from '../api/types';
import { CATEGORY_META } from '../lib/categories';
import { formatEventDate, formatPrice } from '../lib/format';

type Props = { booking: Pick<Booking, 'id' | 'tickets' | 'totalPrice'>; event: EventItem; onDone?: () => void };

/** Ticket-stub receipt shown after a successful booking, using the total the API actually charged. */
export function BookingConfirmation({ booking, event, onDone }: Props) {
  const meta = CATEGORY_META[event.category];
  return (
    <section role="status" className="ticket-edge overflow-hidden rounded-3xl border border-sage/30 bg-ink-soft">
      <div className={`bg-gradient-to-br ${meta.gradient} px-6 py-5`}>
        <p className="text-xs font-semibold tracking-[0.25em] text-cream uppercase">✓ Booking confirmed</p>
        <p className="mt-1 font-display text-2xl font-semibold">{event.name}</p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-t border-dashed border-ink-line px-6 py-5 text-sm sm:grid-cols-4">
        <div><dt className="text-xs text-muted uppercase">When</dt><dd className="mt-1">{formatEventDate(event.startsAt)}</dd></div>
        <div><dt className="text-xs text-muted uppercase">Where</dt><dd className="mt-1">{event.venue}</dd></div>
        <div><dt className="text-xs text-muted uppercase">Tickets</dt><dd className="mt-1">{booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</dd></div>
        <div><dt className="text-xs text-muted uppercase">Total paid</dt><dd className="mt-1 font-semibold">{formatPrice(booking.totalPrice)}</dd></div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-line px-6 py-4">
        <span className="font-mono text-xs text-muted">Ref {booking.id.slice(0, 8).toUpperCase()}</span>
        <div className="flex gap-2">
          {onDone && <button onClick={onDone} className="rounded-full border border-ink-line px-4 py-2 text-sm">Book more</button>}
          <Link to="/bookings" className="rounded-full bg-ember px-4 py-2 text-sm font-semibold text-ink">View my bookings</Link>
        </div>
      </div>
    </section>
  );
}
