import { describe, expect, it } from "vitest";
import { sanitizeRichHtml } from "@/backend/security/sanitize";
import { BD_PHONE_REGEX } from "@/backend/security/security";
import { verifySteadfastBearerToken } from "@/backend/services/steadfast";

describe("Bangladesh Phone Validation", () => {
  it("accepts valid 11-digit BD mobile numbers", () => {
    expect(BD_PHONE_REGEX.test("01614485883")).toBe(true);
    expect(BD_PHONE_REGEX.test("01712345678")).toBe(true);
    expect(BD_PHONE_REGEX.test("01912345678")).toBe(true);
  });

  it("rejects invalid BD mobile numbers", () => {
    expect(BD_PHONE_REGEX.test("01212345678")).toBe(false);
    expect(BD_PHONE_REGEX.test("0171234567")).toBe(false);
    expect(BD_PHONE_REGEX.test("+8801712345678")).toBe(false);
  });
});

describe("XSS Sanitization & Webhook Token Verification", () => {
  it("strips dangerous script tags from rich HTML", () => {
    const clean = sanitizeRichHtml(
      '<p>Hello</p><script>alert("xss")</script>'
    );
    expect(clean).toBe("<p>Hello</p>");
  });

  it("verifies Steadfast Bearer token using timing-safe comparison", () => {
    process.env.STEADFAST_WEBHOOK_SECRET = "super-secret-token";
    expect(verifySteadfastBearerToken("Bearer super-secret-token")).toBe(true);
    expect(verifySteadfastBearerToken("Bearer wrong-token")).toBe(false);
    expect(verifySteadfastBearerToken(null)).toBe(false);
  });
});
