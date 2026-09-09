import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { isTargetError, projectTarget } from "@/lib/page-actions";

import { actionResponse, handlePublish } from "../../../block-routes";

/** Xuất bản thân trang chi tiết của một dự án vào `posts.json`, rồi làm mới trang công khai. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "id dự án không hợp lệ" }, { status: 400 });
  }

  const target = await projectTarget(id);
  if (isTargetError(target)) return actionResponse(target.error);

  return handlePublish(request, target);
}
