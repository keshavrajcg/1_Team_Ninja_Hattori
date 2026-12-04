import { describe, expect, it } from 'vitest';
import { Patient } from '../types';
import { pickNext, urgencyRatio } from './index';

const MIN = 60_000;
const NOW = 1_700_000_000_000;

function makePatient(
  overrides: Partial<Patient> & Pick<Patient, 'id' | 'level'>,
): Patient {
  return {
    name: `Patient ${overrides.id}`,
    status: 'waiting',
    arrivedAt: NOW,
    ...overrides,
  };
}

describe('priority engine', () => {
  it('returns null for an empty queue (or when nobody is waiting)', () => {
    expect(pickNext([], NOW)).toBeNull();

    const nonWaiting: Patient[] = [
      makePatient({ id: 'p1', level: 1, status: 'in_progress' }),
      makePatient({ id: 'p2', level: 2, status: 'done' }),
    ];
    expect(pickNext(nonWaiting, NOW)).toBeNull();
  });

  it('Level 1 beats a long-waiting Level 4', () => {
    const l4 = makePatient({ id: 'l4', level: 4, arrivedAt: NOW - 180 * MIN });
    const l1 = makePatient({ id: 'l1', level: 1, arrivedAt: NOW });

    const result = pickNext([l4, l1], NOW);
    expect(result?.patient.id).toBe('l1');
    expect(result?.reason).toBe('Level 1 critical, seen first');
    expect(urgencyRatio(l1, NOW)).toBe(999);
    expect(Number.isFinite(urgencyRatio(l1, NOW))).toBe(true);
  });

  it('picks the oldest Level 1 patient first', () => {
    const newerL1 = makePatient({ id: 'l1-new', level: 1, arrivedAt: NOW - 2 * MIN });
    const olderL1 = makePatient({ id: 'l1-old', level: 1, arrivedAt: NOW - 5 * MIN });

    const result = pickNext([newerL1, olderL1], NOW);
    expect(result?.patient.id).toBe('l1-old');
    expect(result?.reason).toBe('Level 1 critical, seen first');
  });

  it('prevents starvation: a Level 4 who waited 90 min beats a new Level 3', () => {
    // L4 waited 90 / 60 = 1.5 (overdue); L3 waited 0 / 30 = 0
    const l4Starved = makePatient({ id: 'l4', level: 4, arrivedAt: NOW - 90 * MIN });
    const l3New = makePatient({ id: 'l3', level: 3, arrivedAt: NOW });

    const result = pickNext([l3New, l4Starved], NOW);
    expect(result?.patient.id).toBe('l4');
    expect(result?.reason).toBe(
      'Waited 90 min of a 60 min target (ratio 1.5), highest in queue, overdue',
    );
  });

  it('picks the patient with the highest urgency ratio', () => {
    // L2 waited 8 / 10 = 0.8; L3 waited 15 / 30 = 0.5; L4 waited 42 / 60 = 0.7
    const l2 = makePatient({ id: 'l2', level: 2, arrivedAt: NOW - 8 * MIN });
    const l3 = makePatient({ id: 'l3', level: 3, arrivedAt: NOW - 15 * MIN });
    const l4 = makePatient({ id: 'l4', level: 4, arrivedAt: NOW - 42 * MIN });

    const result = pickNext([l3, l4, l2], NOW);
    expect(result?.patient.id).toBe('l2');
    expect(result?.reason).toBe(
      'Waited 8 min of a 10 min target (ratio 0.8), highest in queue',
    );
  });

  it('breaks equal urgency ratios by earliest arrival', () => {
    // L4 waited 30 / 60 = 0.5 (arrived 30 min ago)
    // L3 waited 15 / 30 = 0.5 (arrived 15 min ago)
    // L2 waited 5 / 10 = 0.5 (arrived 5 min ago)
    const l2 = makePatient({ id: 'l2', level: 2, arrivedAt: NOW - 5 * MIN });
    const l3 = makePatient({ id: 'l3', level: 3, arrivedAt: NOW - 15 * MIN });
    const l4 = makePatient({ id: 'l4', level: 4, arrivedAt: NOW - 30 * MIN });

    const result = pickNext([l2, l3, l4], NOW);
    expect(result?.patient.id).toBe('l4');
  });
});
