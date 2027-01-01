import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Deny by default: every page needs a login, except the public ones below.
 * This is an optimistic check (is there a session cookie?). The real check
 * happens on the page, in requireUser().
 */
const PUBLIC_PATHS = ["/", "/login", "/design-system", "/projects"];
const PUBLIC_PREFIXES = ["/api/auth", "/api/status"];

function isPublic(pathname: string) {
  return (
    PUBLIC_PATHS.includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isPublic(pathname) || getSessionCookie(request)) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Skip Next.js internals and static files (icons, manifest, images).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|apple-icon|icon-|.*\\.(?:png|svg|ico|webp|jpg)$).*)"],
};
