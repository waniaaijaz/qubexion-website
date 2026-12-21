import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Fast redirect for signed-out visitors. This only checks that a session cookie exists;
// every admin page and action still verifies the session on the server.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (["/admin/login", "/admin/forgot", "/admin/reset"].includes(pathname)) return NextResponse.next();
  if (!getSessionCookie(request)) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
