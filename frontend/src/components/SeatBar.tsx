import { seatFillPercent } from '../lib/stats';

/** Thin bar showing how close an event is to selling out. */
export function SeatBar({ seatsAvailable, className = '' }: { seatsAvailable: number; className?: string }) {
  const taken = seatFillPercent(seatsAvailable);
  const tone = taken >= 90 ? 'bg-ember' : taken >= 60 ? 'bg-amber-300' : 'bg-sage';
  return (
    <div
      role="progressbar"
      aria-label="Seats taken"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={taken}
      className={`h-1.5 w-full overflow-hidden rounded-full bg-ink-line ${className}`}
    >
      <div className={`h-full rounded-full transition-all ${tone}`} style={{ width: `${Math.max(taken, 4)}%` }} />
    </div>
  );
}
