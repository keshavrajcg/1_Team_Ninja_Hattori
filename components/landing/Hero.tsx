import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section
      id="hero"
      className="flex min-h-screen flex-col items-center justify-center px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-slate-200 backdrop-blur-md">
          One-Doctor Clinic Triage
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
          TriageQ
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-slate-200 sm:text-xl">
          Fair, transparent patient queue for a one-doctor clinic
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/queue" className="inline-flex">
            <Button className="px-6 py-3 text-base font-semibold">
              Open Dashboard
            </Button>
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-base font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            How It Works
          </a>
        </div>
      </div>
    </section>
  );
}
