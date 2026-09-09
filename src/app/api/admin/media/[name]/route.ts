import { unlink } from "node:fs/promises";

import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { CONTENT_FILES } from "@/lib/content-store";
import { findMediaReferences, resolveMediaPath } from "@/lib/media";

/** Human labels for the content files, for the "in use in…" warning. */
const FILE_LABELS: Record<keyof typeof CONTENT_FILES, string> = {
  categories: "nội dung trang",
  posts: "bài viết",
  contact: "thông tin liên hệ",
  floatingButtons: "nút liên hệ nổi",
};

function describe(references: { file: keyof typeof CONTENT_FILES; count: number }[]): string {
  const total = references.reduce((sum, r) => sum + r.count, 0);
  const where = references.map((r) => `${FILE_LABELS[r.file]} (${r.count})`).join(", ");
  return `Ảnh này đang được dùng ở ${total} chỗ: ${where}.`;
}

/** Where an image is still referenced — the admin asks before offering to delete it. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { name } = await params;
  if (!resolveMediaPath(name)) {
    return NextResponse.json({ error: "Tên tệp không hợp lệ" }, { status: 400 });
  }

  const references = await findMediaReferences(name);
  const total = references.reduce((sum, r) => sum + r.count, 0);
  return NextResponse.json({ ok: true, total, references });
}

/**
 * Deletes an image, refusing while anything still points at it.
 *
 * A referenced image is the one deletion with an immediate, visible consequence — a broken picture
 * on the live site — so it takes a deliberate second request carrying `?force=1` to go through.
 * Task 07 turns the same reference scan into a full orphan check across the whole snapshot.
 */
export async function DELETE(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { name } = await params;
  const target = resolveMediaPath(name);
  if (!target) {
    return NextResponse.json({ error: "Tên tệp không hợp lệ" }, { status: 400 });
  }

  const references = await findMediaReferences(name);
  const force = new URL(request.url).searchParams.get("force") === "1";

  if (references.length > 0 && !force) {
    return NextResponse.json(
      {
        error: describe(references) + " Xoá sẽ làm ảnh vỡ trên trang thật.",
        references,
        total: references.reduce((sum, r) => sum + r.count, 0),
      },
      { status: 409 },
    );
  }

  try {
    await unlink(target);
  } catch {
    return NextResponse.json({ error: "Không xoá được tệp" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, name, forced: references.length > 0 });
}
