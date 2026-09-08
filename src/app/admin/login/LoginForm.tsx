"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Đăng nhập thất bại");
        setBusy(false);
        return;
      }

      // Only allow relative targets, so `?next=` cannot be used to bounce off to another host.
      const next = params.get("next");
      const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/admin";
      router.replace(target);
      router.refresh();
    } catch {
      setError("Không kết nối được tới máy chủ");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      {error ? <div className="adm-error">{error}</div> : null}

      <div className="adm-field">
        <label htmlFor="adm-password">Mật khẩu</label>
        <input
          id="adm-password"
          className="adm-input"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button type="submit" className="adm-btn" disabled={busy || password.length === 0}>
        {busy ? "Đang kiểm tra…" : "Đăng nhập"}
      </button>
    </form>
  );
}
