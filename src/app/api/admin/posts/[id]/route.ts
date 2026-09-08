import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, readText, unknownFields } from "@/lib/admin-patch";
import { getContent, writeContentFile } from "@/lib/content-store";
import { POST_SLUG_HINT, isValidPostSlug } from "@/lib/slug";

/**
 * Quick edits for one post. A post in this CMS is only ever a card — the list blocks read `name`,
 * `slug` and `backgroundImg` out of it and nothing else — so these three fields are the whole of it.
 * `categoryId` stays out of the whitelist: moving a post between sections changes which list blocks
 * resolve it, and that belongs with the block editor rather than an inline row edit.
 */
const ALLOWED = ["name", "slug", "backgroundImg"] as const;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ALLOWED);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép sửa trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Id bài viết không hợp lệ" }, { status: 400 });
  }

  const { posts } = await getContent();
  const target = posts.find((p) => p.id === id);
  if (!target) {
    return NextResponse.json({ error: `Không tìm thấy bài viết #${id}` }, { status: 404 });
  }

  const changes: { name?: string; slug?: string; backgroundImg?: string } = {};

  if ("name" in parsed.body) {
    const name = readText(parsed.body.name);
    if (name === null) {
      return NextResponse.json({ error: "Tên bài viết không được để trống" }, { status: 400 });
    }
    changes.name = name;
  }

  if ("slug" in parsed.body) {
    const slug = readText(parsed.body.slug);
    if (slug === null) {
      return NextResponse.json({ error: "Slug không được để trống" }, { status: 400 });
    }
    if (!isValidPostSlug(slug)) {
      return NextResponse.json({ error: POST_SLUG_HINT }, { status: 400 });
    }
    // Compared against every *other* post, so resubmitting a post's own slug is not a clash.
    if (posts.some((p) => p.id !== id && p.slug === slug)) {
      return NextResponse.json(
        { error: `Slug "${slug}" đã được dùng cho một bài viết khác` },
        { status: 409 },
      );
    }
    changes.slug = slug;
  }

  if ("backgroundImg" in parsed.body) {
    const image = parsed.body.backgroundImg;
    if (typeof image !== "string") {
      return NextResponse.json({ error: "Ảnh bìa phải là một đường dẫn" }, { status: 400 });
    }
    const trimmed = image.trim();
    // Only site-relative paths: the clone serves its own assets and an external URL would both
    // leak referrers and break the moment that host changes.
    if (trimmed !== "" && !trimmed.startsWith("/")) {
      return NextResponse.json(
        { error: "Ảnh bìa phải là đường dẫn nội bộ, bắt đầu bằng /" },
        { status: 400 },
      );
    }
    changes.backgroundImg = trimmed;
  }

  if (Object.keys(changes).length === 0) {
    return NextResponse.json({ error: "Không có trường nào để cập nhật" }, { status: 400 });
  }

  const updated = posts.map((p) => (p.id === id ? { ...p, ...changes } : p));
  await writeContentFile("posts", updated);

  // A post can be referenced by list blocks on several pages, so scope the refresh to everything.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, changes });
}
