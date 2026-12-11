import type { Category } from '../api/types';

/** Display name and accent for each category, used by chips, badges and card art. */
export const CATEGORY_META: Record<Category, { label: string; glyph: string; gradient: string }> = {
  CONCERT: { label: 'Concert', glyph: '♪', gradient: 'from-ember/70 via-rose-500/40 to-transparent' },
  CONFERENCE: { label: 'Conference', glyph: '◆', gradient: 'from-sky-400/60 via-indigo-500/30 to-transparent' },
  SPORTS: { label: 'Sports', glyph: '●', gradient: 'from-sage/70 via-emerald-500/30 to-transparent' },
  THEATRE: { label: 'Theatre', glyph: '◐', gradient: 'from-amber-300/60 via-fuchsia-500/30 to-transparent' },
};
