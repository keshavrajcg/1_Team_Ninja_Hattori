import type { Level } from './types';

/**
 * Tailwind CSS class sets for each triage level badge.
 * Uses fixed colour maps (L1 red, L2 orange, L3 yellow, L4 green)
 * with explicit background, text, and border classes for high contrast.
 */
export interface LevelColorClasses {
  bg: string;
  text: string;
  border: string;
  /** Combined utility string for convenience */
  badge: string;
}

export const LEVEL_COLORS: Record<Level, LevelColorClasses> = {
  1: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-300',
    badge: 'bg-red-100 text-red-800 border-red-300',
  },
  2: {
    bg: 'bg-orange-100',
    text: 'text-orange-800',
    border: 'border-orange-300',
    badge: 'bg-orange-100 text-orange-800 border-orange-300',
  },
  3: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-300',
    badge: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  },
  4: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-300',
    badge: 'bg-green-100 text-green-800 border-green-300',
  },
};
