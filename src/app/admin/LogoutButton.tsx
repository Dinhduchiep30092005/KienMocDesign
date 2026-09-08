"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    await fetch("/api/admin/logout", { method: "POST" });
    // `refresh` clears the router cache so the redirect cannot serve a cached authenticated page.
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button type="button" className="adm-btn adm-btn--ghost" onClick={logout} disabled={busy}>
      {busy ? "Đang thoát…" : "Đăng xuất"}
    </button>
  );
}
