import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { ApiError } from '../api/client';
import { fakeEndpoints, makeEvent, renderPage, userAccount } from '../test/render';
import { EventDetailsPage } from './EventDetailsPage';

const jazz = makeEvent();
const page = (endpoints = fakeEndpoints({ listEvents: vi.fn().mockResolvedValue([jazz]) }), id = 'e1') =>
  renderPage(<EventDetailsPage />, {
    route: `/events/${id}`,
    path: '/events/:id',
    user: userAccount,
    endpoints,
    extraRoutes: <Route path="/bookings" element={<p>my bookings page</p>} />,
  });

describe('EventDetailsPage', () => {
  it('shows every detail of the event', async () => {
    page();
    expect(await screen.findByRole('heading', { level: 1, name: 'Jazz by the Lake' })).toBeInTheDocument();
    expect(screen.getByText('Hussain Sagar Amphitheatre')).toBeInTheDocument();
    expect(screen.getByText('JAZZ26')).toBeInTheDocument();
    expect(screen.getByText(/120 seats left/i)).toBeInTheDocument();
    expect(screen.getAllByText('₹799').length).toBeGreaterThan(0);
  });

  it('says so when the event does not exist', async () => {
    page(undefined, 'missing');
    expect(await screen.findByText(/event not found/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to events/i })).toHaveAttribute('href', '/events');
  });

  it('shows the API error when events cannot load', async () => {
    page(fakeEndpoints({ listEvents: vi.fn().mockRejectedValue(new ApiError(500, 'X', 'Server is down')) }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Server is down');
  });

  it('books tickets and shows a confirmation with the total charged', async () => {
    const listEvents = vi.fn().mockResolvedValueOnce([jazz]).mockResolvedValueOnce([makeEvent({ seatsAvailable: 117 })]);
    const bookEvent = vi.fn().mockResolvedValue({ id: 'bk-123', tickets: 3, totalPrice: 2397, status: 'CONFIRMED' });
    page(fakeEndpoints({ listEvents, bookEvent }));

    await screen.findByRole('heading', { level: 1, name: 'Jazz by the Lake' });
    await userEvent.click(screen.getByRole('button', { name: /more tickets/i }));
    await userEvent.click(screen.getByRole('button', { name: /more tickets/i }));
    expect(screen.getByTestId('order-total')).toHaveTextContent('₹2,397');
    await userEvent.click(screen.getByRole('button', { name: /book 3 tickets/i }));

    expect(bookEvent).toHaveBeenCalledWith('e1', 3);
    const confirmation = await screen.findByRole('status');
    expect(confirmation).toHaveTextContent(/booking confirmed/i);
    expect(confirmation).toHaveTextContent('3 tickets');
    expect(confirmation).toHaveTextContent('₹2,397');
    expect(await screen.findByText(/117 seats left/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: /view my bookings/i }));
    expect(screen.getByText('my bookings page')).toBeInTheDocument();
  });

  it('shows why a booking was refused', async () => {
    const bookEvent = vi.fn().mockRejectedValue(new ApiError(409, 'NOT_ENOUGH_SEATS', 'Only 1 seat left'));
    page(fakeEndpoints({ listEvents: vi.fn().mockResolvedValue([jazz]), bookEvent }));
    await userEvent.click(await screen.findByRole('button', { name: /book 1 ticket/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat left');
  });

  it('disables booking for a sold-out event', async () => {
    page(fakeEndpoints({ listEvents: vi.fn().mockResolvedValue([makeEvent({ seatsAvailable: 0 })]) }));
    expect(await screen.findByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables booking once the event has started', async () => {
    page(fakeEndpoints({ listEvents: vi.fn().mockResolvedValue([makeEvent({ startsAt: '2020-01-01T10:00:00Z' })]) }));
    expect(await screen.findByRole('button', { name: /started/i })).toBeDisabled();
  });
});
