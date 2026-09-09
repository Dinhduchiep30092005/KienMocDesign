import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { unknownFields } from "@/lib/admin-patch";
import { publishAction } from "@/lib/page-actions";

import { actionResponse } from "../action-response";

/**
 * Xuất bản: đưa nội dung vào `categories.json` và làm mới trang công khai.
 *
 * `body` là tuỳ chọn. Gửi kèm thì xuất bản đúng thứ đang mở trong trình sửa (khỏi phải bấm Lưu nháp
 * rồi bấm Xuất bản); bỏ trống thì xuất bản bản nháp đang lưu, thứ mà màn hình danh sách trang cần
 * — ở đó không có nội dung nào trong tay để gửi lên.
 *
 * Yêu cầu rỗng (`Content-Length: 0`) là hợp lệ và có nghĩa là "xuất bản bản nháp".
 */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;

  const raw = await request.text();
  if (raw.trim() === "") return actionResponse(await publishAction(slug));

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ" }, { status: 400 });
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return NextResponse.json({ error: "Dữ liệu gửi lên phải là một đối tượng JSON" }, { status: 400 });
  }

  const payload = parsed as Record<string, unknown>;
  const extra = unknownFields(payload, ["body"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  return actionResponse(await publishAction(slug, "body" in payload ? payload.body : undefined));
}
