"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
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
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Đăng nhập thất bại");
        setBusy(false);
        return;
      }

      // Read `?next=` here rather than with `useSearchParams`: that hook forces the component into
      // a Suspense boundary that bails out to its fallback while prerendering, which left the
      // login screen with no form at all in the static HTML until hydration finished.
      // Only relative targets are allowed, so `?next=` cannot bounce the operator to another host.
      const next = new URLSearchParams(window.location.search).get("next");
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
        <label htmlFor="adm-username">Tên đăng nhập</label>
        <input
          id="adm-username"
          className="adm-input"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoFocus
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      <div className="adm-field">
        <label htmlFor="adm-password">Mật khẩu</label>
        <input
          id="adm-password"
          className="adm-input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button
        type="submit"
        className="adm-btn"
        disabled={busy || username.length === 0 || password.length === 0}
      >
        {busy ? "Đang kiểm tra…" : "Đăng nhập"}
      </button>
    </form>
  );
}
