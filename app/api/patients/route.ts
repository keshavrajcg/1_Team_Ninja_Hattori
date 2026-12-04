import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isLevel } from "@/lib/priority";
import { toPublicPatient } from "@/lib/patient";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const age = Number(body.age);
    const symptoms = Array.isArray(body.symptoms)
      ? body.symptoms.filter((item: unknown): item is string => typeof item === "string").map((item: string) => item.trim()).filter(Boolean)
      : [];

    if (!name || name.length > 80) {
      return NextResponse.json({ error: "Enter a patient name (maximum 80 characters)." }, { status: 400 });
    }
    if (!Number.isInteger(age) || age < 1 || age > 120) {
      return NextResponse.json({ error: "Enter a valid age between 1 and 120." }, { status: 400 });
    }
    if (!isLevel(body.level)) {
      return NextResponse.json({ error: "A valid triage level (1-4) is required." }, { status: 400 });
    }

    const patient = await prisma.patient.create({
      data: { name, age, symptoms, level: body.level },
    });

    return NextResponse.json({ patient: toPublicPatient(patient) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to register patient. Check the server and database." }, { status: 500 });
  }
}
