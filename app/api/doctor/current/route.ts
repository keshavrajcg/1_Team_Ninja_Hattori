import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPublicPatient } from "@/lib/patient";

export async function GET() {
  try {
    const patient = await prisma.patient.findFirst({
      where: { status: "in_progress" },
      orderBy: { calledAt: "asc" },
    });
    return NextResponse.json({ patient: patient ? toPublicPatient(patient) : null });
  } catch {
    return NextResponse.json({ error: "Unable to load the current consultation." }, { status: 500 });
  }
}
