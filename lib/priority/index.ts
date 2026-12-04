import { LEVEL_TARGETS, Patient } from '../types';

/**
 * Fixed finite urgency ratio for Level 1 (Critical) patients.
 * Since their target wait is 0 minutes, we avoid dividing by zero
 * and always prioritize them above all non-critical patients.
 */
const LEVEL_1_RATIO = 999;

export interface NextPatientResult {
  patient: Patient;
  reason: string;
}

/**
 * Computes how many minutes a patient has been waiting as of `now`.
 * Clamped at 0 so a future timestamp never produces a negative wait.
 */
export function computeWait(patient: Patient, now: number): number {
  return Math.max(0, (now - patient.arrivedAt) / 60_000);
}

/**
 * Computes the urgency ratio = minutesWaited / targetWait.
 * Level 1 patients have a 0-minute target, so they return a fixed finite ratio (999)
 * instead of dividing by zero.
 */
export function urgencyRatio(patient: Patient, now: number): number {
  if (patient.level === 1) {
    return LEVEL_1_RATIO;
  }

  const target = LEVEL_TARGETS[patient.level];
  if (target <= 0) {
    return LEVEL_1_RATIO;
  }

  return computeWait(patient, now) / target;
}

/**
 * Selects the next patient to be seen from the queue.
 *
 * Rules:
 * 1. Only patients with status "waiting" are eligible.
 * 2. Any Level 1 (Critical) patient is seen first; ties go to oldest arrival.
 * 3. Otherwise, the patient with the highest urgency ratio wins.
 * 4. Equal ratios are broken by earliest arrival (FIFO).
 */
export function pickNext(
  patients: Patient[],
  now: number,
): NextPatientResult | null {
  const waiting = patients.filter((p) => p.status === 'waiting');
  if (waiting.length === 0) {
    return null;
  }

  // Sort a copy of the waiting list by priority:
  // - Level 1 always comes before Levels 2–4
  // - Among Level 1s, earliest arrival comes first
  // - Among Levels 2–4, highest urgency ratio comes first, then earliest arrival
  const sorted = [...waiting].sort((a, b) => {
    const aIsCritical = a.level === 1;
    const bIsCritical = b.level === 1;

    if (aIsCritical !== bIsCritical) {
      return aIsCritical ? -1 : 1;
    }

    if (aIsCritical && bIsCritical) {
      return a.arrivedAt - b.arrivedAt;
    }

    const ratioDiff = urgencyRatio(b, now) - urgencyRatio(a, now);
    if (ratioDiff !== 0) {
      return ratioDiff;
    }

    return a.arrivedAt - b.arrivedAt;
  });

  const next = sorted[0];

  if (next.level === 1) {
    return {
      patient: next,
      reason: 'Level 1 critical, seen first',
    };
  }

  const waited = Math.round(computeWait(next, now));
  const target = LEVEL_TARGETS[next.level];
  const ratio = urgencyRatio(next, now);
  const formattedRatio = Number(ratio.toFixed(2));
  const overdueSuffix = ratio >= 1 ? ', overdue' : '';

  return {
    patient: next,
    reason: `Waited ${waited} min of a ${target} min target (ratio ${formattedRatio}), highest in queue${overdueSuffix}`,
  };
}
