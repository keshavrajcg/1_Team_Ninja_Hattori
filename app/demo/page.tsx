'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  LEVEL_TARGETS,
  type Level,
  type Patient,
} from '@/lib/types';
import { getWaitDetails } from '@/lib/priority';
import { addPatient, callNext, getPatients, markDone } from '@/lib/storage';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { WaitTimer } from '@/components/ui/WaitTimer';

interface SymptomOption {
  id: string;
  label: string;
  level: Level;
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  // L1: Critical
  { id: 'chest_pain', label: 'Chest pain', level: 1 },
  { id: 'severe_breathlessness', label: 'Severe breathlessness', level: 1 },
  { id: 'unconscious', label: 'Unconscious', level: 1 },
  { id: 'heavy_bleeding', label: 'Heavy bleeding', level: 1 },
  // L2: Urgent
  { id: 'high_fever', label: 'High fever', level: 2 },
  { id: 'fracture', label: 'Fracture', level: 2 },
  // L3: Semi-urgent
  { id: 'vomiting', label: 'Vomiting', level: 3 },
  { id: 'persistent_cough', label: 'Persistent cough', level: 3 },
  // L4: Mild
  { id: 'cold', label: 'Cold', level: 4 },
  { id: 'sore_throat', label: 'Sore throat', level: 4 },
  { id: 'mild_headache', label: 'Mild headache', level: 4 },
];

const DEMO_PATIENTS: Array<{
  name: string;
  age: number;
  symptoms: string;
  level: Level;
}> = [
  { name: 'Aarav Mehta', age: 58, symptoms: 'Chest pain', level: 1 },
  { name: 'Priya Nair', age: 34, symptoms: 'High fever', level: 2 },
  { name: 'Rohan Das', age: 19, symptoms: 'Fracture', level: 2 },
  { name: 'Sneha Kulkarni', age: 27, symptoms: 'Vomiting, Persistent cough', level: 3 },
  { name: 'Vikram Rao', age: 45, symptoms: 'Persistent cough', level: 3 },
  { name: 'Ananya Sen', age: 22, symptoms: 'Cold, Sore throat', level: 4 },
];

const LEVEL_BORDER_ACCENT: Record<Level, string> = {
  1: 'border-l-4 border-l-red-500',
  2: 'border-l-4 border-l-amber-500',
  3: 'border-l-4 border-l-sky-500',
  4: 'border-l-4 border-l-emerald-500',
};

