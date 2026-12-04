import type { Level, Patient } from './types';
import { pickNext } from './priority';

const STORAGE_KEY = 'triageq_patients';

function normalizeArrivalMs(arrivedAt: Patient['arrivedAt'] | string): number {
  if (typeof arrivedAt === 'number' && Number.isFinite(arrivedAt)) return arrivedAt;
  const parsed = Date.parse(String(arrivedAt));
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

/**
 * Reads all patients from localStorage.
 * Returns [] on the server or if stored JSON is invalid.
 */
export function getPatients(): Patient[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persists the full patient list to localStorage.
 */
export function savePatients(patients: Patient[]): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  } catch {
    // Ignore storage quota or access errors
  }
}

/**
 * Creates a new waiting patient, saves it to localStorage, and returns it.
 */
export function addPatient(input: {
  name: string;
  age: number;
  symptoms: string;
  level: Level;
  arrivedAt?: string | number;
}): Patient {
  const arrivedIso =
    typeof input.arrivedAt === 'number'
      ? new Date(input.arrivedAt).toISOString()
      : input.arrivedAt ?? new Date().toISOString();

  const patient = {
    id: crypto.randomUUID(),
    name: input.name,
    age: input.age,
    symptoms: input.symptoms,
    level: input.level,
    status: 'waiting',
    arrivedAt: arrivedIso,
  } as unknown as Patient;

  const patients = getPatients();
  patients.push(patient);
  savePatients(patients);

  return patient;
}

/**
 * Updates a patient record by id and saves the updated list.
 */
export function updatePatient(id: string, changes: Partial<Patient>): void {
  const patients = getPatients();
  const updated = patients.map((p) => (p.id === id ? { ...p, ...changes } : p));
  savePatients(updated);
}

/**
 * Picks the next patient using priority logic, marks them in_consultation, and saves.
 */
export function callNext(): { patient: Patient; reason: string } | null {
  const patients = getPatients();
  const waitingNormalized = patients
    .filter((p) => p.status === 'waiting')
    .map((p) => ({
      ...p,
      arrivedAt: normalizeArrivalMs(p.arrivedAt),
    }));

  const result = pickNext(waitingNormalized);
  if (!result) return null;

  const original = patients.find((p) => p.id === result.patient.id);
  if (!original) return null;

  const calledPatient = {
    ...original,
    status: 'in_consultation',
    calledAt: new Date().toISOString(),
  } as unknown as Patient;

  const updated = patients.map((p) =>
    p.id === calledPatient.id ? calledPatient : p,
  );
  savePatients(updated);

  return { patient: calledPatient, reason: result.reason };
}

/**
 * Marks a patient as done with a completion timestamp and saves.
 */
export function markDone(id: string): void {
  updatePatient(id, {
    status: 'done',
    doneAt: new Date().toISOString(),
  } as Partial<Patient>);
}

/**
 * Shifts all waiting patients' arrival timestamps backward by `minutes`
 * so hackathon demos can immediately show wait-time escalation & anti-starvation.
 */
export function fastForwardMinutes(minutes: number): void {
  const shiftMs = minutes * 60_000;
  const patients = getPatients();
  const updated = patients.map((p) => {
    if (p.status !== 'waiting') return p;
    const ms = normalizeArrivalMs(p.arrivedAt) - shiftMs;
    return {
      ...p,
      arrivedAt: new Date(ms).toISOString(),
    } as unknown as Patient;
  });
  savePatients(updated);
}

/**
 * Clears all stored demo patients.
 */
export function clearPatients(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
