import { unlink } from "node:fs/promises";

import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { CONTENT_FILES } from "@/lib/content-store";
import { findMediaReferences, MEDIA_URL_PREFIX, resolveMediaPath } from "@/lib/media";
import { checkOrphans } from "@/lib/orphan-check";

/** Human labels for the content files, for the "in use in…" warning. */
const FILE_LABELS: Record<keyof typeof CONTENT_FILES, string> = {
  categories: "nội dung trang",
  posts: "bài viết",
  contact: "thông tin liên hệ",
  floatingButtons: "nút liên hệ nổi",
  blogPosts: "bài blog",
  blogCategories: "danh mục blog",
  footer: "chân trang",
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
 *
 * When it does go through, the response carries the orphan check's own account of what just broke:
 * page, block and field for every spot now pointing at nothing. `findMediaReferences` counts
 * occurrences in the raw JSON text, which is the right tool for "may I delete this" but cannot say
 * *where* — and "3 chỗ" is not something anyone can act on an hour later. Running the scan here
 * rather than leaving it to `/admin/health` is the difference between being told at the moment of
 * the decision and finding out on the next sweep.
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

  // Chỉ quét khi vừa xoá một ảnh đang được dùng: xoá một ảnh không ai trỏ tới thì không thể sinh ra
  // chỗ hỏng nào, và phép quét cả site không đáng chạy cho mỗi lần dọn thư viện.
  let orphans: Awaited<ReturnType<typeof checkOrphans>>["issues"] = [];
  if (references.length > 0) {
    const url = MEDIA_URL_PREFIX + name;
    const report = await checkOrphans();
    orphans = report.issues.filter((issue) => issue.value === url);
  }

  return NextResponse.json({ ok: true, name, forced: references.length > 0, orphans });
}
