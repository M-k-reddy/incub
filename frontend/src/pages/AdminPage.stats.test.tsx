import { screen, within } from '@testing-library/react';
import { adminAccount, fakeEndpoints, makeEvent, renderPage } from '../test/render';
import { AdminPage } from './AdminPage';

describe('AdminPage overview', () => {
  it('shows headline stats for the events on sale', async () => {
    const events = [
      makeEvent({ id: 'a', seatsAvailable: 40 }),
      makeEvent({ id: 'b', code: 'B', seatsAvailable: 0 }),
      makeEvent({ id: 'c', code: 'C', seatsAvailable: 10 }),
    ];
    renderPage(<AdminPage />, { route: '/admin', path: '/admin', user: adminAccount, endpoints: fakeEndpoints({ listEvents: vi.fn().mockResolvedValue(events) }) });

    const overview = await screen.findByRole('region', { name: /overview/i });
    expect(await within(overview).findByText('3')).toBeInTheDocument();
    expect(within(overview).getByText(/total events/i)).toBeInTheDocument();
    expect(within(overview).getByText(/on sale/i).previousSibling).toHaveTextContent('2');
    expect(within(overview).getByText(/sold out/i).previousSibling).toHaveTextContent('1');
    expect(within(overview).getByText(/seats left/i).previousSibling).toHaveTextContent('50');
  });
});
