import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { checkOrphans } from "@/lib/orphan-check";

/**
 * Kiểm tra tham chiếu mồ côi trên toàn bộ nội dung đang có.
 *
 * Chỉ đọc — không ghi file, không commit, không `revalidatePath`. Vì thế nó là `GET`, và vì thế gọi
 * bao nhiêu lần cũng được: màn hình `/admin/health` gọi lúc mở, nút "Kiểm tra lại" gọi thêm, và
 * thư viện ảnh gọi ngay sau một lần xoá `?force=1` để nói được ngay là vừa làm gãy những chỗ nào.
 *
 * `dynamic = "force-dynamic"`: câu trả lời phụ thuộc vào tệp nào đang nằm trên đĩa lúc này, nên một
 * bản lưu sẵn từ lúc build là bản luôn sai.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireSession();
  if (denied) return denied;

  const report = await checkOrphans();
  return NextResponse.json({ ok: true, ...report });
}
