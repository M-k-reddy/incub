import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError } from '../api/client';
import { fakeEndpoints, makeEvent, renderPage, userAccount } from '../test/render';
import { EventsPage } from './EventsPage';

const events = [
  makeEvent(),
  makeEvent({ id: 'e2', code: 'IPL01', name: 'Sunrisers vs Royals', venue: 'Uppal Stadium', category: 'SPORTS', price: 1500 }),
];

const page = (endpoints = fakeEndpoints({ listEvents: vi.fn().mockResolvedValue(events) })) =>
  renderPage(<EventsPage />, { route: '/events', path: '/events', user: userAccount, endpoints });

describe('EventsPage', () => {
  it('lists upcoming events from the API', async () => {
    page();
    expect(await screen.findByRole('heading', { name: 'Jazz by the Lake' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sunrisers vs Royals' })).toBeInTheDocument();
  });

  it('shows an empty state', async () => {
    page(fakeEndpoints());
    expect(await screen.findByText(/no events match/i)).toBeInTheDocument();
  });

  it('searches with the chosen filters', async () => {
    const searchEvents = vi.fn().mockResolvedValue([events[1]]);
    page(fakeEndpoints({ listEvents: vi.fn().mockResolvedValue(events), searchEvents }));
    await screen.findByRole('heading', { name: 'Jazz by the Lake' });

    await userEvent.type(screen.getByLabelText(/^search$/i), 'sun');
    await userEvent.selectOptions(screen.getByLabelText(/category/i), 'SPORTS');
    await userEvent.type(screen.getByLabelText(/max price/i), '2000');
    await userEvent.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => expect(searchEvents).toHaveBeenCalledWith(expect.objectContaining({ name: 'sun', category: 'SPORTS', maxPrice: '2000' })));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Jazz by the Lake' })).not.toBeInTheDocument());
  });

  it('filters by category chip without typing', async () => {
    const searchEvents = vi.fn().mockResolvedValue([events[1]]);
    page(fakeEndpoints({ listEvents: vi.fn().mockResolvedValue(events), searchEvents }));
    await screen.findByRole('heading', { name: 'Jazz by the Lake' });
    await userEvent.click(screen.getByRole('button', { name: 'Sports' }));
    await waitFor(() => expect(searchEvents).toHaveBeenCalledWith(expect.objectContaining({ category: 'SPORTS' })));
  });

  it('books tickets, confirms, and refreshes seat counts', async () => {
    const listEvents = vi.fn().mockResolvedValueOnce(events).mockResolvedValueOnce([makeEvent({ seatsAvailable: 118 }), events[1]]);
    const bookEvent = vi.fn().mockResolvedValue({ id: 'b1', tickets: 2, totalPrice: 1598 });
    page(fakeEndpoints({ listEvents, bookEvent }));

    const card = (await screen.findByRole('heading', { name: 'Jazz by the Lake' })).closest('article')!;
    await userEvent.click(within(card).getByRole('button', { name: /^book$/i }));
    await userEvent.click(within(card).getByRole('button', { name: /more tickets/i }));
    await userEvent.click(within(card).getByRole('button', { name: /confirm 2 tickets/i }));

    expect(bookEvent).toHaveBeenCalledWith('e1', 2);
    expect(await screen.findByRole('status')).toHaveTextContent(/booked 2 tickets for jazz by the lake/i);
    expect(await within(card).findByText(/118 seats left/i)).toBeInTheDocument();
  });

  it('shows the API reason when a booking is refused', async () => {
    const bookEvent = vi.fn().mockRejectedValue(new ApiError(409, 'NOT_ENOUGH_SEATS', 'Only 1 seat left'));
    page(fakeEndpoints({ listEvents: vi.fn().mockResolvedValue(events), bookEvent }));
    const card = (await screen.findByRole('heading', { name: 'Jazz by the Lake' })).closest('article')!;
    await userEvent.click(within(card).getByRole('button', { name: /^book$/i }));
    await userEvent.click(within(card).getByRole('button', { name: /confirm 1 ticket/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat left');
  });
});
