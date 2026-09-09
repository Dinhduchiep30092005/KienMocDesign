import { requireSession } from "@/lib/admin-auth";
import { isTargetError, pageTarget } from "@/lib/page-actions";

import { actionResponse, handleHistory, handleRestore } from "../../../block-routes";

/**
 * Các bản đã xuất bản trước đó của một trang.
 *
 * `GET` trả siêu dữ liệu (không kèm `body`), `POST` khôi phục một phiên bản **vào bản nháp**. Lý do
 * của cả hai nằm ở `block-routes.ts` và `restoreAction`.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  const target = await pageTarget(slug);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleHistory(target);
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  const target = await pageTarget(slug);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleRestore(request, target);
}
