import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { ApiError } from '../api/client';
import { fakeEndpoints, renderPage, userAccount } from '../test/render';
import { LoginPage } from './LoginPage';

const home = <Route path="/events" element={<p>events home</p>} />;

describe('LoginPage', () => {
  it('logs in and lands on the events page', async () => {
    const endpoints = fakeEndpoints({ login: vi.fn().mockResolvedValue({ token: 't', user: userAccount }) });
    renderPage(<LoginPage />, { route: '/login', path: '/login', endpoints, extraRoutes: home });

    await userEvent.type(screen.getByLabelText(/email/i), 'mani@test.dev');
    await userEvent.type(screen.getByLabelText(/password/i), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(endpoints.login).toHaveBeenCalledWith({ email: 'mani@test.dev', password: 'secret123' });
    expect(await screen.findByText('events home')).toBeInTheDocument();
  });

  it('shows the API error for wrong credentials', async () => {
    const endpoints = fakeEndpoints({ login: vi.fn().mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect')) });
    renderPage(<LoginPage />, { route: '/login', path: '/login', endpoints });

    await userEvent.type(screen.getByLabelText(/email/i), 'x@test.dev');
    await userEvent.type(screen.getByLabelText(/password/i), 'nope');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect');
  });

  it('links to registration', () => {
    renderPage(<LoginPage />, { route: '/login', path: '/login' });
    expect(screen.getByRole('link', { name: /create an account/i })).toHaveAttribute('href', '/register');
  });
});
