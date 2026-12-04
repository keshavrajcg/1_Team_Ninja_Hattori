import { NextResponse } from "next/server";
import { createSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const INVALID_CREDENTIALS_ERROR = "Invalid email or password";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: INVALID_CREDENTIALS_ERROR }, { status: 401 });
    }

    const data = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = typeof data.password === "string" ? data.password : "";

    if (!email || !password) {
      return NextResponse.json({ error: INVALID_CREDENTIALS_ERROR }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, passwordHash: true },
    });

    if (!user) {
      return NextResponse.json({ error: INVALID_CREDENTIALS_ERROR }, { status: 401 });
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: INVALID_CREDENTIALS_ERROR }, { status: 401 });
    }

    const sessionUser = { id: user.id, name: user.name, email: user.email };
    await createSession(sessionUser);

    return NextResponse.json({ user: sessionUser });
  } catch {
    return NextResponse.json({ error: "Unable to sign in. Please try again." }, { status: 500 });
  }
}
