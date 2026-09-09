"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { CommitResult } from "@/lib/admin-types";

/**
 * Nút "Xuất bản" ngay trên hàng của bảng danh sách trang.
 *
 * Chỉ hiện khi trang đang có bản nháp. Nó gửi yêu cầu **không kèm nội dung**: màn hình này không có
 * `body[]` nào trong tay, nên máy chủ tự lấy bản nháp đang lưu và kiểm tra lại từ đầu (xem
 * `publishAction`). Nhờ vậy nút này không phải là một đường ghi thứ hai, chỉ là một cách gọi khác
 * của cùng một đường.
 *
 * Không giữ trạng thái riêng sau khi ghi xong: `router.refresh()` rồi để hàng do máy chủ dựng lại
 * làm sự thật, đúng như `PageVisibilityToggle`.
 */
export default function PagePublishButton({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function publish() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/pages/${encodeURIComponent(slug)}/publish`, {
        method: "POST",
      });
      const data = (await response.json()) as { error?: string; commit?: CommitResult };
      if (!response.ok) {
        setError(data.error ?? "Xuất bản thất bại");
        return;
      }
      // Đã xuất bản, nhưng nếu thay đổi chưa lên được remote thì nó sẽ mất ở lần deploy tới —
      // không được để lần bấm này trông như đã xong xuôi.
      if (data.commit?.level === "alert") {
        setError(data.commit.reason ?? "Đã xuất bản nhưng chưa đồng bộ được lên remote");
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
        className="adm-linkbtn"
        aria-label={`Xuất bản bản nháp của trang ${name}`}
        onClick={publish}
        disabled={working}
      >
        {working ? "Đang xuất bản…" : "Xuất bản"}
      </button>
      {error ? <div className="adm-inline-error">{error}</div> : null}
    </>
  );
}
