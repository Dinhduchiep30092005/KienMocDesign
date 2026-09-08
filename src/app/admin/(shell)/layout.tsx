import Link from "next/link";

import AdminSidebar from "../AdminSidebar";
import LogoutButton from "../LogoutButton";

/**
 * The signed-in admin frame. Sits in a `(shell)` route group so `/admin/login`, which is a sibling
 * of the group rather than inside it, renders on a bare page without the sidebar.
 *
 * There is no auth check here: `proxy.ts` blocks every `/admin` path except the login page before
 * rendering starts, so anything reaching this layout already has a valid session.
 */
/**
 * Admin screens read the JSON on every request. Without this they would be prerendered like the
 * public routes and keep showing the data as it stood at build time — the one place where a cached
 * snapshot is always wrong, since these pages exist to edit it.
 */
export const dynamic = "force-dynamic";

export default function AdminShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm-shell">
      <AdminSidebar />
      <div className="adm-main">
        <header className="adm-bar">
          <span className="adm-bar__title">Kiến Mộc Design</span>
          <div className="adm-bar__right">
            <Link href="/" target="_blank" rel="noreferrer">
              Xem trang thật ↗
            </Link>
            <LogoutButton />
          </div>
        </header>
        <main className="adm-content">{children}</main>
      </div>
    </div>
  );
}
