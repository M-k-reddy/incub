import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError } from '../api/client';
import { adminAccount, fakeEndpoints, makeEvent, renderPage } from '../test/render';
import { AdminPage } from './AdminPage';

const event = makeEvent();
const page = (overrides = {}) => {
  const endpoints = fakeEndpoints({ listEvents: vi.fn().mockResolvedValue([event]), ...overrides });
  renderPage(<AdminPage />, { user: adminAccount, endpoints });
  return endpoints;
};

const fillEventForm = async () => {
  await userEvent.type(screen.getByLabelText(/event code/i), 'tedx26');
  await userEvent.type(screen.getByLabelText(/^name$/i), 'TEDx Hyderabad');
  await userEvent.type(screen.getByLabelText(/^venue$/i), 'HICC');
  await userEvent.selectOptions(screen.getByLabelText(/^category$/i), 'CONFERENCE');
  await userEvent.type(screen.getByLabelText(/date and time/i), '2030-02-01T10:00');
  await userEvent.clear(screen.getByLabelText(/^price/i));
  await userEvent.type(screen.getByLabelText(/^price/i), '1200');
  await userEvent.clear(screen.getByLabelText(/^seats/i));
  await userEvent.type(screen.getByLabelText(/^seats/i), '300');
};

describe('AdminPage', () => {
  it('creates an event with typed values', async () => {
    const createEvent = vi.fn().mockResolvedValue(makeEvent({ id: 'e9', name: 'TEDx Hyderabad' }));
    page({ createEvent });
    await screen.findByText('Jazz by the Lake');

    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    await fillEventForm();
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(createEvent).toHaveBeenCalledWith({
      code: 'tedx26',
      name: 'TEDx Hyderabad',
      venue: 'HICC',
      category: 'CONFERENCE',
      startsAt: new Date('2030-02-01T10:00').toISOString(),
      price: 1200,
      seatsAvailable: 300,
    });
    expect(await screen.findByRole('status')).toHaveTextContent(/created tedx hyderabad/i);
  });

  it('shows a duplicate event code error from the API', async () => {
    page({ createEvent: vi.fn().mockRejectedValue(new ApiError(409, 'EVENT_CODE_TAKEN', 'An event with this code already exists')) });
    await screen.findByText('Jazz by the Lake');
    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    await fillEventForm();
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('An event with this code already exists');
  });

  it('edits an event and sends only the changed fields, never seats', async () => {
    const updateEvent = vi.fn().mockResolvedValue(makeEvent({ price: 999 }));
    page({ updateEvent });
    const row = (await screen.findByText('Jazz by the Lake')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: /edit/i }));

    expect(screen.queryByLabelText(/^seats/i)).not.toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/^price/i));
    await userEvent.type(screen.getByLabelText(/^price/i), '999');
    await userEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(updateEvent).toHaveBeenCalledWith('e1', { price: 999 });
  });

  it('adds seats to an event', async () => {
    const addSeats = vi.fn().mockResolvedValue(makeEvent({ seatsAvailable: 170 }));
    page({ addSeats });
    const row = (await screen.findByText('Jazz by the Lake')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: /add seats/i }));
    await userEvent.type(screen.getByLabelText(/seats to add/i), '50');
    await userEvent.click(screen.getByRole('button', { name: /^add 50 seats$/i }));

    expect(addSeats).toHaveBeenCalledWith('e1', 50);
    expect(await within(row).findByText('170')).toBeInTheDocument();
  });

  it('deletes an event after confirmation', async () => {
    const endpoints = page();
    const row = (await screen.findByText('Jazz by the Lake')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: /delete/i }));
    await userEvent.click(screen.getByRole('button', { name: /yes, delete/i }));

    expect(endpoints.deleteEvent).toHaveBeenCalledWith('e1');
    await waitFor(() => expect(screen.queryByText('Jazz by the Lake')).not.toBeInTheDocument());
  });

  it('explains when an event with bookings cannot be deleted', async () => {
    page({ deleteEvent: vi.fn().mockRejectedValue(new ApiError(409, 'EVENT_HAS_BOOKINGS', 'This event has confirmed bookings')) });
    const row = (await screen.findByText('Jazz by the Lake')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button', { name: /delete/i }));
    await userEvent.click(screen.getByRole('button', { name: /yes, delete/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('This event has confirmed bookings');
    expect(screen.getByText('Jazz by the Lake')).toBeInTheDocument();
  });
});
