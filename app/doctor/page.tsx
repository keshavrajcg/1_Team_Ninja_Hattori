'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { Patient } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { ArrowRightIcon, CheckCircleIcon, StethoscopeIcon } from '@/components/ui/Icons';

type QueueResponse = {
  patients: Array<
    Patient & {
      age?: number;
      symptoms?: string[];
      waitMinutes: number;
      ratio: number;
      overdue: boolean;
    }
  >;
  nextPatientId: string | null;
  nextReason: string | null;
};
type ApiPatient = Patient & { age?: number; symptoms?: string[] };

function formatWait(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function DoctorPage() {
  const [current, setCurrent] = useState<ApiPatient | null>(null);
  const [queue, setQueue] = useState<QueueResponse | null>(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const [currentResponse, queueResponse] = await Promise.all([
        fetch('/api/doctor/current', { cache: 'no-store' }),
        fetch('/api/queue', { cache: 'no-store' }),
      ]);
      const currentData = await currentResponse.json();
      const queueData = await queueResponse.json();
      if (!currentResponse.ok) throw new Error(currentData.error || 'Could not load current patient.');
      if (!queueResponse.ok) throw new Error(queueData.error || 'Could not load waiting queue.');
      setCurrent(currentData.patient);
      if (!currentData.patient) setReason('');
      setQueue(queueData);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  async function callNext() {
    setActionLoading(true);
    setError('');
    try {
      const response = await fetch('/api/doctor/next', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not call the next patient.');
      setCurrent(data.patient);
      setReason(data.reason);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setActionLoading(false);
    }
  }

  async function markDone() {
    if (!current) return;
    setActionLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/patients/${current.id}/done`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not complete consultation.');
      setCurrent(null);
      setReason('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setActionLoading(false);
    }
  }

  const waitingCount = queue?.patients.length ?? 0;
  const overdueCount = queue?.patients.filter((patient) => patient.overdue).length ?? 0;

  return (
    <main className="min-h-[calc(100vh-120px)] bg-[var(--bg-canvas)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Doctor workspace
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Review the active consultation and call the next patient.
            </p>
          </div>
          <Link href="/queue">
            <Button variant="secondary">
              View live queue
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </Link>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/80 dark:bg-red-950/60 dark:text-red-300"
          >
            {error}{' '}
            <Link href="/demo" className="font-semibold underline">
              Open offline Command Center
            </Link>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-medium text-[var(--ink-muted)]">Waiting patients</p>
            <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[var(--ink-primary)]">
              {loading ? '—' : waitingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-medium text-[var(--ink-muted)]">In consultation</p>
            <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[var(--ink-primary)]">
              {loading ? '—' : current ? '1' : '0'}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-medium text-[var(--ink-muted)]">Overdue in queue</p>
            <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-red-700 dark:text-red-400">
              {loading ? '—' : overdueCount}
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-slate-700">
                  <StethoscopeIcon className="h-4 w-4" />
                </span>
                <h2 className="text-base font-bold text-[var(--ink-primary)]">Current patient</h2>
              </div>
              <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:border-teal-800/80 dark:bg-teal-950/70 dark:text-teal-300">
                Doctor station
              </span>
            </div>

            {loading ? (
              <div className="mt-6 animate-pulse space-y-3">
                <div className="h-8 w-1/2 rounded bg-[var(--bg-subtle)]" />
                <div className="h-4 w-1/3 rounded bg-[var(--bg-subtle)]" />
                <div className="h-24 rounded-xl bg-[var(--bg-subtle)]" />
              </div>
            ) : current ? (
              <div className="mt-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-2xl font-bold text-[var(--ink-primary)]">{current.name}</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {current.age ? `${current.age} years old · ` : ''}
                      Token <span className="font-mono">{current.id.slice(-6).toUpperCase()}</span>
                    </p>
                  </div>
                  <LevelBadge level={current.level} />
                </div>

                <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                  <p className="text-xs font-semibold text-[var(--ink-muted)]">Reported symptoms</p>
                  <p className="mt-1.5 text-sm text-[var(--ink-primary)]">
                    {current.symptoms?.length
                      ? current.symptoms.join(', ')
                      : 'No symptom details provided.'}
                  </p>
                </div>

                {reason && (
                  <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800/80 dark:bg-teal-950/50">
                    <p className="text-xs font-semibold text-teal-900 dark:text-teal-300">
                      Why this patient was selected
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-teal-950 dark:text-teal-200">{reason}</p>
                  </div>
                )}

                <Button
                  onClick={markDone}
                  disabled={actionLoading}
                  className="mt-6 w-full"
                >
                  <CheckCircleIcon className="h-4 w-4" />
                  {actionLoading ? 'Please wait…' : 'Mark consultation as done'}
                </Button>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 py-12 text-center">
                <p className="text-sm font-semibold text-[var(--ink-secondary)]">No active consultation</p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Call the next patient when you are ready.
                </p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="border-b border-[var(--border-subtle)] pb-4 text-base font-bold text-[var(--ink-primary)]">
              Next in line
            </h2>
            {queue?.patients.length ? (
              (() => {
                const next = queue.patients.find(
                  (patient) => patient.id === queue.nextPatientId,
                );
                if (!next) {
                  return <p className="mt-5 text-sm text-[var(--ink-muted)]">No patient waiting.</p>;
                }
                return (
                  <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-800/80 dark:bg-teal-950/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-teal-900 dark:text-teal-300">
                        Recommended next
                      </span>
                      <LevelBadge level={next.level} />
                    </div>
                    <p className="mt-3 text-xl font-bold text-[var(--ink-primary)]">{next.name}</p>
                    <p className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
                      Waiting {formatWait(next.waitMinutes)}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-[var(--ink-secondary)]">
                      {queue.nextReason}
                    </p>
                  </div>
                );
              })()
            ) : (
              <p className="mt-5 rounded-xl bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-muted)]">
                The waiting queue is empty.
              </p>
            )}

            <Button
              onClick={callNext}
              disabled={actionLoading || !!current || waitingCount === 0 || loading}
              className="mt-5 w-full"
            >
              {actionLoading
                ? 'Processing…'
                : current
                  ? 'Finish current consultation first'
                  : 'Call next patient'}
            </Button>
            <p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">
              The queue refreshes automatically every 5 seconds. Only one patient can be in consultation at a time.
            </p>
          </Card>
        </section>
      </div>
    </main>
  );
}
