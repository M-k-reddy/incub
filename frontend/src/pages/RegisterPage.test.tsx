import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { ApiError } from '../api/client';
import { fakeEndpoints, renderPage, userAccount } from '../test/render';
import { RegisterPage } from './RegisterPage';

const fill = async (password = 'secret123') => {
  await userEvent.type(screen.getByLabelText(/name/i), 'Mani');
  await userEvent.type(screen.getByLabelText(/email/i), 'mani@test.dev');
  await userEvent.type(screen.getByLabelText(/password/i), password);
  await userEvent.click(screen.getByRole('button', { name: /create account/i }));
};

describe('RegisterPage', () => {
  it('registers, signs straight in and lands on events', async () => {
    const endpoints = fakeEndpoints({
      register: vi.fn().mockResolvedValue(userAccount),
      login: vi.fn().mockResolvedValue({ token: 't', user: userAccount }),
    });
    renderPage(<RegisterPage />, { route: '/register', path: '/register', endpoints, extraRoutes: <Route path="/events" element={<p>events home</p>} /> });

    await fill();

    expect(endpoints.register).toHaveBeenCalledWith({ name: 'Mani', email: 'mani@test.dev', password: 'secret123' });
    expect(endpoints.login).toHaveBeenCalledWith({ email: 'mani@test.dev', password: 'secret123' });
    expect(await screen.findByText('events home')).toBeInTheDocument();
  });

  it('blocks a short password before calling the API', async () => {
    const endpoints = fakeEndpoints();
    renderPage(<RegisterPage />, { route: '/register', path: '/register', endpoints });
    await fill('short');
    expect(await screen.findByRole('alert')).toHaveTextContent(/at least 8 characters/i);
    expect(endpoints.register).not.toHaveBeenCalled();
  });

  it('shows EMAIL_TAKEN from the API', async () => {
    const endpoints = fakeEndpoints({ register: vi.fn().mockRejectedValue(new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists')) });
    renderPage(<RegisterPage />, { route: '/register', path: '/register', endpoints });
    await fill();
    expect(await screen.findByRole('alert')).toHaveTextContent('An account with this email already exists');
  });
});
