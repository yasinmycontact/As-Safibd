import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_GATE_COOKIE =
  process.env.NODE_ENV === "production"
    ? "__Host-assafi_admin_gate"
    : "assafi_admin_gate";

const MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours

function getGateSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "as-safi-admin-gate-fallback-secret-2026"
  );
}

export function normalizeDigits(input: string): string {
  const bn = "০১২৩৪৫৬৭৮৯";
  return input
    .trim()
    .replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

export function verifyPasscode(rawInput: string): boolean {
  const expected = process.env.ADMIN_GATE_PASSCODE ?? "45654";
  const provided = normalizeDigits(rawInput);

  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createAdminGateToken(): string {
  const exp = String(Date.now() + MAX_AGE_MS);
  const sig = crypto
    .createHmac("sha256", getGateSecret())
    .update(exp)
    .digest("hex");
  return `${exp}.${sig}`;
}

export function verifyAdminGateToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false;
  const [expStr, sig] = token.split(".");
  if (!expStr || !sig) return false;

  const exp = Number(expStr);
  if (Number.isNaN(exp) || Date.now() > exp) return false;

  const expectedSig = crypto
    .createHmac("sha256", getGateSecret())
    .update(expStr)
    .digest("hex");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminGateUnlocked(): Promise<boolean> {
  const cookieStore = await cookies();
  const token =
    cookieStore.get(ADMIN_GATE_COOKIE)?.value ||
    cookieStore.get("assafi_admin_gate")?.value;
  return verifyAdminGateToken(token);
}
