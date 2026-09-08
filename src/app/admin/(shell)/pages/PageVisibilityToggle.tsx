"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * The Hiện/Ẩn switch in the pages table.
 *
 * State is not held locally beyond the in-flight request: on success it calls `router.refresh()`
 * and lets the server-rendered row become the truth. Keeping a second copy in the client is how a
 * failed write ends up showing as applied.
 */
export default function PageVisibilityToggle({
  slug,
  name,
  visible,
}: {
  slug: string;
  name: string;
  visible: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/pages/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isDisplay: !visible }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Lưu thất bại");
        return;
      }
      startTransition(() => router.refresh());
    } catch {
      setError("Không kết nối được tới máy chủ");
    } finally {
      setBusy(false);
    }
  }

  const working = busy || pending;

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={visible}
        aria-label={`${visible ? "Ẩn" : "Hiện"} trang ${name}`}
        className={"adm-switch" + (visible ? " adm-switch--on" : "")}
        onClick={toggle}
        disabled={working}
      >
        <span className="adm-switch__knob" />
      </button>
      <span className="adm-switch__text">{visible ? "Hiện" : "Ẩn"}</span>
      {error ? <div className="adm-inline-error">{error}</div> : null}
    </>
  );
}
