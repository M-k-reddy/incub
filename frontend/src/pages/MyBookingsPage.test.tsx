import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Booking } from '../api/types';
import { ApiError } from '../api/client';
import { fakeEndpoints, renderPage, userAccount } from '../test/render';
import { MyBookingsPage } from './MyBookingsPage';

const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'b1',
  eventId: 'e1',
  userId: 'u1',
  tickets: 2,
  totalPrice: 1598,
  status: 'CONFIRMED',
  bookedAt: '2026-12-10T08:00:00.000Z',
  cancelledAt: null,
  event: { id: 'e1', code: 'JAZZ26', name: 'Jazz by the Lake', venue: 'Hussain Sagar', category: 'CONCERT', startsAt: '2030-01-15T13:30:00.000Z' },
  ...overrides,
});

const bookings = [
  booking(),
  booking({ id: 'b2', status: 'CANCELLED', cancelledAt: '2026-12-10T09:00:00.000Z', event: { ...booking().event, name: 'Hamlet', category: 'THEATRE' } }),
  booking({ id: 'b3', event: { ...booking().event, name: 'Past Gig', startsAt: '2020-01-01T10:00:00.000Z' } }),
];

const rowFor = async (name: string) => (await screen.findByRole('heading', { name })).closest('li')!;

describe('MyBookingsPage', () => {
  it('lists bookings with tickets, total and status', async () => {
    renderPage(<MyBookingsPage />, { user: userAccount, endpoints: fakeEndpoints({ myBookings: vi.fn().mockResolvedValue(bookings) }) });
    const row = await rowFor('Jazz by the Lake');
    expect(within(row).getByText(/2 tickets/i)).toBeInTheDocument();
    expect(within(row).getByText('₹1,598')).toBeInTheDocument();
    expect(within(row).getByText(/confirmed/i)).toBeInTheDocument();
    expect(within(await rowFor('Hamlet')).getByText(/cancelled/i)).toBeInTheDocument();
  });

  it('offers Cancel only on bookings that can still be cancelled', async () => {
    renderPage(<MyBookingsPage />, { user: userAccount, endpoints: fakeEndpoints({ myBookings: vi.fn().mockResolvedValue(bookings) }) });
    expect(within(await rowFor('Jazz by the Lake')).getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    expect(within(await rowFor('Hamlet')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    expect(within(await rowFor('Past Gig')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });

  it('cancels after confirmation and marks the booking cancelled', async () => {
    const cancelBooking = vi.fn().mockResolvedValue(booking({ status: 'CANCELLED' }));
    renderPage(<MyBookingsPage />, { user: userAccount, endpoints: fakeEndpoints({ myBookings: vi.fn().mockResolvedValue([booking()]), cancelBooking }) });

    const row = await rowFor('Jazz by the Lake');
    await userEvent.click(within(row).getByRole('button', { name: /cancel booking/i }));
    await userEvent.click(within(row).getByRole('button', { name: /yes, cancel/i }));

    expect(cancelBooking).toHaveBeenCalledWith('b1');
    expect(await within(row).findByText(/cancelled/i)).toBeInTheDocument();
    expect(within(row).queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('shows the API error when cancellation is refused', async () => {
    const cancelBooking = vi.fn().mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'This event has already started'));
    renderPage(<MyBookingsPage />, { user: userAccount, endpoints: fakeEndpoints({ myBookings: vi.fn().mockResolvedValue([booking()]), cancelBooking }) });
    const row = await rowFor('Jazz by the Lake');
    await userEvent.click(within(row).getByRole('button', { name: /cancel booking/i }));
    await userEvent.click(within(row).getByRole('button', { name: /yes, cancel/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('This event has already started');
  });

  it('has an empty state', async () => {
    renderPage(<MyBookingsPage />, { user: userAccount });
    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });
});
