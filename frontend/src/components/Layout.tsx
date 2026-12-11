import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 text-sm font-medium transition sm:px-4 ${isActive ? 'bg-cream text-ink' : 'text-muted hover:text-cream'}`;

/** Signed-in shell: sticky top bar with role-aware links, then the page. */
export function Layout() {
  const { user, isAdmin, signOut } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink-line bg-ink/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-3 sm:gap-2 sm:px-5 sm:py-4">
          <NavLink to="/events" className="mr-auto font-display text-2xl font-extrabold tracking-tight">
            Encore<span className="text-ember">.</span>
          </NavLink>
          <NavLink to="/events" className={linkClass}>Events</NavLink>
          <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
          {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
          <span className="ml-2 hidden text-sm text-muted sm:inline">Hi, {user?.name.split(' ')[0]}</span>
          <button onClick={signOut} className="ml-1 rounded-full border border-ink-line px-3 py-2 text-sm text-muted sm:ml-2 sm:px-4 transition hover:text-cream">
            Sign out
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-12">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-5 pb-10 text-xs text-muted">Encore · Event Ticket Booking · Incubyte TDD kata</footer>
    </div>
  );
}
