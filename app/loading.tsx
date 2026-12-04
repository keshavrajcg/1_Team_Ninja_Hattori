export default function Loading() {
  return (
    <main
      aria-label="Loading page"
      aria-busy="true"
      className="min-h-[70vh] bg-[var(--bg-canvas)] px-4 py-10 sm:px-8"
    >
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mb-8 h-4 w-40 rounded bg-[var(--bg-subtle)]" />
        <div className="mb-3 h-9 w-64 max-w-full rounded bg-[var(--bg-subtle)]" />
        <div className="mb-8 h-4 w-80 max-w-full rounded bg-[var(--bg-subtle)]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
          <div className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
          <div className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
        </div>
        <div className="mt-6 h-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      </div>
      <p className="sr-only">Loading TriageQ page…</p>
    </main>
  );
}
