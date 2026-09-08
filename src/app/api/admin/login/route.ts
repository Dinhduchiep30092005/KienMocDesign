import { NextResponse } from "next/server";

import { sessionCookie } from "@/lib/admin-auth";
import { SESSION_COOKIE, verifyPassword } from "@/lib/session";

/**
 * The one endpoint under `/api/admin` that `proxy.ts` lets through unauthenticated — everything
 * else there requires the cookie this route sets.
 */
export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password === "string") password = body.password;
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ" }, { status: 400 });
  }

  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      {
        error:
          "Máy chủ chưa cấu hình ADMIN_PASSWORD_HASH / ADMIN_SESSION_SECRET. " +
          'Chạy: node scripts/admin-password.mjs "<mật khẩu>"',
      },
      { status: 500 },
    );
  }

  if (!password || !verifyPassword(password)) {
    return NextResponse.json({ error: "Mật khẩu không đúng" }, { status: 401 });
  }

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
