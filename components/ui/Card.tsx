import type { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Crisp clinical card using a single 1px border elevation system.
 */
export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)] sm:p-6 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
