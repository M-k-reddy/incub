import type { EventStats } from '../lib/stats';

const tiles: { key: keyof EventStats; label: string; accent: string }[] = [
  { key: 'total', label: 'Total events', accent: 'text-cream' },
  { key: 'bookable', label: 'On sale', accent: 'text-sage' },
  { key: 'soldOut', label: 'Sold out', accent: 'text-ember' },
  { key: 'seatsLeft', label: 'Seats left', accent: 'text-amber-200' },
];

/** Four headline numbers in a responsive strip. */
export function StatTiles({ stats, label }: { stats: EventStats; label: string }) {
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.key} className="rounded-2xl border border-ink-line bg-ink-soft px-5 py-4">
          <p className={`font-display text-3xl font-semibold ${t.accent}`}>{stats[t.key].toLocaleString('en-IN')}</p>
          <p className="mt-1 text-xs tracking-wide text-muted uppercase">{t.label}</p>
        </div>
      ))}
    </section>
  );
}
