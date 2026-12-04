'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { LEVEL_TARGETS, type Patient } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { WaitTimer } from '@/components/ui/WaitTimer';
import { AlertTriangleIcon, ArrowRightIcon, ClockIcon } from '@/components/ui/Icons';

type QueuePatient = Patient & {
  age?: number;
  symptoms?: string[];
  waitMinutes: number;
  ratio: number;
  overdue: boolean;
};

type QueueResponse = {
  patients: QueuePatient[];
  nextPatientId: string | null;
  nextReason: string | null;
};

export default function QueuePage() {
  const [data, setData] = useState<QueueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    try {
      const res = await fetch('/api/queue', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to load queue.');
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
    const timer = window.setInterval(() => void loadQueue(), 5000);
    return () => window.clearInterval(timer);
  }, [loadQueue]);

  const patients = data?.patients ?? [];
  const overdueCount = patients.filter((p) => p.overdue).length;

  return (
    <main className="min-h-[calc(100vh-120px)] bg-[var(--bg-canvas)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Live waiting room
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Transparent queue order with live waiting times and overdue protection.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/reception">
              <Button variant="secondary">Check in patient</Button>
            </Link>
            <Link href="/doctor">
              <Button>
                Doctor station
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/80 dark:bg-red-950/60 dark:text-red-300"
          >
            {error}{' '}
            <Link href="/demo" className="font-semibold underline">
              Try the offline Command Center instead
            </Link>
            .
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-medium text-[var(--ink-muted)]">Patients waiting</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
              {loading ? '—' : patients.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-medium text-[var(--ink-muted)]">Overdue</p>
            <p
              className={`mt-1 flex items-center gap-1.5 font-mono text-2xl font-bold tabular-nums ${
                overdueCount > 0 ? 'text-red-700 dark:text-red-400' : 'text-[var(--ink-primary)]'
              }`}
            >
              {overdueCount > 0 && <AlertTriangleIcon className="h-5 w-5" />}
              {loading ? '—' : overdueCount}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/80 dark:bg-teal-950/50 sm:col-span-1">
            <p className="text-xs font-semibold text-teal-900 dark:text-teal-300">Next decision</p>
            <p className="mt-1 text-xs leading-5 text-teal-950 dark:text-teal-200">
              {data?.nextReason ?? 'Waiting for patients to check in.'}
            </p>
          </div>
        </div>

        <Card>
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <h2 className="text-base font-bold text-[var(--ink-primary)]">Queue order</h2>
            </div>
            <span className="text-xs text-[var(--ink-muted)]">Auto-refreshes every 5s</span>
          </div>

          {loading ? (
            <div className="mt-6 space-y-3">
              <div className="h-16 animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
              <div className="h-16 animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
            </div>
          ) : patients.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-8 text-center">
              <p className="text-sm font-semibold text-[var(--ink-secondary)]">No patients waiting</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Check in a patient from Reception or test the full flow in the Command Center.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {patients.map((patient) => {
                const isNext = patient.id === data?.nextPatientId;
                const target = LEVEL_TARGETS[patient.level];
                const pct =
                  patient.level === 1
                    ? 100
                    : Math.min(100, Math.round(patient.ratio * 100));

                return (
                  <div
                    key={patient.id}
                    className={`rounded-xl border p-4 transition-colors duration-150 ${
                      isNext
                        ? 'border-teal-300 bg-teal-50/40 dark:border-teal-700 dark:bg-teal-950/35'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[var(--ink-primary)]">{patient.name}</p>
                          {isNext && (
                            <span className="rounded-md bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-900/70 dark:text-teal-300">
                              Recommended next
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                          {patient.symptoms?.length
                            ? patient.symptoms.join(', ')
                            : 'General checkup'}
                        </p>
                      </div>
                      <LevelBadge level={patient.level} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <WaitTimer
                        arrivedAt={String(patient.arrivedAt)}
                        target={target}
                      />
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ink-secondary)]">
                        {patient.level === 1
                          ? 'Immediate'
                          : `${patient.ratio.toFixed(2)}× of ${target}m target`}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className={`h-full rounded-full ${
                          patient.overdue || patient.level === 1
                            ? 'bg-red-600 dark:bg-red-500'
                            : 'bg-teal-600 dark:bg-teal-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
