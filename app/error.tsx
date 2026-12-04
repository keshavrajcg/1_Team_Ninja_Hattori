"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
      <section
        role="alert"
        className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-7 text-center shadow-sm"
      >
        <p className="text-sm font-bold uppercase tracking-wider text-red-700">
          Something went wrong
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          This page could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Please try again. If the problem continues, check the server and
          database connection.
        </p>
        {process.env.NODE_ENV === "development" && (
          <p className="mt-3 break-words text-xs text-slate-400">{error.message}</p>
        )}
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
