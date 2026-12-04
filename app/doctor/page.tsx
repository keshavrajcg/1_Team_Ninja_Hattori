"use client";

import { useCallback, useEffect, useState } from "react";
import type { Patient } from "@/lib/types";
import { LEVEL_LABELS } from "@/lib/types";

type QueueResponse = {
  patients: Array<Patient & { age?: number; symptoms?: string[]; waitMinutes: number; ratio: number; overdue: boolean }>;
  nextPatientId: string | null;
  nextReason: string | null;
};
type ApiPatient = Patient & { age?: number; symptoms?: string[] };

const levelStyles: Record<Patient["level"], string> = {
  1: "border-red-200 bg-red-50 text-red-700",
  2: "border-orange-200 bg-orange-50 text-orange-700",
  3: "border-amber-200 bg-amber-50 text-amber-800",
  4: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function formatWait(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function DoctorPage() {
  const [current, setCurrent] = useState<ApiPatient | null>(null);
  const [queue, setQueue] = useState<QueueResponse | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [currentResponse, queueResponse] = await Promise.all([
        fetch("/api/doctor/current", { cache: "no-store" }),
        fetch("/api/queue", { cache: "no-store" }),
      ]);
      const currentData = await currentResponse.json();
      const queueData = await queueResponse.json();
      if (!currentResponse.ok) throw new Error(currentData.error || "Could not load current patient.");
      if (!queueResponse.ok) throw new Error(queueData.error || "Could not load waiting queue.");
      setCurrent(currentData.patient);
      if (!currentData.patient) setReason("");
      setQueue(queueData);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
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
    setError("");
    try {
      const response = await fetch("/api/doctor/next", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not call the next patient.");
      setCurrent(data.patient);
      setReason(data.reason);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActionLoading(false);
    }
  }

  async function markDone() {
    if (!current) return;
    setActionLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/patients/${current.id}/done`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not complete consultation.");
      setCurrent(null);
      setReason("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActionLoading(false);
    }
  }

  const waitingCount = queue?.patients.length ?? 0;
  const overdueCount = queue?.patients.filter((patient) => patient.overdue).length ?? 0;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">TriageQ · Doctor workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Doctor dashboard</h1>
            <p className="mt-2 text-slate-500">Review the active consultation and call the next patient.</p>
          </div>
          <a href="/queue" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:border-teal-300 hover:text-teal-700">
            View live queue →
          </a>
        </header>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Waiting patients</p>
            <p className="mt-2 text-3xl font-bold">{loading ? "—" : waitingCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Currently in consultation</p>
            <p className="mt-2 text-3xl font-bold">{loading ? "—" : current ? "1" : "0"}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Overdue in queue</p>
            <p className="mt-2 text-3xl font-bold text-rose-600">{loading ? "—" : overdueCount}</p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Current patient</h2>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">Doctor station</span>
            </div>

            {loading ? (
              <div className="mt-8 animate-pulse space-y-3"><div className="h-8 w-1/2 rounded bg-slate-100" /><div className="h-4 w-1/3 rounded bg-slate-100" /><div className="h-24 rounded-xl bg-slate-100" /></div>
            ) : current ? (
              <div className="mt-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-3xl font-bold">{current.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{current.age ? `${current.age} years old · ` : ""}Token {current.id.slice(-6).toUpperCase()}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${levelStyles[current.level]}`}>L{current.level} · {LEVEL_LABELS[current.level]}</span>
                </div>
                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Reported symptoms</p>
                  <p className="mt-2 text-sm text-slate-700">{current.symptoms?.length ? current.symptoms.join(", ") : "No symptom details provided."}</p>
                </div>
                {reason && (
                  <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-800">Why this patient was selected</p>
                    <p className="mt-2 text-sm leading-6 text-teal-950">{reason}</p>
                  </div>
                )}
                <button onClick={markDone} disabled={actionLoading} className="mt-6 w-full rounded-xl bg-teal-700 px-5 py-3.5 font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">
                  {actionLoading ? "Please wait…" : "Mark consultation as done"}
                </button>
              </div>
            ) : (
              <div className="mt-8 rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-2xl text-teal-700">＋</div>
                <h3 className="mt-4 font-semibold">No active consultation</h3>
                <p className="mt-1 text-sm text-slate-500">Call the next patient when you are ready.</p>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold">Next in line</h2>
            {queue?.patients.length ? (() => {
              const next = queue.patients.find((patient) => patient.id === queue.nextPatientId);
              if (!next) return <p className="mt-5 text-sm text-slate-500">No patient waiting.</p>;
              return (
                <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-800">Recommended next</span>
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${levelStyles[next.level]}`}>L{next.level}</span>
                  </div>
                  <p className="mt-3 text-xl font-bold">{next.name}</p>
                  <p className="mt-1 text-sm text-slate-500">Waiting {formatWait(next.waitMinutes)}</p>
                  <p className="mt-4 text-sm leading-6 text-slate-700">{queue.nextReason}</p>
                </div>
              );
            })() : <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">The waiting queue is empty.</p>}

            <button onClick={callNext} disabled={actionLoading || !!current || waitingCount === 0 || loading} className="mt-5 w-full rounded-xl bg-slate-900 px-5 py-3.5 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40">
              {actionLoading ? "Processing…" : current ? "Finish current consultation first" : "Call next patient"}
            </button>
            <p className="mt-3 text-xs leading-5 text-slate-400">The queue refreshes automatically every 5 seconds. Only one patient can be in consultation at a time.</p>
          </aside>
        </section>

        <p className="mt-8 text-center text-xs leading-5 text-slate-400">TriageQ is a demonstration decision-support tool. Clinical urgency must be confirmed by qualified medical staff.</p>
      </div>
    </main>
  );
}
