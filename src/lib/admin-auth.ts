import "server-only";

import { cookies } from "next/headers";

import { SESSION_COOKIE, SESSION_TTL_MS, createSessionToken, verifySessionToken } from "./session";

/**
 * Server-side view of the admin session, for route handlers and server components.
 *
 * `proxy.ts` already blocks unauthenticated requests to `/admin` and `/api/admin`. Handlers check
 * again through `requireSession` anyway: the proxy is one `matcher` typo away from letting a new
 * write endpoint through, and a second check costs an HMAC verify.
 */
export async function isLoggedIn(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  try {
    return verifySessionToken(token) !== null;
  } catch {
    return false;
  }
}

/** Returns a 401 response to bail out with, or null when the caller may proceed. */
export async function requireSession(): Promise<Response | null> {
  if (await isLoggedIn()) return null;
  return Response.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

export function sessionCookie(): {
  name: string;
  value: string;
  options: {
    httpOnly: true;
    secure: boolean;
    sameSite: "lax";
    path: string;
    maxAge: number;
  };
} {
  return {
    name: SESSION_COOKIE,
    value: createSessionToken(),
    options: {
      httpOnly: true,
      // `secure` would make the cookie unusable over plain http on localhost during development.
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    },
  };
}
