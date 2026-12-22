import { NextResponse } from "next/server";
import {
  ADMIN_GATE_COOKIE,
  createAdminGateToken,
  verifyPasscode,
} from "@/backend/auth/adminGate";
import { checkRateLimit, getClientIp } from "@/backend/security/security";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`admin-unlock:${ip}`, 10, 5 * 60_000);
  if (!rl.success) {
    return NextResponse.json(
      { error: "অনেকবার ভুল চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }

  const body = (await request.json()) as { passcode?: string };
  if (!body.passcode || !verifyPasscode(body.passcode)) {
    return NextResponse.json(
      { error: "ভুল পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড দিন।" },
      { status: 401 }
    );
  }

  const token = createAdminGateToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_GATE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });

  return res;
}
