import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApi } from '../api/ApiContext';
import { useAuth } from '../auth/AuthContext';
import { Button, ErrorNote, Field } from '../components/ui';
import { messageFor } from '../lib/errors';
import { AuthLayout } from './AuthLayout';

/** Matches MIN_PASSWORD_LENGTH on the API so the user hears about it before a round trip. */
const MIN_PASSWORD_LENGTH = 8;

export function RegisterPage() {
  const api = useApi();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    setBusy(true);
    try {
      await api.register(form);
      // Registration returns no token, so sign in right away for a one-step signup.
      const { token, user } = await api.login({ email: form.email, password: form.password });
      signIn(token, user);
      navigate('/events', { replace: true });
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="It takes ten seconds. Then pick your seats.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Field id="name" label="Name" autoComplete="name" value={form.name} onChange={update('name')} required />
        <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={update('email')} required />
        <Field id="password" label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={update('password')} required />
        <Button type="submit" className="w-full py-3" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        Already have one? <Link to="/login" className="font-semibold text-ember hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
