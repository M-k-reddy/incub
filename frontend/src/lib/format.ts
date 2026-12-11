const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** Prices arrive from the API in rupees; whole amounts drop the paise. */
export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free';
  const formatted = rupees.format(amount);
  // Intl drops a trailing zero (₹499.5); money always shows two decimals once paise exist.
  return Number.isInteger(amount) ? formatted : formatted.replace(/\.(\d)$/, '.$10');
}

/** e.g. "Sun, 20 Dec 2026 · 7:00 pm" in the viewer's (or a given) time zone. */
export function formatEventDate(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone }).format(date);
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone }).format(date).toLowerCase();
  return `${day.replace(/,/g, '').replace(/^(\w+) /, '$1, ')} · ${time}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO instant -> value for <input type="datetime-local"> in the browser's zone. */
export function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** datetime-local value (browser zone) -> ISO instant the API accepts. */
export function fromLocalInput(value: string): string {
  return new Date(value).toISOString();
}
