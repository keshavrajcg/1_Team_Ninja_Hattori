import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pickNext } from "@/lib/priority";
import { toPublicPatient } from "@/lib/patient";

export async function POST() {
  try {
    const result = await prisma.$transaction(async (tx) => {
      // Updating this single row serializes simultaneous doctor calls.
      await tx.queueLock.upsert({
        where: { id: "main" },
        create: { id: "main" },
        update: { id: "main" },
      });

      const active = await tx.patient.findFirst({ where: { status: "in_progress" } });
      if (active) {
        return { conflict: true as const };
      }

      const waiting = await tx.patient.findMany({
        where: { status: "waiting" },
        orderBy: [{ level: "asc" }, { arrivedAt: "asc" }],
      });
      const selected = pickNext(waiting.map((patient) => ({
        id: patient.id,
        level: patient.level as 1 | 2 | 3 | 4,
        arrivedAt: patient.arrivedAt.getTime(),
      })));

      if (!selected) return { empty: true as const };

      const patient = await tx.patient.update({
        where: { id: selected.patient.id },
        data: { status: "in_progress", calledAt: new Date() },
      });

      return { patient, reason: selected.reason };
    }, { isolationLevel: "Serializable" });

    if ("conflict" in result) {
      return NextResponse.json({ error: "A patient is already in consultation. Mark them done before calling the next patient." }, { status: 409 });
    }
    if ("empty" in result) {
      return NextResponse.json({ error: "There are no patients waiting." }, { status: 404 });
    }

    return NextResponse.json({ patient: toPublicPatient(result.patient), reason: result.reason });
  } catch {
    return NextResponse.json({ error: "Unable to call the next patient. Please try again." }, { status: 500 });
  }
}
