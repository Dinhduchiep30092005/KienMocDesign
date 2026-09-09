import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { isTargetError, projectTarget } from "@/lib/page-actions";

import { actionResponse, handleDiscardDraft, handleSaveDraft } from "../../../block-routes";

/**
 * Bản nháp thân trang chi tiết của một dự án.
 *
 * Cùng hợp đồng với `/api/admin/pages/<slug>/draft` — cùng handler, chỉ khác đích ghi. Nháp nằm
 * trong `drafts.json` dưới khoá `post-<id>`, nên `posts.json` không bị chạm và trang công khai
 * không đổi một byte cho tới khi bấm Xuất bản.
 */
function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const badId = () => NextResponse.json({ error: "id dự án không hợp lệ" }, { status: 400 });

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = parseId((await params).id);
  if (id === null) return badId();

  const target = await projectTarget(id);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleSaveDraft(request, target);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = parseId((await params).id);
  if (id === null) return badId();

  const target = await projectTarget(id);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleDiscardDraft(target);
}
