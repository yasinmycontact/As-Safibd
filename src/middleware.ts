import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/frontend/i18n/routing";
import { checkRateLimit, getClientIp } from "@/backend/security/security";

const intlMiddleware = createMiddleware(routing);

function hasSessionCookie(request: NextRequest): boolean {
  return Boolean(
    request.cookies.get("__Host-authjs.session-token")?.value ||
      request.cookies.get("authjs.session-token")?.value
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request.headers);

  // 1. API routes: Rate limit only (skip next-intl)
  if (pathname.startsWith("/api")) {
    const rl = await checkRateLimit(`api:${ip}`, 90, 60_000);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
    }
    return NextResponse.next();
  }

  // 2. Admin routes: Auth cookie check + Rate limit (outside [locale])
  if (pathname.startsWith("/admin")) {
    const rl = await checkRateLimit(`admin:${ip}`, 60, 60_000);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
    }

    if (!hasSessionCookie(request)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // 3. Public storefront routes: Rate limit + next-intl
  const rl = await checkRateLimit(`pub:${ip}`, 120, 60_000);
  if (!rl.success) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
