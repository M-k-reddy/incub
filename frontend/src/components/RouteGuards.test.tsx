import { screen } from '@testing-library/react';
import { Route } from 'react-router-dom';
import { adminAccount, renderPage, userAccount } from '../test/render';
import { RequireAdmin, RequireAuth } from './RouteGuards';

const login = <Route path="/login" element={<p>login page</p>} />;
const events = <Route path="/events" element={<p>events page</p>} />;

describe('RequireAuth', () => {
  it('redirects anonymous visitors to login', () => {
    renderPage(<RequireAuth><p>secret</p></RequireAuth>, { route: '/bookings', path: '/bookings', extraRoutes: login });
    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('renders children when signed in', () => {
    renderPage(<RequireAuth><p>secret</p></RequireAuth>, { route: '/bookings', path: '/bookings', user: userAccount });
    expect(screen.getByText('secret')).toBeInTheDocument();
  });
});

describe('RequireAdmin', () => {
  it('sends non-admins back to events', () => {
    renderPage(<RequireAdmin><p>admin area</p></RequireAdmin>, { route: '/admin', path: '/admin', user: userAccount, extraRoutes: events });
    expect(screen.getByText('events page')).toBeInTheDocument();
  });

  it('lets admins in', () => {
    renderPage(<RequireAdmin><p>admin area</p></RequireAdmin>, { route: '/admin', path: '/admin', user: adminAccount });
    expect(screen.getByText('admin area')).toBeInTheDocument();
  });
});
