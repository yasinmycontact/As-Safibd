import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis/cloudflare";
import { z } from "zod";

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(BD_PHONE_REGEX, "Valid Bangladesh mobile number required (01XXXXXXXXX)");

/**
 * Extracts the real client IP behind Cloudflare + Vercel proxies.
 */
export function getClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0];
    if (firstHop) return firstHop.trim();
  }

  return "127.0.0.1";
}

let cachedRatelimit: Ratelimit | null = null;

function getUpstashRatelimit(): Ratelimit | null {
  if (cachedRatelimit) return cachedRatelimit;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const redis = new Redis({ url, token });
  cachedRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, "1 m"),
    analytics: true,
    prefix: "assafi:rl",
  });

  return cachedRatelimit;
}

const localFallbackStore = new Map<
  string,
  { count: number; resetAt: number }
>();

export async function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): Promise<{ success: boolean; remaining: number }> {
  const upstash = getUpstashRatelimit();
  if (upstash) {
    const result = await upstash.limit(key);
    return { success: result.success, remaining: result.remaining };
  }

  // Local dev fallback when Upstash credentials are not yet configured
  const now = Date.now();
  const entry = localFallbackStore.get(key);
  if (!entry || entry.resetAt <= now) {
    localFallbackStore.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1 };
  }

  if (entry.count >= limit) {
    return { success: false, remaining: 0 };
  }

  entry.count += 1;
  return { success: true, remaining: limit - entry.count };
}
