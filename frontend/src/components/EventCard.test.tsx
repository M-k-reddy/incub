import { render as rtlRender, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { makeEvent } from '../test/render';
import { EventCard } from './EventCard';

const render = (ui: ReactElement) => {
  const r = rtlRender(ui, { wrapper: MemoryRouter });
  return r;
};

const now = new Date('2026-12-11T10:00:00Z');

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={makeEvent()} onBook={vi.fn()} now={now} />);
    expect(screen.getByRole('heading', { name: 'Jazz by the Lake' })).toBeInTheDocument();
    expect(screen.getByText('Hussain Sagar Amphitheatre')).toBeInTheDocument();
    expect(screen.getByText('₹799')).toBeInTheDocument();
    expect(screen.getByText(/120 seats left/i)).toBeInTheDocument();
  });

  it('books the chosen number of tickets', async () => {
    const onBook = vi.fn().mockResolvedValue(undefined);
    render(<EventCard event={makeEvent()} onBook={onBook} now={now} />);

    await userEvent.click(screen.getByRole('button', { name: /^book$/i }));
    await userEvent.click(screen.getByRole('button', { name: /more tickets/i }));
    await userEvent.click(screen.getByRole('button', { name: /more tickets/i }));
    expect(screen.getByText('₹2,397')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /confirm 3 tickets/i }));

    expect(onBook).toHaveBeenCalledWith('e1', 3);
  });

  it('never lets the picker exceed the seats available', async () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 2 })} onBook={vi.fn()} now={now} />);
    await userEvent.click(screen.getByRole('button', { name: /^book$/i }));
    await userEvent.click(screen.getByRole('button', { name: /more tickets/i }));
    expect(screen.getByRole('button', { name: /more tickets/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /fewer tickets/i })).toBeEnabled();
  });

  it('disables Book when sold out', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} now={now} />);
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables Book once the event has started', () => {
    render(<EventCard event={makeEvent({ startsAt: '2026-12-11T09:00:00Z' })} onBook={vi.fn()} now={now} />);
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('shows admin actions only when given', () => {
    const { rerender } = render(<EventCard event={makeEvent()} onBook={vi.fn()} now={now} />);
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    rerender(<EventCard event={makeEvent()} onBook={vi.fn()} now={now} adminActions={<button>Edit</button>} />);
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
  });

  it('links the event name to its details page', () => {
    render(<EventCard event={makeEvent()} onBook={vi.fn()} now={now} />);
    expect(screen.getByRole('link', { name: 'Jazz by the Lake' })).toHaveAttribute('href', '/events/e1');
  });

  it('shows a scarcity bar for seats left', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 25 })} onBook={vi.fn()} now={now} />);
    expect(screen.getByRole('progressbar', { name: /seats taken/i })).toHaveAttribute('aria-valuenow', '75');
  });
});
