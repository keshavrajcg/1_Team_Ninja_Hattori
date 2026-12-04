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
    bg: 'bg-red-50 dark:bg-red-950/60',
    text: 'text-red-800 dark:text-red-300',
    border: 'border-red-200 dark:border-red-800/70',
    bar: 'bg-red-600 dark:bg-red-500',
    badge: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800/80',
  },
  2: {
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    text: 'text-amber-800 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800/70',
    bar: 'bg-amber-500 dark:bg-amber-400',
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/80',
  },
  3: {
    bg: 'bg-sky-50 dark:bg-sky-950/60',
    text: 'text-sky-800 dark:text-sky-300',
    border: 'border-sky-200 dark:border-sky-800/70',
    bar: 'bg-sky-600 dark:bg-sky-500',
    badge: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/80',
  },
  4: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    text: 'text-emerald-800 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    bar: 'bg-emerald-600 dark:bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/80',
  },
};
