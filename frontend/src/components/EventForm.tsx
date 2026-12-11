import { useState, type FormEvent } from 'react';
import { CATEGORIES, type Category, type EventInput, type EventItem, type EventUpdate } from '../api/types';
import { CATEGORY_META } from '../lib/categories';
import { fromLocalInput, toLocalInput } from '../lib/format';
import { Button, Field, SelectField } from './ui';

type Values = { code: string; name: string; venue: string; category: Category; startsAt: string; price: string; seatsAvailable: string };

const blank: Values = { code: '', name: '', venue: '', category: 'CONCERT', startsAt: '', price: '0', seatsAvailable: '100' };

const fromEvent = (e: EventItem): Values => ({
  code: e.code,
  name: e.name,
  venue: e.venue,
  category: e.category,
  startsAt: toLocalInput(e.startsAt),
  price: String(e.price),
  seatsAvailable: String(e.seatsAvailable),
});

type Props =
  | { mode: 'create'; onSubmit: (input: EventInput) => Promise<void>; onCancel: () => void; initial?: undefined }
  | { mode: 'edit'; initial: EventItem; onSubmit: (input: EventUpdate) => Promise<void>; onCancel: () => void };

/**
 * One form for both create and edit. Edit hides seats (they change only via
 * add-seats, bookings and cancellations) and submits just the changed fields.
 */
export function EventForm(props: Props) {
  const initialValues = props.mode === 'edit' ? fromEvent(props.initial) : blank;
  const [values, setValues] = useState<Values>(initialValues);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues({ ...values, [key]: e.target.value });

  const toInput = (v: Values): EventInput => ({
    code: v.code,
    name: v.name,
    venue: v.venue,
    category: v.category,
    startsAt: fromLocalInput(v.startsAt),
    price: Number(v.price),
    seatsAvailable: Number(v.seatsAvailable),
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (props.mode === 'create') {
        await props.onSubmit(toInput(values));
      } else {
        const next = toInput(values);
        const before = toInput(initialValues);
        const changed = Object.fromEntries(
          (Object.keys(next) as (keyof EventInput)[])
            .filter((k) => k !== 'seatsAvailable' && next[k] !== before[k])
            .map((k) => [k, next[k]]),
        ) as EventUpdate;
        await props.onSubmit(changed);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field id="code" label="Event code" value={values.code} onChange={set('code')} required placeholder="e.g. JAZZ26" />
      <Field id="name" label="Name" value={values.name} onChange={set('name')} required />
      <Field id="venue" label="Venue" value={values.venue} onChange={set('venue')} required />
      <SelectField id="category" label="Category" value={values.category} onChange={set('category')}>
        {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_META[c].label}</option>)}
      </SelectField>
      <Field id="startsAt" label="Date and time" type="datetime-local" value={values.startsAt} onChange={set('startsAt')} required />
      <Field id="price" label="Price (₹)" type="number" min="0" step="0.01" value={values.price} onChange={set('price')} required />
      {props.mode === 'create' && (
        <Field id="seats" label="Seats available" type="number" min="0" step="1" value={values.seatsAvailable} onChange={set('seatsAvailable')} required />
      )}
      <div className="flex items-end justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="ghost" onClick={props.onCancel} disabled={busy}>Cancel</Button>
        <Button type="submit" disabled={busy}>{props.mode === 'create' ? 'Create event' : 'Save changes'}</Button>
      </div>
    </form>
  );
}
