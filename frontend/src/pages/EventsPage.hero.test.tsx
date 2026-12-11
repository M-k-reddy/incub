import { screen, within } from '@testing-library/react';
import { fakeEndpoints, makeEvent, renderPage, userAccount } from '../test/render';
import { EventsPage } from './EventsPage';

describe('EventsPage spotlight', () => {
  it('features the soonest bookable event with a link to its details', async () => {
    const events = [
      makeEvent({ id: 'late', name: 'Late Show', startsAt: '2031-05-01T10:00:00Z' }),
      makeEvent({ id: 'soon', name: 'Soon Show', startsAt: '2030-02-01T10:00:00Z' }),
      makeEvent({ id: 'gone', name: 'Gone Show', startsAt: '2030-01-01T10:00:00Z', seatsAvailable: 0 }),
    ];
    renderPage(<EventsPage />, { route: '/events', path: '/events', user: userAccount, endpoints: fakeEndpoints({ listEvents: vi.fn().mockResolvedValue(events) }) });

    const spotlight = await screen.findByRole('region', { name: /next up/i });
    expect(within(spotlight).getByText('Soon Show')).toBeInTheDocument();
    expect(within(spotlight).getByRole('link', { name: /get tickets/i })).toHaveAttribute('href', '/events/soon');
  });

  it('hides the spotlight when nothing is bookable', async () => {
    renderPage(<EventsPage />, { route: '/events', path: '/events', user: userAccount, endpoints: fakeEndpoints() });
    await screen.findByText(/no events match/i);
    expect(screen.queryByRole('region', { name: /next up/i })).not.toBeInTheDocument();
  });

  it('shows the booked total in the confirmation', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    const bookEvent = vi.fn().mockResolvedValue({ id: 'b1', tickets: 2, totalPrice: 1598 });
    renderPage(<EventsPage />, { route: '/events', path: '/events', user: userAccount, endpoints: fakeEndpoints({ listEvents: vi.fn().mockResolvedValue([makeEvent()]), bookEvent }) });
    const card = (await screen.findByRole('heading', { name: 'Jazz by the Lake', level: 3 })).closest('article')!;
    await userEvent.click(within(card).getByRole('button', { name: /^book$/i }));
    await userEvent.click(within(card).getByRole('button', { name: /more tickets/i }));
    await userEvent.click(within(card).getByRole('button', { name: /confirm 2 tickets/i }));
    expect(await screen.findByRole('status')).toHaveTextContent('₹1,598');
  });
});
