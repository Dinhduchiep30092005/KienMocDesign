import { requireSession } from "@/lib/admin-auth";
import { isTargetError, pageTarget } from "@/lib/page-actions";

import { actionResponse, handlePublish } from "../../../block-routes";

/**
 * Xuất bản: đưa nội dung vào `categories.json` và làm mới trang công khai.
 *
 * `body` là tuỳ chọn. Gửi kèm thì xuất bản đúng thứ đang mở trong trình sửa (khỏi phải bấm Lưu nháp
 * rồi bấm Xuất bản); bỏ trống thì xuất bản bản nháp đang lưu, thứ mà màn hình danh sách trang cần
 * — ở đó không có nội dung nào trong tay để gửi lên.
 */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  const target = await pageTarget(slug);
  if (isTargetError(target)) return actionResponse(target.error);

  return handlePublish(request, target);
}
