import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const DEMO_EMAIL = "demo@triageq.test";
const DEMO_NAME = "Demo Clinician";
const DEMO_PASSWORD = "Demo@12345";

async function main() {
  try {
    const existing = await prisma.user.findUnique({
      where: { email: DEMO_EMAIL },
      select: { id: true, email: true },
    });

    if (existing) {
      console.log(`Seed user already exists: ${existing.email}`);
      return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const created = await prisma.user.create({
      data: {
        email: DEMO_EMAIL,
        name: DEMO_NAME,
        passwordHash,
      },
      select: { id: true, email: true },
    });

    console.log(`Created seed user: ${created.email}`);
  } catch (error) {
    console.error("Failed to seed demo user:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
