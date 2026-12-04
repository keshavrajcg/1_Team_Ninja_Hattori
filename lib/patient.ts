import type { Patient } from "@/lib/types";

export function toPublicPatient(record: {
  id: string;
  name: string;
  age: number;
  symptoms: string[];
  level: number;
  status: string;
  arrivedAt: Date;
  calledAt: Date | null;
  doneAt: Date | null;
}): Patient & { age: number; symptoms: string[]; calledAt?: number; doneAt?: number } {
  return {
    id: record.id,
    name: record.name,
    age: record.age,
    symptoms: record.symptoms,
    level: record.level as Patient["level"],
    status: record.status as Patient["status"],
    arrivedAt: record.arrivedAt.getTime(),
    ...(record.calledAt ? { calledAt: record.calledAt.getTime() } : {}),
    ...(record.doneAt ? { doneAt: record.doneAt.getTime() } : {}),
  };
}
