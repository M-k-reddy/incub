import { useState, type FormEvent } from 'react';
import { CATEGORIES, type Category, type EventFilters } from '../api/types';
import { CATEGORY_META } from '../lib/categories';
import { Button, Field, SelectField } from './ui';

const EMPTY: EventFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

/** Search bar, category chips and an expandable panel for venue, dates and price. */
export function SearchFilters({ onSearch }: { onSearch: (filters: EventFilters) => void }) {
  const [filters, setFilters] = useState<EventFilters>(EMPTY);
  const [expanded, setExpanded] = useState(false);
  const set = (key: keyof EventFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFilters({ ...filters, [key]: e.target.value });

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    onSearch(filters);
  };

  const pickCategory = (category: Category | '') => {
    const next = { ...filters, category };
    setFilters(next);
    onSearch(next);
  };

  const reset = () => {
    setFilters(EMPTY);
    onSearch(EMPTY);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Field id="search" label="Search" placeholder="Event name…" value={filters.name} onChange={set('name')} />
        </div>
        <div className="flex items-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
            {expanded ? 'Fewer filters' : 'More filters'}
          </Button>
          <Button type="submit">Apply filters</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Categories">
        {(['', ...CATEGORIES] as const).map((c) => (
          <button
            key={c || 'all'}
            type="button"
            onClick={() => pickCategory(c)}
            aria-pressed={filters.category === c}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${filters.category === c ? 'border-ember bg-ember text-ink' : 'border-ink-line text-muted hover:text-cream'}`}
          >
            {c ? CATEGORY_META[c].label : 'All'}
          </button>
        ))}
      </div>

      <div className={expanded ? 'grid gap-4 rounded-2xl border border-ink-line bg-ink-soft p-4 sm:grid-cols-2 lg:grid-cols-3' : 'sr-only'}>
        <Field id="venue" label="Venue" value={filters.venue} onChange={set('venue')} />
        <SelectField id="category" label="Category" value={filters.category} onChange={set('category')}>
          <option value="">Any</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_META[c].label}</option>)}
        </SelectField>
        <Field id="from" label="From date" type="date" value={filters.from} onChange={set('from')} />
        <Field id="to" label="To date" type="date" value={filters.to} onChange={set('to')} />
        <Field id="minPrice" label="Min price (₹)" type="number" min="0" value={filters.minPrice} onChange={set('minPrice')} />
        <Field id="maxPrice" label="Max price (₹)" type="number" min="0" value={filters.maxPrice} onChange={set('maxPrice')} />
        <div className="flex items-end">
          <Button type="button" variant="ghost" onClick={reset}>Clear all</Button>
        </div>
      </div>
    </form>
  );
}
