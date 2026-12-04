import type { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Plain, solid-background bordered card for dashboard pages (no glassmorphism).
 * Uses responsive padding for mobile and desktop viewports.
 */
export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
