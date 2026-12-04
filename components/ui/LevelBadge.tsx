import type { Level } from '../../lib/types';
import { LEVEL_LABELS } from '../../lib/types';
import { LEVEL_COLORS } from '../../lib/theme';

export interface LevelBadgeProps {
  /** Triage urgency level (1 = Critical, 2 = Urgent, 3 = Semi-urgent, 4 = Mild) */
  level: Level;
  /** Optional extra Tailwind classes */
  className?: string;
}

/**
 * Displays a triage level badge with both colour and explicit text ("L1 Critical")
 * so urgency meaning never relies on colour alone.
 */
export function LevelBadge({ level, className = '' }: LevelBadgeProps) {
  const label = LEVEL_LABELS[level];
  const colors = LEVEL_COLORS[level];
  const displayText = `L${level} ${label}`;

  return (
    <span
      aria-label={`Triage level ${displayText}`}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap ${colors.badge} ${className}`.trim()}
    >
      {displayText}
    </span>
  );
}
