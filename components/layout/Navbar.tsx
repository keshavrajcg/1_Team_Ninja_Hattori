'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PulseIcon } from '@/components/ui/Icons';
import ThemeToggle from '@/components/layout/ThemeToggle';

const links = [
  { href: '/demo', label: 'Command Center' },
  { href: '/reception', label: 'Reception' },
  { href: '/queue', label: 'Live Queue' },
  { href: '/doctor', label: 'Doctor' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE5E8] bg-white/95 backdrop-blur-sm transition-colors duration-200 dark:border-slate-800 dark:bg-[#111921]/95">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          aria-label="TriageQ home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
            <PulseIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Triage<span className="text-teal-700 dark:text-teal-400">Q</span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400 ${
                  isActive
                    ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
