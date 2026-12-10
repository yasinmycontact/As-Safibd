import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/database/index";
import { newsletterSubscribers } from "@/database/schema/index";

const newsletterSchema = z.object({
  email: z.string().trim().email(),
  locale: z.enum(["bn", "en"]).default("bn"),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  await db
    .insert(newsletterSubscribers)
    .values({
      id: `sub_${crypto.randomUUID()}`,
      email: parsed.data.email.toLowerCase(),
      locale: parsed.data.locale,
      isActive: true,
    })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true });
}
