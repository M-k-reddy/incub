import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

/** Small, shared presentational primitives so pages stay about behaviour. */

export function Field({ label, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">{label}</span>
      <input
        id={id}
        className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-cream placeholder:text-muted/60 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/30"
        {...props}
      />
    </label>
  );
}

export function SelectField({ label, id, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; id: string; children: ReactNode }) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">{label}</span>
      <select
        id={id}
        className="w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-cream outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/30"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

type Variant = 'primary' | 'ghost' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'bg-ember text-ink hover:bg-ember-deep disabled:bg-ink-line disabled:text-muted',
  ghost: 'border border-ink-line text-cream hover:border-cream/40 disabled:text-muted',
  danger: 'border border-red-400/40 text-red-300 hover:bg-red-400/10 disabled:text-muted',
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
      {children}
    </p>
  );
}

export function SuccessNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage">
      {children}
    </p>
  );
}
