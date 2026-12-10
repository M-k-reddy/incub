import type { Clock } from '../../src/lib/clock';

/** A clock frozen at `iso`, so time-based rules are deterministic in tests. */
export const fixedClock = (iso: string): Clock => ({ now: () => new Date(iso) });
