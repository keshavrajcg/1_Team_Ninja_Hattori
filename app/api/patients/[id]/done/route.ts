import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPublicPatient } from "@/lib/patient";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    // Only the active consultation can transition to done.
    // updateMany makes the status check and update one atomic database operation.
    const result = await prisma.patient.updateMany({
      where: { id, status: "in_progress" },
      data: { status: "done", doneAt: new Date() },
    });

    if (result.count === 0) {
      const existing = await prisma.patient.findUnique({
        where: { id },
        select: { id: true },
      });

      if (!existing) {
        return NextResponse.json({ error: "Patient not found." }, { status: 404 });
      }

      return NextResponse.json(
        { error: "Only a patient currently in consultation can be marked done." },
        { status: 409 },
      );
    }

    const patient = await prisma.patient.findUnique({ where: { id } });
    if (!patient) {
      return NextResponse.json({ error: "Patient not found." }, { status: 404 });
    }

    return NextResponse.json({ patient: toPublicPatient(patient) });
  } catch {
    return NextResponse.json(
      { error: "Unable to complete this consultation." },
      { status: 500 },
    );
  }
}
