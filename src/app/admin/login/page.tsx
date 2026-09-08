import { Suspense } from "react";

import LoginForm from "./LoginForm";

/**
 * Outside the `(shell)` group, so it renders bare — no sidebar, nothing that assumes a session.
 * `proxy.ts` sends an authenticated visitor straight to `/admin` instead of showing this.
 */
export default function AdminLoginPage() {
  return (
    <div className="adm-login">
      <div className="adm-login__box">
        <h1 className="adm-login__brand">Kiến Mộc Design</h1>
        <p className="adm-login__sub">Đăng nhập để quản trị nội dung</p>
        {/* useSearchParams needs a Suspense boundary to keep this page statically rendered. */}
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
