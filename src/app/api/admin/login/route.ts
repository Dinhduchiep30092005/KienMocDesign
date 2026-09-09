import { NextResponse } from "next/server";

import { sessionCookie } from "@/lib/admin-auth";
import { logLoginBlocked } from "@/lib/audit-log";
import {
  MAX_FAILURES,
  checkLoginAllowed,
  clientKey,
  recordLoginFailure,
  recordLoginSuccess,
} from "@/lib/login-rate-limit";
import { SESSION_COOKIE, verifyCredentials } from "@/lib/session";

/**
 * The one endpoint under `/api/admin` that `proxy.ts` lets through unauthenticated — everything
 * else there requires the cookie this route sets.
 *
 * Being the only unauthenticated door makes it the only one worth hammering, so it is also the only
 * one that counts attempts (`login-rate-limit.ts`). The counter is consulted *before* the password
 * is checked: `scrypt` is deliberately slow, and a locked-out caller should not get to spend the
 * server's CPU on it.
 */
export async function POST(request: Request) {
  const key = clientKey(request.headers);
  const verdict = checkLoginAllowed(key);
  if (!verdict.allowed) {
    const minutes = Math.ceil(verdict.retryAfterSeconds / 60);
    return NextResponse.json(
      {
        error:
          `Đã nhập sai quá ${MAX_FAILURES} lần. Thử lại sau khoảng ${minutes} phút, ` +
          "hoặc đặt lại mật khẩu bằng scripts/admin-password.mjs.",
      },
      { status: 429, headers: { "Retry-After": String(verdict.retryAfterSeconds) } },
    );
  }

  let username = "";
  let password = "";
  try {
    const body = (await request.json()) as { username?: unknown; password?: unknown };
    if (typeof body.username === "string") username = body.username;
    if (typeof body.password === "string") password = body.password;
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ" }, { status: 400 });
  }

  if (
    !process.env.ADMIN_USERNAME ||
    !process.env.ADMIN_PASSWORD_HASH ||
    !process.env.ADMIN_SESSION_SECRET
  ) {
    return NextResponse.json(
      {
        error:
          "Máy chủ chưa cấu hình ADMIN_USERNAME / ADMIN_PASSWORD_HASH / ADMIN_SESSION_SECRET. " +
          'Chạy: node scripts/admin-password.mjs "<tên đăng nhập>" "<mật khẩu>"',
      },
      { status: 500 },
    );
  }

  // One message for both halves: naming which field was wrong tells an attacker the username.
  if (!username || !password || !verifyCredentials(username, password)) {
    // `true` only on the attempt that trips the lock, so the audit log gets one line per lockout
    // rather than one per keystroke — see `logLoginBlocked`.
    if (recordLoginFailure(key)) {
      // A log write must never be the reason a login response fails to come back.
      await logLoginBlocked(key).catch(() => {});
    }
    return NextResponse.json(
      { error: "Tên đăng nhập hoặc mật khẩu không đúng" },
      { status: 401 },
    );
  }

  recordLoginSuccess(key);
  const response = NextResponse.json({ ok: true });
  const cookie = sessionCookie();
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}

/** Guards against a stale cookie surviving a failed login attempt. */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
