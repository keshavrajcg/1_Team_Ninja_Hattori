import Link from "next/link";
import { Button } from "@/components/ui/Button";

const FEATURES = [
  {
    title: "Live Waiting Timers",
    description:
      "Every patient card ticks up in real time from their arrival timestamp, staying accurate even if a browser tab sleeps.",
    tag: "Real-Time",
  },
  {
    title: "Overdue Alerts",
    description:
      "As soon as a patient's urgency ratio reaches 1.0 or higher, their card highlights in red with a clear Overdue badge.",
    tag: "Visibility",
  },
  {
    title: '"Call Next" With the Reason',
    description:
      "The queue surfaces who should be seen next and explains why—whether due to critical L1 status or the highest wait ratio.",
    tag: "Explainable",
  },
  {
    title: "Fair for Mild Cases",
    description:
      "Urgent patients go first, but L3 and L4 patients steadily gain ratio over time so routine visits are never starved.",
    tag: "Fairness",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="flex min-h-screen flex-col justify-center px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built for Clarity Under Pressure
          </h2>
          <p className="mt-4 text-base text-slate-200 sm:text-lg">
            Designed for a single-doctor clinic where both staff and patients
            deserve to know what happens next.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col justify-between rounded-xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
            >
              <div>
                <span className="inline-block rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-blue-200">
                  {feature.tag}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/queue" className="inline-flex">
            <Button className="px-6 py-3 text-base font-semibold">
              Open Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
