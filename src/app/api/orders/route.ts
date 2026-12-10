import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/backend/auth/auth";
import { bdPhoneSchema, checkRateLimit, getClientIp } from "@/backend/security/security";
import { verifyTurnstileToken } from "@/backend/security/turnstile";
import { createCodOrder } from "@/backend/services/orders";

const checkoutSchema = z.object({
  recipientName: z.string().trim().min(2).max(120),
  phone: bdPhoneSchema,
  division: z.string().trim().min(2).max(60),
  district: z.string().trim().min(2).max(60),
  upazila: z.string().trim().min(2).max(80),
  addressLine: z.string().trim().min(5).max(300),
  customerNote: z.string().trim().max(300).optional(),
  couponCode: z.string().trim().max(40).optional(),
  honeypot: z.string().max(0).optional(),
  turnstileToken: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout details", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Honeypot bot trap
    if (parsed.data.honeypot) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // IP + Phone anti-spam cooldown (max 5 orders per 15 mins)
    const rl = await checkRateLimit(
      `checkout:${ip}:${parsed.data.phone}`,
      5,
      15 * 60_000
    );
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many order attempts. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const turnstileOk = await verifyTurnstileToken(
      parsed.data.turnstileToken ?? "",
      ip
    );
    if (!turnstileOk) {
      return NextResponse.json(
        { error: "Verification failed. Please refresh and try again." },
        { status: 400 }
      );
    }

    const session = await auth();
    const result = await createCodOrder({
      userId: session?.user?.id ?? null,
      recipientName: parsed.data.recipientName,
      phone: parsed.data.phone,
      division: parsed.data.division,
      district: parsed.data.district,
      upazila: parsed.data.upazila,
      addressLine: parsed.data.addressLine,
      customerNote: parsed.data.customerNote,
      couponCode: parsed.data.couponCode,
      items: parsed.data.items,
    });

    return NextResponse.json({ ok: true, order: result }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Order failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
