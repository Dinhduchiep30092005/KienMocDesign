import { requireSession } from "@/lib/admin-auth";
import { isTargetError, pageTarget } from "@/lib/page-actions";

import { actionResponse, handleDiscardDraft, handleSaveDraft } from "../../../block-routes";

/**
 * Bản nháp của một trang.
 *
 * `PUT` lưu nội dung đang mở trong trình sửa, `DELETE` bỏ nó đi. Cả hai chỉ chạm `drafts.json`,
 * nên trang công khai không đổi một byte — xem `page-store.ts`.
 *
 * `body` được nhận ở đây trong khi chính nó bị cấm ở `PATCH /api/admin/pages/<slug>`, và đó không
 * phải mâu thuẫn: PATCH kia sửa các trường đơn giản và không có cách nào kiểm nổi một mảng khối,
 * còn đường này chạy `parseBody` với schema của từng khối trước khi ghi. Điều kiện để `body` được
 * phép ghi chính là phải đi qua hàng rào đó.
 *
 * Phần xử lý nằm ở `block-routes.ts` và dùng chung với `/api/admin/projects/<id>/draft`.
 */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  const target = await pageTarget(slug);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleSaveDraft(request, target);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  const target = await pageTarget(slug);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleDiscardDraft(target);
}
