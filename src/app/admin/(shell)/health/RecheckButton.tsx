"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * "Kiểm tra lại".
 *
 * Chạy lại phép quét bằng `router.refresh()` chứ không bằng `fetch` tới `/api/admin/health`: cả
 * trang này là server component đọc thẳng từ đĩa, nên làm mới nó là làm mới đúng một nguồn dữ liệu.
 * Gọi API rồi tự vẽ lại bằng state sẽ tạo ra bản sao thứ hai của cùng một bảng.
 */
export default function RecheckButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  return (
    <div className="adm-toolbar">
      <button
        type="button"
        className="adm-btn"
        disabled={pending}
        onClick={() =>
          startTransition(() => {
            router.refresh();
            setCheckedAt(new Date().toLocaleTimeString("vi-VN"));
          })
        }
      >
        {pending ? "Đang quét…" : "Kiểm tra lại"}
      </button>
      {checkedAt ? <span className="adm-dim">Quét lúc {checkedAt}</span> : null}
    </div>
  );
}
