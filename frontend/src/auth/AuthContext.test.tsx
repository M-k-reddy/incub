import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';

const admin = { id: 'u1', name: 'Asha', email: 'asha@test.dev', role: 'ADMIN' };

function Probe() {
  const { user, token, isAdmin, signIn, signOut } = useAuth();
  return (
    <div>
      <span data-testid="user">{user?.name ?? 'anonymous'}</span>
      <span data-testid="token">{token ?? 'none'}</span>
      <span data-testid="admin">{String(isAdmin)}</span>
      <button onClick={() => signIn('jwt-1', admin)}>in</button>
      <button onClick={signOut}>out</button>
    </div>
  );
}

describe('AuthProvider', () => {
  it('starts anonymous', () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('user')).toHaveTextContent('anonymous');
    expect(screen.getByTestId('admin')).toHaveTextContent('false');
  });

  it('signs in, exposes the admin flag and persists the session', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await userEvent.click(screen.getByText('in'));
    expect(screen.getByTestId('user')).toHaveTextContent('Asha');
    expect(screen.getByTestId('admin')).toHaveTextContent('true');
    expect(JSON.parse(localStorage.getItem('encore.session')!)).toEqual({ token: 'jwt-1', user: admin });
  });

  it('restores a saved session on load', () => {
    localStorage.setItem('encore.session', JSON.stringify({ token: 'jwt-9', user: admin }));
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('token')).toHaveTextContent('jwt-9');
  });

  it('ignores a corrupt saved session', () => {
    localStorage.setItem('encore.session', '{oops');
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByTestId('user')).toHaveTextContent('anonymous');
  });

  it('signs out and clears storage', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await userEvent.click(screen.getByText('in'));
    await act(async () => userEvent.click(screen.getByText('out')));
    expect(screen.getByTestId('user')).toHaveTextContent('anonymous');
    expect(localStorage.getItem('encore.session')).toBeNull();
  });
});
