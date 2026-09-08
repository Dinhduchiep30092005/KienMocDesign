import type { Metadata } from "next";

import "./admin.css";

export const metadata: Metadata = {
  title: "Quản trị | Kiến Mộc Design",
  // The admin must never end up in a search index.
  robots: { index: false, follow: false },
};

/**
 * Outermost admin layout. It only establishes the stylesheet and the `.adm` scope, so that the
 * login screen — which lives outside the `(shell)` group — can render without the sidebar.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="adm">{children}</div>;
}
