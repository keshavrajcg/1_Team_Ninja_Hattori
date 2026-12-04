'use client';

import { useEffect, useState } from 'react';
import { ClockIcon } from '@/components/ui/Icons';

export interface WaitTimerProps {
  /** ISO timestamp string (or numeric ms string) representing when the patient arrived */
  arrivedAt: string;
  /** Target maximum wait time in minutes; when reached, displays an "Overdue" state */
  target?: number;
  /** Optional extra Tailwind classes */
  className?: string;
}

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
 * so it remains accurate even if the browser tab sleeps.
 */
export function WaitTimer({ arrivedAt, target, className = '' }: WaitTimerProps) {
  const arrivalMs = parseArrivalMs(arrivedAt);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(intervalId);
  }, [arrivalMs]);

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - arrivalMs) / 1000));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');
  const formattedTime = `${minutes}m ${paddedSeconds}s`;

  const isOverdue = typeof target === 'number' && minutes >= target;

  return (
    <span
      role="timer"
      aria-label={`Wait time ${minutes} minutes ${seconds} seconds${isOverdue ? ', Overdue' : ''}`}
      className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
        isOverdue ? 'text-red-700 dark:text-red-400' : 'text-[var(--ink-secondary)]'
      } ${className}`.trim()}
    >
      <ClockIcon className="h-3.5 w-3.5 shrink-0" />
      <span>{formattedTime}</span>
      {isOverdue && (
        <span className="rounded-md border border-red-200 bg-red-50 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-red-800 dark:border-red-800/80 dark:bg-red-950/70 dark:text-red-300">
          Overdue
        </span>
      )}
    </span>
  );
}