/** Normalizes arrivedAt (ISO string or numeric ms) to epoch milliseconds for priority math. */
function toArrivalMs(arrivedAt: Patient['arrivedAt']): number {
  if (typeof arrivedAt === 'number') return arrivedAt;
  const parsed = Date.parse(String(arrivedAt));
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

export default function DemoPage() {
  // Reception form state
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  // Clinic queue & doctor state
  const [patients, setPatients] = useState<Patient[]>([]);
  const [now, setNow] = useState<number>(0);
  const [callReason, setCallReason] = useState<string | null>(null);

  const refreshPatients = useCallback(() => {
    setPatients(getPatients());
    setNow(Date.now());
  }, []);

  // Initial load + 5-second polling from localStorage
  useEffect(() => {
    refreshPatients();
    const intervalId = setInterval(refreshPatients, 5000);
    return () => clearInterval(intervalId);
  }, [refreshPatients]);

  // Most severe selected symptom (lowest level number), defaulting to L4
  const computedLevel: Level = useMemo(() => {
    if (selectedSymptoms.length === 0) return 4;
    return selectedSymptoms.reduce<Level>((mostSevere, id) => {
      const found = SYMPTOM_OPTIONS.find((s) => s.id === id);
      if (!found) return mostSevere;
      return found.level < mostSevere ? found.level : mostSevere;
    }, 4);
  }, [selectedSymptoms]);

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleAddPatient = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedAge = Number.parseInt(age, 10);
    if (!trimmedName || Number.isNaN(parsedAge) || parsedAge < 0) return;

    const symptomLabels = SYMPTOM_OPTIONS.filter((s) =>
      selectedSymptoms.includes(s.id),
    ).map((s) => s.label);

    addPatient({
      name: trimmedName,
      age: parsedAge,
      symptoms: symptomLabels.length > 0 ? symptomLabels.join(', ') : 'General checkup',
      level: computedLevel,
    });

    setName('');
    setAge('');
    setSelectedSymptoms([]);
    refreshPatients();
  };

  const handleLoadDemo = () => {
    for (const demo of DEMO_PATIENTS) {
      addPatient(demo);
    }
    refreshPatients();
  };

  // Waiting patients sorted by priority: L1 first, then highest urgencyRatio, then earliest arrival
  const sortedWaiting = useMemo(() => {
    return patients
      .filter((p) => p.status === 'waiting')
      .map((p) => ({
        ...p,
        _arrivedMs: toArrivalMs(p.arrivedAt),
      }))
      .sort((a, b) => {
        const aCritical = a.level === 1;
        const bCritical = b.level === 1;
        if (aCritical !== bCritical) return aCritical ? -1 : 1;
        if (aCritical && bCritical) return a._arrivedMs - b._arrivedMs;

        const aPatient: Patient = { ...a, arrivedAt: a._arrivedMs };
        const bPatient: Patient = { ...b, arrivedAt: b._arrivedMs };
        const ratioDiff =
          getWaitDetails(bPatient, now).ratio - getWaitDetails(aPatient, now).ratio;
        if (ratioDiff !== 0) return ratioDiff;

        return a._arrivedMs - b._arrivedMs;
      });
  }, [patients, now]);

  const overdueCount = useMemo(() => {
    return sortedWaiting.filter(
      (p) => getWaitDetails({ ...p, arrivedAt: p._arrivedMs }, now).overdue,
    ).length;
  }, [sortedWaiting, now]);

  const criticalCount = useMemo(() => {
    return sortedWaiting.filter((p) => p.level === 1 || p.level === 2).length;
  }, [sortedWaiting]);

  // Current patient being seen by the doctor
  const currentPatient = useMemo(() => {
    return patients.find(
      (p) => (p.status as string) === 'in_consultation' || p.status === 'in_progress',
    );
  }, [patients]);

  const handleCallNext = () => {
    const result = callNext();
    if (result) {
      setCallReason(result.reason);
    } else {
      setCallReason('No waiting patients in the queue.');
    }
    refreshPatients();
  };

  const handleMarkDone = () => {
    if (!currentPatient) return;
    markDone(currentPatient.id);
    setCallReason(null);
    refreshPatients();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-teal-50/40 to-sky-100/50 text-slate-900">
      {/* Custom CSS animations for desktop clinical dashboard */}
      <style>{`
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.99);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes pulseRing {
          0% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.45);
          }
          70% {
            box-shadow: 0 0 0 6px rgba(239, 68, 68, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }
        }
        .animate-card-in {
          animation: fadeSlideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-critical-ring {
          animation: pulseRing 2s infinite;
        }
      `}</style>

      {/* Top Desktop App Bar */}
      <nav className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 text-sm font-bold text-white shadow-sm">
              TQ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  TriageQ Command Center
                </h1>
                <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Queue
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Single-doctor clinic · Urgency-first triage &amp; wait-time protection
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
              Decision support only — not medical advice
            </span>
            <Button
              variant="secondary"
              onClick={handleLoadDemo}
              className="border-teal-200 bg-teal-50/80 text-teal-900 transition-transform hover:-translate-y-0.5 hover:bg-teal-100"
            >
              + Load demo patients
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Desktop Workspace */}
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* KPI Summary Row */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Waiting Room
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {sortedWaiting.length}
              </p>
              <span className="text-xs font-medium text-slate-500">
                {sortedWaiting.length === 1 ? 'patient' : 'patients'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Critical / Urgent (L1–L2)
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <p className="text-2xl font-bold tabular-nums text-amber-600">
                {criticalCount}
              </p>
              <span className="text-xs font-medium text-slate-500">high priority</span>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              overdueCount > 0
                ? 'border-red-200 bg-red-50/70'
                : 'border-slate-200/80 bg-white'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overdue (&ge;100% SLA)
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <p
                className={`flex items-center gap-2 text-2xl font-bold tabular-nums ${
                  overdueCount > 0 ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {overdueCount > 0 && (
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-critical-ring" />
                )}
                {overdueCount}
              </p>
              <span className="text-xs font-medium text-slate-500">auto-escalated</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Doctor Consultation
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <p className="truncate text-lg font-bold text-teal-700">
                {currentPatient ? currentPatient.name : 'Available'}
              </p>
              <span className="text-xs font-medium text-slate-500">
                {currentPatient ? 'Active' : 'Ready'}
              </span>
            </div>
          </div>
        </section>

        {/* 3-Column Desktop Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 1. Reception (4 cols on desktop) */}
          <Card className="rounded-2xl border-slate-200/80 shadow-sm lg:col-span-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">1. Reception</h2>
                <p className="text-xs text-slate-500">
                  Walk-in intake &amp; live symptom triage
                </p>
              </div>
              <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                Check-in
              </span>
            </div>

            <form onSubmit={handleAddPatient} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="patient-name"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    Patient name
                  </label>
                  <input
                    id="patient-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Asha Sharma"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm transition-all focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="patient-age"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    Age
                  </label>
                  <input
                    id="patient-age"
                    type="number"
                    min={0}
                    max={120}
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="42"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm transition-all focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Symptom checklist
                </span>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                  {SYMPTOM_OPTIONS.map((symptom) => {
                    const checked = selectedSymptoms.includes(symptom.id);
                    return (
                      <label
                        key={symptom.id}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition-all duration-150 ${
                          checked
                            ? 'border-teal-500 bg-teal-50/80 text-teal-950 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSymptom(symptom.id)}
                            className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                          />
                          <span className="font-medium">{symptom.label}</span>
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                            symptom.level === 1
                              ? 'bg-red-100 text-red-700'
                              : symptom.level === 2
                                ? 'bg-amber-100 text-amber-800'
                                : symptom.level === 3
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          L{symptom.level}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <span className="text-sm font-medium text-slate-700">Assigned Triage:</span>
                <LevelBadge level={computedLevel} />
              </div>

              <Button
                type="submit"
                className="w-full bg-teal-600 transition-transform hover:-translate-y-0.5 hover:bg-teal-700 focus-visible:ring-teal-600"
              >
                Add to waiting room
              </Button>
            </form>
          </Card>

          {/* 2. Live Queue (5 cols on desktop) */}
          <Card className="rounded-2xl border-slate-200/80 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">2. Live Queue</h2>
                <p className="text-xs text-slate-500">
                  L1 critical first, then highest urgency ratio · Refreshes every 5s
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {sortedWaiting.length} waiting
              </span>
            </div>

            {sortedWaiting.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-10 text-center">
                <p className="text-sm font-semibold text-slate-600">Waiting room is clear</p>
                <p className="mt-1 text-xs text-slate-400">
                  Register a patient on the left or click &ldquo;+ Load demo patients&rdquo; above.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {sortedWaiting.map((patient, index) => {
                  const details = getWaitDetails(
                    { ...patient, arrivedAt: patient._arrivedMs },
                    now,
                  );
                  const ratio = details.ratio;
                  const isOverdue = details.overdue;
                  const isNext = index === 0;
                  const progressPct = Math.min(100, Math.round(ratio * 100));

                  return (
                    <li
                      key={patient.id}
                      style={{ animationDelay: `${index * 40}ms` }}
                      className={`animate-card-in rounded-xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        LEVEL_BORDER_ACCENT[patient.level]
                      } ${
                        isNext
                          ? 'border-teal-300 bg-teal-50/40 shadow-sm'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                            {index + 1}
                          </span>
                          <span className="font-semibold text-slate-900">{patient.name}</span>
                          {isNext && (
                            <span className="rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
                              Next up
                            </span>
                          )}
                        </div>
                        <LevelBadge level={patient.level} />
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <WaitTimer
                          arrivedAt={String(patient.arrivedAt)}
                          target={LEVEL_TARGETS[patient.level]}
                        />
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-critical-ring" />
                            Overdue
                          </span>
                        )}
                      </div>

                      {/* Wait-time SLA progress bar for L2-L4 */}
                      {patient.level !== 1 && (
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isOverdue
                                ? 'bg-red-500'
                                : progressPct >= 75
                                  ? 'bg-amber-500'
                                  : 'bg-teal-500'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* 3. Doctor (3 cols on desktop) */}
          <Card className="rounded-2xl border-slate-200/80 shadow-sm lg:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">3. Doctor</h2>
                <p className="text-xs text-slate-500">Consultation room</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  currentPatient
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {currentPatient ? 'In Consultation' : 'Ready'}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <Button
                onClick={handleCallNext}
                disabled={sortedWaiting.length === 0 || Boolean(currentPatient)}
                className="w-full bg-teal-600 transition-transform hover:-translate-y-0.5 hover:bg-teal-700 focus-visible:ring-teal-600"
              >
                Call next patient
              </Button>

              {callReason && (
                <div className="animate-card-in rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-teal-950">
                  <span className="font-semibold">Why selected: </span>
                  {callReason}
                </div>
              )}

              {currentPatient ? (
                <div className="animate-card-in space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Current patient
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-slate-900">
                        {currentPatient.name}
                      </p>
                    </div>
                    <LevelBadge level={currentPatient.level} />
                  </div>

                  <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
                    <WaitTimer
                      arrivedAt={String(currentPatient.arrivedAt)}
                      target={LEVEL_TARGETS[currentPatient.level]}
                    />
                  </div>

                  <Button
                    variant="secondary"
                    onClick={handleMarkDone}
                    className="w-full transition-transform hover:-translate-y-0.5"
                  >
                    Mark consultation done
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-600">
                    No patient in consultation
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Click &ldquo;Call next patient&rdquo; to bring in the highest-priority person.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
