import Link from 'next/link';
import { ArrowRightIcon, ClockIcon, StethoscopeIcon, UserPlusIcon } from '@/components/ui/Icons';

const STATIONS = [
  {
    title: 'Reception Check-In',
    description:
      'Staff enter patient name, age, and symptoms. Triage level (L1–L4) and target wait time are assigned automatically.',
    href: '/reception',
    cta: 'Open Reception',
    icon: UserPlusIcon,
  },
  {
    title: 'Waiting Room Board',
    description:
      'Displays each patient’s live ticking wait timer, urgency ratio, and overdue protection status in real time.',
    href: '/queue',
    cta: 'Open Live Queue',
    icon: ClockIcon,
  },
  {
    title: 'Doctor Station',
    description:
      'Shows the active consultation, recommends who should be seen next, and explains the exact reason why.',
    href: '/doctor',
    cta: 'Open Doctor View',
    icon: StethoscopeIcon,
  },
];

export function Features() {
  return (
    <section
      id="stations"
      className="bg-[var(--bg-surface)] px-4 py-16 transition-colors duration-200 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
              Three stations, or one unified Command Center
            </h2>
            <p className="mt-3 text-base leading-7 text-[var(--ink-secondary)]">
              Run each clinic role on its own screen, or launch the single-screen
              Command Center to test walk-ins, time jumps, and doctor calls together.
            </p>
          </div>
          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            Launch Command Center
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STATIONS.map((station) => {
            const Icon = station.icon;
            return (
              <Link
                key={station.href}
                href={station.href}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-teal-300 hover:bg-[var(--bg-surface)] dark:hover:border-teal-700"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-teal-700 dark:text-teal-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[var(--ink-primary)]">
                    {station.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">
                    {station.description}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 group-hover:text-teal-800 dark:text-teal-400 dark:group-hover:text-teal-300">
                  {station.cta}
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
