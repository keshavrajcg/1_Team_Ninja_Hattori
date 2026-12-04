'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { ArrowRightIcon, ClockIcon, FastForwardIcon, StethoscopeIcon } from '@/components/ui/Icons';
import type { Level } from '@/lib/types';
import { LEVEL_TARGETS } from '@/lib/types';

interface PreviewPatient {
  id: string;
  name: string;
  symptom: string;
  level: Level;
  baseWaitMin: number;
}

const PREVIEW_PATIENTS: PreviewPatient[] = [
  { id: '1', name: 'Aarav Mehta', symptom: 'Sudden chest pain', level: 1, baseWaitMin: 1 },
  { id: '2', name: 'Priya Nair', symptom: 'High fever (103°F)', level: 2, baseWaitMin: 6 },
  { id: '3', name: 'Ananya Sen', symptom: 'Mild cold & sore throat', level: 4, baseWaitMin: 20 },
];

export function Hero() {
  const [extraMinutes, setExtraMinutes] = useState(0);

  const ranked = [...PREVIEW_PATIENTS]
    .map((p) => {
      const wait = p.baseWaitMin + extraMinutes;
      const target = LEVEL_TARGETS[p.level];
      const ratio = p.level === 1 ? 999 : wait / target;
      const overdue = p.level === 1 ? wait > 0 : ratio >= 1;
      return { ...p, wait, target, ratio, overdue };
    })
    .sort((a, b) => b.ratio - a.ratio);

  const nextUp = ranked[0];

  return (
    <section
      id="hero"
      className="border-b border-[#DCE5E8] bg-white px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="animate-tq-enter max-w-2xl">
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            One doctor. A full waiting room. Who goes next?
          </h1>

          <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
            Patients walk in with everything from a mild cold to sudden chest pain.
            TriageQ combines clinical urgency with live waiting time so critical
            patients are seen immediately—and mild cases are never left waiting forever.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/demo">
              <Button className="px-5 py-3 text-base">
                Open Command Center
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DCE5E8] bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              See how priority works
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#DCE5E8] pt-6">
            <div>
              <dt className="text-xs font-medium text-slate-500">Critical (L1)</dt>
              <dd className="mt-1 font-mono text-lg font-bold text-red-700">0m target</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Priority rule</dt>
              <dd className="mt-1 font-mono text-lg font-bold text-slate-900">Wait ÷ Target</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Protection</dt>
              <dd className="mt-1 font-mono text-lg font-bold text-teal-700">Anti-starvation</dd>
            </div>
          </dl>
        </div>

        {/* Authored interactive hero moment */}
        <div className="rounded-2xl border border-[#DCE5E8] bg-[var(--bg-canvas)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE5E8] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <StethoscopeIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Live Queue Preview</h2>
                <p className="text-xs text-slate-500">Sorted automatically by urgency ratio</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setExtraMinutes((prev) => (prev === 0 ? 45 : 0))}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100"
            >
              <FastForwardIcon className="h-3.5 w-3.5" />
              {extraMinutes === 0 ? 'Simulate +45 min wait' : 'Reset to arrival'}
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {ranked.map((patient, index) => {
              const isNext = index === 0;
              const pct = patient.level === 1 ? 100 : Math.min(100, Math.round(patient.ratio * 100));

              return (
                <div
                  key={patient.id}
                  className={`rounded-xl border bg-white p-3.5 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isNext ? 'border-teal-300 ring-1 ring-teal-200' : 'border-[#DCE5E8]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-700">
                        #{index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{patient.name}</p>
                        <p className="text-xs text-slate-500">{patient.symptom}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <LevelBadge level={patient.level} />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-slate-700">
                      <ClockIcon className="h-3.5 w-3.5 text-slate-400" />
                      {patient.wait}m waited
                      <span className="text-slate-400">/ {patient.target === 0 ? '0m' : `${patient.target}m`}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      {patient.level === 1 ? (
                        <span className="rounded-md bg-red-50 px-2 py-0.5 font-semibold text-red-800">
                          Immediate
                        </span>
                      ) : (
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            patient.overdue ? 'text-red-700' : 'text-slate-600'
                          }`}
                        >
                          {patient.ratio.toFixed(2)}× {patient.overdue ? 'Overdue' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        patient.overdue || patient.level === 1 ? 'bg-red-600' : 'bg-teal-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs leading-5 text-teal-950">
            <span className="font-semibold">Why {nextUp.name} is #1: </span>
            {nextUp.level === 1
              ? 'Level 1 Critical patients always bypass the queue for immediate care.'
              : `Highest urgency ratio (${nextUp.ratio.toFixed(2)}×) in the waiting room.`}
          </div>
        </div>
      </div>
    </section>
  );
}
