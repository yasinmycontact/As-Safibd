import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/database/index";
import { coupons } from "@/database/schema/index";

export async function POST(request: Request) {
  const { code, subtotalMinor } = (await request.json()) as {
    code?: string;
    subtotalMinor?: number;
  };

  if (!code?.trim()) {
    return NextResponse.json({ error: "Coupon code required" }, { status: 400 });
  }

  const coupon = await db.query.coupons.findFirst({
    where: eq(coupons.code, code.trim().toUpperCase()),
  });

  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ error: "Invalid or inactive coupon" }, { status: 404 });
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    return NextResponse.json({ error: "Coupon is not active yet" }, { status: 400 });
  }
  if (coupon.endsAt && coupon.endsAt < now) {
    return NextResponse.json({ error: "Coupon has expired" }, { status: 400 });
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 });
  }

  const sub = subtotalMinor ?? 0;
  if (sub < coupon.minOrderMinor) {
    return NextResponse.json(
      {
        error: `Minimum order ৳${Math.round(coupon.minOrderMinor / 100)} required`,
      },
      { status: 400 }
    );
  }

  const discountMinor =
    coupon.discountType === "PERCENT"
      ? Math.round((sub * coupon.discountValue) / 100)
      : Math.min(sub, coupon.discountValue);

  return NextResponse.json({
    ok: true,
    code: coupon.code,
    discountMinor,
  });
}
