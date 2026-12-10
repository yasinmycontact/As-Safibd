import bcrypt from "bcryptjs";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { bdPhoneSchema } from "@/backend/security/security";
import { db } from "@/database/index";
import { userProfiles, users } from "@/database/schema/index";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: bdPhoneSchema,
  password: z.string().min(8).max(100),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration fields" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const userId = `usr_${crypto.randomUUID()}`;

    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id: userId,
        email,
        phone: parsed.data.phone,
        name: parsed.data.name,
        passwordHash,
        isActive: true,
      });

      await tx.insert(userProfiles).values({
        userId,
        preferredLocale: "bn",
      });
    });

    return NextResponse.json({ ok: true, userId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
