import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, unknownFields } from "@/lib/admin-patch";
import { discardAction, saveDraftAction } from "@/lib/page-actions";

import { actionResponse } from "../action-response";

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
 */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ["body"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }
  if (!("body" in parsed.body)) {
    return NextResponse.json({ error: "Thiếu trường body" }, { status: 400 });
  }

  const { slug } = await params;
  return actionResponse(await saveDraftAction(slug, parsed.body.body));
}

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  return actionResponse(await discardAction(slug));
}
