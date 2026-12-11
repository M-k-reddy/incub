import type { EventFilters } from '../api/types';

/** True when no filter is set, so the page can use the plain upcoming list. */
export const isEmptyFilter = (f: EventFilters) => Object.values(f).every((v) => v === undefined || v === '');

/**
 * Date inputs give YYYY-MM-DD; the API wants ISO instants. "From" starts at
 * local midnight and "to" ends at 23:59:59.999 so the whole day is included.
 */
export function toApiFilters(f: EventFilters): EventFilters {
  return {
    ...f,
    from: f.from ? new Date(`${f.from}T00:00:00`).toISOString() : '',
    to: f.to ? new Date(`${f.to}T23:59:59.999`).toISOString() : '',
  };
}
