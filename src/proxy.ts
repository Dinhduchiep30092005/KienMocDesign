import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/**
 * Gate in front of every admin surface.
 *
 * Named `proxy.ts`, not `middleware.ts`: the middleware file convention is deprecated in Next 16
 * and renamed to proxy. It now defaults to the Node.js runtime, which is what lets this import the
 * `node:crypto`-based token verifier directly.
 *
 * The matcher covers the API routes as well as the pages. That is the easy half to get wrong — a
 * matcher of just `/admin/:path*` leaves every write endpoint under `/api/admin` wide open, since
 * those are never reached by navigating the admin UI.
 */
const LOGIN_PAGE = "/admin/login";
const LOGIN_API = "/api/admin/login";

function isAuthenticated(request: NextRequest): boolean {
  try {
    return verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value) !== null;
  } catch {
    // A missing or too-short ADMIN_SESSION_SECRET throws. Fail closed rather than open.
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const authenticated = isAuthenticated(request);

  // Logging in is the one thing an anonymous visitor is allowed to do.
  if (pathname === LOGIN_API) return NextResponse.next();
  if (pathname === LOGIN_PAGE) {
    if (!authenticated) return NextResponse.next();
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (authenticated) return NextResponse.next();

  // API callers get a status they can act on; a redirect to an HTML page would be useless to them.
  if (pathname.startsWith("/api/admin")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const login = new URL(LOGIN_PAGE, request.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  // `/preview/*` nằm trong nhóm `(site)` để có đúng bộ CSS và header/footer của trang thật, nên nó
  // không nằm dưới `/admin` — nhưng nó đọc nội dung chưa xuất bản, nên phải được chặn y như vậy.
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/preview/:path*"],
};
