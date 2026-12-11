import { formatEventDate, formatPrice, fromLocalInput, toLocalInput } from './format';

describe('formatPrice', () => {
  it('formats rupees with the Indian grouping', () => {
    expect(formatPrice(125000)).toBe('₹1,25,000');
  });

  it('keeps paise when present', () => {
    expect(formatPrice(499.5)).toBe('₹499.50');
  });

  it('shows Free for zero', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('formatEventDate', () => {
  it('renders weekday, date and time', () => {
    expect(formatEventDate('2026-12-20T13:30:00Z', 'Asia/Kolkata')).toBe('Sun, 20 Dec 2026 · 7:00 pm');
  });
});

describe('datetime-local conversion', () => {
  it('round-trips an ISO instant through the input value', () => {
    const iso = '2026-12-20T13:30:00.000Z';
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso);
  });
});
