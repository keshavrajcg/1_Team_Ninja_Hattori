'use client';

import { useState } from 'react';
import { LEVEL_LABELS, LEVEL_TARGETS, type Level } from '@/lib/types';
import { LevelBadge } from '@/components/ui/LevelBadge';

const LEVELS: { level: Level; examples: string; rule: string }[] = [
  {
    level: 1,
    examples: 'Chest pain, severe breathlessness, unconscious, heavy bleeding',
    rule: 'Seen immediately before all non-critical cases.',
  },
  {
    level: 2,
    examples: 'High fever, acute fracture, severe persistent pain',
    rule: 'Target wait under 10 minutes.',
  },
  {
    level: 3,
    examples: 'Repeated vomiting, persistent cough, moderate infection',
    rule: 'Target wait under 30 minutes.',
  },
  {
    level: 4,
    examples: 'Mild cold, sore throat, minor headache, routine checkup',
    rule: 'Target wait under 60 minutes.',
  },
];

export function HowItWorks() {
  const [simulatedClock, setSimulatedClock] = useState(35);

  // Compare an L4 patient who arrived at t=0 vs an L2 patient who arrived 30 min later
  const mildWait = simulatedClock;
  const urgentWait = Math.max(0, simulatedClock - 30);

  const mildRatio = mildWait / 60;
  const urgentRatio = urgentWait / 10;
  const mildWins = mildRatio >= urgentRatio;

  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-16 transition-colors duration-200 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
            How the decision engine works
          </h2>
          <p className="mt-3 text-base leading-7 text-[var(--ink-secondary)]">
            Every walk-in patient receives a clinical triage level (L1–L4) based on symptoms.
            Instead of pure first-come-first-served or strict severity-only, TriageQ balances both.
          </p>
        </div>

        {/* 4 triage levels */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map(({ level, examples, rule }) => {
            const target = LEVEL_TARGETS[level];
            const label = LEVEL_LABELS[level];

            return (
              <div
                key={level}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <LevelBadge level={level} />
                    <span className="font-mono text-xs font-semibold text-[var(--ink-muted)]">
                      {target === 0 ? '0m SLA' : `${target}m SLA`}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--ink-primary)]">
                    L{level} · {label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--ink-secondary)]">{rule}</p>
                </div>

                <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs leading-5 text-[var(--ink-muted)]">
                  <span className="font-semibold text-[var(--ink-secondary)]">Examples: </span>
                  {examples}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive Urgency Ratio Simulator */}
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)] sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <h3 className="text-xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
                Why nobody is left waiting forever
              </h3>
              <p className="mt-3 text-sm leading-6 text-[var(--ink-secondary)] sm:text-base">
                For Levels 2–4, priority is ranked by{' '}
                <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-sm font-semibold text-[var(--ink-primary)]">
                  Urgency Ratio = Minutes Waited ÷ Target Wait
                </code>
                . Once a patient&apos;s ratio hits <span className="font-semibold text-red-700 dark:text-red-400">1.00×</span>,
                they are marked <span className="font-semibold text-red-700 dark:text-red-400">Overdue</span> and
                automatically overtake newly arriving non-critical cases.
              </p>

              <div className="mt-6">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="clock-slider" className="font-semibold text-[var(--ink-primary)]">
                    Clinic clock elapsed
                  </label>
                  <span className="font-mono font-bold tabular-nums text-teal-700 dark:text-teal-400">
                    {simulatedClock} min
                  </span>
                </div>
                <input
                  id="clock-slider"
                  type="range"
                  min={0}
                  max={75}
                  value={simulatedClock}
                  onChange={(e) => setSimulatedClock(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-teal-700 dark:accent-teal-400"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-[var(--ink-muted)]">
                  <span>0m</span>
                  <span>30m (L2 arrives)</span>
                  <span>60m (L4 overdue)</span>
                  <span>75m</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors duration-200 sm:p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
                <span>Live comparison</span>
                <span className="text-teal-700 dark:text-teal-400">
                  Seen first: {mildWins ? 'Ananya (L4 Mild)' : 'Priya (L2 Urgent)'}
                </span>
              </div>

              <div className={`rounded-xl border bg-[var(--bg-surface)] p-3.5 transition-colors duration-200 ${mildWins ? 'border-teal-300 ring-1 ring-teal-200 dark:border-teal-700 dark:ring-teal-800/70' : 'border-[var(--border-subtle)]'}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LevelBadge level={4} />
                    <span className="text-sm font-bold text-[var(--ink-primary)]">Ananya (Mild cold)</span>
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums text-[var(--ink-primary)]">
                    {mildRatio.toFixed(2)}×
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-xs text-[var(--ink-muted)]">
                  Waited {mildWait}m ÷ 60m target {mildRatio >= 1 ? '· OVERDUE' : ''}
                </p>
              </div>

              <div className={`rounded-xl border bg-[var(--bg-surface)] p-3.5 transition-colors duration-200 ${!mildWins ? 'border-teal-300 ring-1 ring-teal-200 dark:border-teal-700 dark:ring-teal-800/70' : 'border-[var(--border-subtle)]'}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LevelBadge level={2} />
                    <span className="text-sm font-bold text-[var(--ink-primary)]">Priya (High fever, arrived at 30m)</span>
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums text-[var(--ink-primary)]">
                    {urgentRatio.toFixed(2)}×
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-xs text-[var(--ink-muted)]">
                  Waited {urgentWait}m ÷ 10m target {urgentRatio >= 1 ? '· OVERDUE' : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
