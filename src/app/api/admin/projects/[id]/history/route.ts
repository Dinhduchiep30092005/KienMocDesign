import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { isTargetError, projectTarget } from "@/lib/page-actions";

import { actionResponse, handleHistory, handleRestore } from "../../../block-routes";

/** Các bản đã xuất bản trước đó của một trang chi tiết dự án; `POST` khôi phục vào bản nháp. */
function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const badId = () => NextResponse.json({ error: "id dự án không hợp lệ" }, { status: 400 });

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = parseId((await params).id);
  if (id === null) return badId();

  const target = await projectTarget(id);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleHistory(target);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = parseId((await params).id);
  if (id === null) return badId();

  const target = await projectTarget(id);
  if (isTargetError(target)) return actionResponse(target.error);

  return handleRestore(request, target);
}
