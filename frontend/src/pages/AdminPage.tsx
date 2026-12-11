import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api/ApiContext';
import type { EventInput, EventItem, EventUpdate } from '../api/types';
import { Dialog } from '../components/Dialog';
import { EventForm } from '../components/EventForm';
import { Button, ErrorNote, Field, SuccessNote } from '../components/ui';
import { CATEGORY_META } from '../lib/categories';
import { messageFor } from '../lib/errors';
import { formatEventDate, formatPrice } from '../lib/format';
import { eventStats } from '../lib/stats';
import { StatTiles } from '../components/StatTiles';

type Modal = { kind: 'create' } | { kind: 'edit'; event: EventItem } | { kind: 'seats'; event: EventItem } | { kind: 'delete'; event: EventItem } | null;

/** Admin console: every upcoming event in a table with create, edit, add seats and delete. */
export function AdminPage() {
  const api = useApi();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api.listEvents().then(setEvents).catch((err) => {
      setError(messageFor(err));
      setEvents([]);
    });
  }, [api]);

  const replace = (updated: EventItem) => setEvents((list) => list?.map((e) => (e.id === updated.id ? updated : e)) ?? null);

  /** Runs an admin action, closing the modal on success and surfacing API errors either way. */
  async function run(action: () => Promise<string>) {
    setError(null);
    setNotice(null);
    try {
      setNotice(await action());
      setModal(null);
    } catch (err) {
      setError(messageFor(err));
      setModal(null);
    }
  }

  const create = (input: EventInput) =>
    run(async () => {
      const created = await api.createEvent(input);
      setEvents((list) => [...(list ?? []), created].sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
      return `Created ${created.name}.`;
    });

  const update = (id: string, input: EventUpdate) =>
    run(async () => {
      if (Object.keys(input).length === 0) return 'Nothing changed.';
      const updated = await api.updateEvent(id, input);
      replace(updated);
      return `Saved ${updated.name}.`;
    });

  const addSeats = (id: string, seats: number) =>
    run(async () => {
      const updated = await api.addSeats(id, seats);
      replace(updated);
      return `Added ${seats} seats to ${updated.name}.`;
    });

  const remove = (event: EventItem) =>
    run(async () => {
      await api.deleteEvent(event.id);
      setEvents((list) => list?.filter((e) => e.id !== event.id) ?? null);
      return `Deleted ${event.name}.`;
    });

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-[0.25em] text-ember uppercase">Admin</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="mt-2 text-muted">Create, edit and remove events, and add seats.</p>
        </div>
        <Button onClick={() => setModal({ kind: 'create' })}>+ New event</Button>
      </header>

      {events && <StatTiles stats={eventStats(events)} label="Overview" />}

      {notice && <SuccessNote>{notice}</SuccessNote>}
      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="overflow-x-auto rounded-3xl border border-ink-line">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-ink-soft text-xs tracking-wider text-muted uppercase">
            <tr>
              <th className="px-5 py-4">Event</th>
              <th className="px-5 py-4">When</th>
              <th className="px-5 py-4">Price</th>
              <th className="px-5 py-4">Seats</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-line">
            {events?.map((event) => (
              <tr key={event.id} className="hover:bg-ink-soft/60">
                <td className="px-5 py-4">
                  <Link to={`/events/${event.id}`} className="font-semibold hover:text-ember">{event.name}</Link>
                  <p className="text-xs text-muted">{event.code} · {CATEGORY_META[event.category].label} · {event.venue}</p>
                </td>
                <td className="px-5 py-4 text-muted">{formatEventDate(event.startsAt)}</td>
                <td className="px-5 py-4">{formatPrice(event.price)}</td>
                <td className="px-5 py-4">{event.seatsAvailable}</td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" className="px-3 py-1.5" onClick={() => setModal({ kind: 'edit', event })}>Edit</Button>
                    <Button variant="ghost" className="px-3 py-1.5" onClick={() => setModal({ kind: 'seats', event })}>Add seats</Button>
                    <Button variant="danger" className="px-3 py-1.5" onClick={() => setModal({ kind: 'delete', event })}>Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
            {events?.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-muted">No upcoming events. Create the first one.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal?.kind === 'create' && (
        <Dialog title="New event" onClose={() => setModal(null)}>
          <EventForm mode="create" onSubmit={create} onCancel={() => setModal(null)} />
        </Dialog>
      )}
      {modal?.kind === 'edit' && (
        <Dialog title={`Edit ${modal.event.name}`} onClose={() => setModal(null)}>
          <EventForm mode="edit" initial={modal.event} onSubmit={(input) => update(modal.event.id, input)} onCancel={() => setModal(null)} />
        </Dialog>
      )}
      {modal?.kind === 'seats' && (
        <Dialog title={`Add seats to ${modal.event.name}`} onClose={() => setModal(null)}>
          <AddSeatsForm current={modal.event.seatsAvailable} onSubmit={(seats) => addSeats(modal.event.id, seats)} onCancel={() => setModal(null)} />
        </Dialog>
      )}
      {modal?.kind === 'delete' && (
        <Dialog title={`Delete ${modal.event.name}?`} onClose={() => setModal(null)}>
          <p className="text-muted">This removes the event for everyone. Events with confirmed bookings can't be deleted.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModal(null)}>Keep it</Button>
            <Button variant="danger" onClick={() => remove(modal.event)}>Yes, delete</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

function AddSeatsForm({ current, onSubmit, onCancel }: { current: number; onSubmit: (seats: number) => Promise<void>; onCancel: () => void }) {
  const [seats, setSeats] = useState('');
  const n = Number(seats);
  const valid = Number.isInteger(n) && n >= 1;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) void onSubmit(n);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm text-muted">Currently {current} seats available.</p>
      <Field id="addSeats" label="Seats to add" type="number" min="1" step="1" value={seats} onChange={(e) => setSeats(e.target.value)} autoFocus />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={!valid}>{valid ? `Add ${n} seats` : 'Add seats'}</Button>
      </div>
    </form>
  );
}
