import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getWaitDetails, pickNext } from "@/lib/priority";
import { toPublicPatient } from "@/lib/patient";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const records = await prisma.patient.findMany({
      where: { status: "waiting" },
      orderBy: [{ level: "asc" }, { arrivedAt: "asc" }],
    });
    const now = Date.now();
    const patients = records.map((record) => {
      const patient = toPublicPatient(record);
      const wait = getWaitDetails(patient, now);
      return { ...patient, ...wait };
    });
    const next = pickNext(records.map((record) => ({
      id: record.id,
      level: record.level as 1 | 2 | 3 | 4,
      arrivedAt: record.arrivedAt.getTime(),
    })));

    return NextResponse.json({
      patients,
      nextPatientId: next?.patient.id ?? null,
      nextReason: next?.reason ?? null,
      updatedAt: now,
    });
  } catch {
    return NextResponse.json({ error: "Unable to load the queue." }, { status: 500 });
  }
}
