import type { Level, Patient } from "@/lib/types";
import { LEVEL_TARGETS } from "@/lib/types";

export interface WaitDetails {
  waitMinutes: number;
  ratio: number;
  overdue: boolean;
}

export function getWaitDetails(
  patient: Pick<Patient, "level" | "arrivedAt">,
  now = Date.now(),
): WaitDetails {
  const waitMinutes = Math.max(0, Math.floor((now - patient.arrivedAt) / 60000));
  const target = LEVEL_TARGETS[patient.level];

  // Level 1 is handled separately because its target wait is zero.
  if (patient.level === 1) {
    return { waitMinutes, ratio: 0, overdue: waitMinutes > 0 };
  }

  const ratio = waitMinutes / target;
  return { waitMinutes, ratio, overdue: ratio >= 1 };
}

export function pickNext<T extends Pick<Patient, "id" | "level" | "arrivedAt">>(
  patients: T[],
): { patient: T; reason: string } | null {
  if (patients.length === 0) return null;

  const critical = patients
    .filter((patient) => patient.level === 1)
    .sort((a, b) => a.arrivedAt - b.arrivedAt);

  if (critical.length > 0) {
    return {
      patient: critical[0],
      reason: "Level 1 is critical and must be assessed immediately. This is the earliest-arrived critical patient.",
    };
  }

  const ranked = [...patients].sort((a, b) => {
    const aRatio = getWaitDetails(a).ratio;
    const bRatio = getWaitDetails(b).ratio;

    if (bRatio !== aRatio) return bRatio - aRatio;
    if (a.level !== b.level) return a.level - b.level;
    return a.arrivedAt - b.arrivedAt;
  });

  const selected = ranked[0];
  const details = getWaitDetails(selected);

  return {
    patient: selected,
    reason: `Selected as Level ${selected.level} based on the highest urgency ratio (${details.ratio.toFixed(2)}). The ratio compares time waited with the target wait time.`,
  };
}

export function isLevel(value: unknown): value is Level {
  return value === 1 || value === 2 || value === 3 || value === 4;
}
