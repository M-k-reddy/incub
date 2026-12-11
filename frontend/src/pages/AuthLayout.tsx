import type { ReactNode } from 'react';

/** Split screen used by login and register: poster on the left, form on the right. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink-soft lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,107,53,0.35),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(143,191,159,0.18),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <span className="font-display text-2xl font-extrabold tracking-tight">Encore<span className="text-ember">.</span></span>
          <div>
            <p className="font-display text-6xl leading-[1.05] font-extrabold">Your seat<br />is waiting.</p>
            <p className="mt-6 max-w-sm text-muted">Concerts, conferences, matches and plays. Book in seconds, cancel any time before the curtain.</p>
          </div>
          <p className="text-xs tracking-[0.3em] text-muted uppercase">Admit one · No queue</p>
        </div>
      </aside>
      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <span className="font-display text-2xl font-extrabold lg:hidden">Encore<span className="text-ember">.</span></span>
          <h1 className="mt-6 font-display text-4xl font-extrabold lg:mt-0">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-10">{children}</div>
        </div>
      </main>
    </div>
  );
}
