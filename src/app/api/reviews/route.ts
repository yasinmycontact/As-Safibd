import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/backend/auth/auth";
import { db } from "@/database/index";
import { reviews } from "@/database/schema/index";

const reviewSchema = z.object({
  productId: z.string().min(1),
  reviewerName: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(500),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review input" }, { status: 400 });
  }

  const session = await auth();
  await db.insert(reviews).values({
    id: `rev_${crypto.randomUUID()}`,
    productId: parsed.data.productId,
    userId: session?.user?.id ?? null,
    reviewerName: parsed.data.reviewerName,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    isApproved: false, // Moderated in Admin Dashboard
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
