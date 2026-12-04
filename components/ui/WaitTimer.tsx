'use client';

import { useEffect, useState } from 'react';

export interface WaitTimerProps {
  /** ISO timestamp string (or numeric ms string) representing when the patient arrived */
  arrivedAt: string;
  /** Target maximum wait time in minutes; when reached, displays an "Overdue" state */
  target?: number;
  /** Optional extra Tailwind classes */
  className?: string;
}

/**
 * Parses an arrival timestamp string into milliseconds since epoch.
 * Supports both ISO date strings and numeric millisecond strings.
 */
function parseArrivalMs(arrivedAt: string): number {
  const numeric = Number(arrivedAt);
  if (Number.isFinite(numeric) && arrivedAt.trim() !== '') {
    return numeric;
  }
  const parsed = Date.parse(arrivedAt);
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

/**
 * Live wait-time counter that computes elapsed time from `arrivedAt` on each tick
 * (rather than counting interval ticks) so it remains accurate after a tab sleeps.
 */
export function WaitTimer({ arrivedAt, target, className = '' }: WaitTimerProps) {
  const arrivalMs = parseArrivalMs(arrivedAt);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    // Sync immediately in case arrivedAt changed, then tick every second.
    setNowMs(Date.now());
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(intervalId);
  }, [arrivalMs]);

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - arrivalMs) / 1000));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const formattedTime = `${minutes} min ${seconds} s`;

  const isOverdue = typeof target === 'number' && minutes >= target;

  return (
    <span
      role="timer"
      aria-label={`Wait time ${formattedTime}${isOverdue ? ', Overdue' : ''}`}
      className={`inline-flex items-center gap-1.5 text-sm font-medium tabular-nums ${
        isOverdue ? 'text-red-700' : 'text-slate-700'
      } ${className}`.trim()}
    >
      <span>{formattedTime}</span>
      {isOverdue && (
        <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-800 border border-red-300">
          Overdue
        </span>
      )}
    </span>
  );
}
