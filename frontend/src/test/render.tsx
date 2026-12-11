import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ApiProvider } from '../api/ApiContext';
import type { Endpoints } from '../api/endpoints';
import type { EventItem, User } from '../api/types';
import { AuthProvider } from '../auth/AuthContext';

export const userAccount: User = { id: 'u1', name: 'Mani', email: 'mani@test.dev', role: 'USER' };
export const adminAccount: User = { id: 'a1', name: 'Admin', email: 'admin@test.dev', role: 'ADMIN' };

/** Every endpoint as a vi.fn; tests override what they exercise. */
export function fakeEndpoints(overrides: Partial<Endpoints> = {}): Endpoints {
  return {
    register: vi.fn(),
    login: vi.fn(),
    listEvents: vi.fn().mockResolvedValue([]),
    searchEvents: vi.fn().mockResolvedValue([]),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn().mockResolvedValue(undefined),
    addSeats: vi.fn(),
    bookEvent: vi.fn(),
    myBookings: vi.fn().mockResolvedValue([]),
    cancelBooking: vi.fn(),
    ...overrides,
  } as Endpoints;
}

export function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'e1',
    code: 'JAZZ26',
    name: 'Jazz by the Lake',
    venue: 'Hussain Sagar Amphitheatre',
    category: 'CONCERT',
    startsAt: '2030-01-15T13:30:00.000Z',
    price: 799,
    seatsAvailable: 120,
    ...overrides,
  };
}

type Options = { route?: string; path?: string; user?: User | null; endpoints?: Endpoints; extraRoutes?: ReactElement };

/** Renders a page inside auth + api + router, optionally already signed in. */
export function renderPage(ui: ReactElement, { route = '/', path = '/', user = null, endpoints = fakeEndpoints(), extraRoutes }: Options = {}) {
  if (user) localStorage.setItem('encore.session', JSON.stringify({ token: 'test-token', user }));
  const result = render(
    <AuthProvider>
      <ApiProvider endpoints={endpoints}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path={path} element={ui} />
            {extraRoutes}
            <Route path="*" element={<p>landed elsewhere</p>} />
          </Routes>
        </MemoryRouter>
      </ApiProvider>
    </AuthProvider>,
  );
  return { ...result, endpoints };
}
