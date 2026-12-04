import type { Level } from './types';

/**
 * Tailwind CSS class sets for each triage level badge.
 * Uses fixed colour maps (L1 crimson, L2 amber, L3 sky, L4 emerald)
 * with explicit background, text, and border classes for WCAG AA contrast.
 */
export interface LevelColorClasses {
  bg: string;
  text: string;
  border: string;
  bar: string;
  badge: string;
}

export const LEVEL_COLORS: Record<Level, LevelColorClasses> = {
  1: {
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-200',
    bar: 'bg-red-600',
    badge: 'bg-red-50 text-red-800 border-red-200',
  },
  2: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  3: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    bar: 'bg-sky-600',
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  4: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    bar: 'bg-emerald-600',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};
