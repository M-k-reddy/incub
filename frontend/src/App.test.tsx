import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from './App';
import { ApiProvider } from './api/ApiContext';
import { AuthProvider } from './auth/AuthContext';
import { adminAccount, fakeEndpoints, userAccount } from './test/render';
import { MemoryRouter } from 'react-router-dom';
import type { User } from './api/types';

const renderApp = (route: string, user: User | null = null) => {
  if (user) localStorage.setItem('encore.session', JSON.stringify({ token: 't', user }));
  render(
    <AuthProvider>
      <ApiProvider endpoints={fakeEndpoints()}>
        <MemoryRouter initialEntries={[route]}><AppRoutes /></MemoryRouter>
      </ApiProvider>
    </AuthProvider>,
  );
};

describe('App routes', () => {
  it('sends anonymous visitors to sign in', () => {
    renderApp('/events');
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('shows the events home and nav for a signed-in user, without the admin link', async () => {
    renderApp('/', userAccount);
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  });

  it('shows the admin link to admins', async () => {
    renderApp('/events', adminAccount);
    expect(await screen.findByRole('link', { name: /admin/i })).toBeInTheDocument();
  });

  it('signs out from the nav', async () => {
    renderApp('/events', userAccount);
    await userEvent.click(await screen.findByRole('button', { name: /sign out/i }));
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });
});
