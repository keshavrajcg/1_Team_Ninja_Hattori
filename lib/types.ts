/**
 * Triage urgency level:
 * 1 = Critical, 2 = Urgent, 3 = Semi-urgent, 4 = Mild
 */
export type Level = 1 | 2 | 3 | 4;

/**
 * Current status of a patient in the clinic queue.
 */
export type PatientStatus = 'waiting' | 'in_progress' | 'done';

/**
 * Core patient record shared across the triage system.
 */
export interface Patient {
  id: string;
  name: string;
  level: Level;
  age?: number;
  symptoms?: string[];
  status: PatientStatus;
  /** Unix timestamp in milliseconds when the patient arrived */
  arrivedAt: number;
}

/**
 * Target maximum wait time in minutes for each triage level.
 * Level 1 is 0 because critical patients must be seen immediately.
 */
export const LEVEL_TARGETS: Record<Level, number> = {
  1: 0,
  2: 10,
  3: 30,
  4: 60,
};

/**
 * Human-readable labels for each triage level.
 */
export const LEVEL_LABELS: Record<Level, string> = {
  1: 'Critical',
  2: 'Urgent',
  3: 'Semi-urgent',
  4: 'Mild',
};
