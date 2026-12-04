import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPublicPatient } from "@/lib/patient";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const patient = await prisma.patient.findUnique({ where: { id } });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found." }, { status: 404 });
    }
    if (patient.status !== "in_progress") {
      return NextResponse.json({ error: "Only the patient currently in consultation can be marked done." }, { status: 409 });
    }

    const updated = await prisma.patient.update({
      where: { id },
      data: { status: "done", doneAt: new Date() },
    });

    return NextResponse.json({ patient: toPublicPatient(updated) });
  } catch {
    return NextResponse.json({ error: "Unable to complete this consultation." }, { status: 500 });
  }
}
