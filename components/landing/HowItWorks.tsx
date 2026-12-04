import { LEVEL_LABELS, LEVEL_TARGETS, type Level } from "@/lib/types";
import { LevelBadge } from "@/components/ui/LevelBadge";

const LEVELS: { level: Level; description: string; accentBorder: string }[] = [
  {
    level: 1,
    description: "Life-threatening or unstable. Seen immediately.",
    accentBorder: "border-red-400/40",
  },
  {
    level: 2,
    description: "High distress or acute pain. Seen within 10 minutes.",
    accentBorder: "border-orange-400/40",
  },
  {
    level: 3,
    description: "Needs timely care but stable. Target under 30 minutes.",
    accentBorder: "border-yellow-400/40",
  },
  {
    level: 4,
    description: "Routine or minor issue. Target under 60 minutes.",
    accentBorder: "border-green-400/40",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="flex min-h-screen flex-col justify-center px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-base text-slate-200 sm:text-lg">
            Every patient is assigned a triage level from L1 to L4, each with a
            clear colour, name, and target wait time.
          </p>
        </div>

        {/* 4 triage level cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map(({ level, description, accentBorder }) => {
            const label = LEVEL_LABELS[level];
            const target = LEVEL_TARGETS[level];

            return (
              <div
                key={level}
                className={`flex flex-col justify-between rounded-xl border bg-white/10 p-6 backdrop-blur-md ${accentBorder}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <LevelBadge level={level} />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      Target {target} min
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    L{level} {label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    {description}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3 text-xs text-slate-300">
                  Target wait:{" "}
                  <span className="font-semibold text-white">
                    {target === 0 ? "0 min (Immediate)" : `${target} min`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Urgency ratio explanation */}
        <div className="mx-auto mt-10 max-w-3xl rounded-xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-md sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            The Urgency Ratio
          </p>
          <p className="mt-2 font-mono text-lg font-semibold text-white sm:text-xl">
            ratio = minutesWaited / targetWait
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
            Divide how long a patient has waited by their level&apos;s target
            wait. A ratio of <span className="font-semibold text-white">1.0 or more</span>{" "}
            means the patient is overdue—so mild cases naturally rise in
            priority over time and nobody waits forever.
          </p>
        </div>
      </div>
    </section>
  );
}
