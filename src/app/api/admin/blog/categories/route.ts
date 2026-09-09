import { NextResponse } from "next/server";
import { z } from "zod";

import { requireSession } from "@/lib/admin-auth";
import { saveBlogCategories } from "@/lib/blog-actions";
import { blogCategoryInputSchema, validateBlogCategories } from "@/lib/blog-schema";
import { readBlogCategories, readBlogPosts, writeBlogPosts } from "@/lib/blog-store";
import type { BlogCategory } from "@/lib/blog-types";

/**
 * Danh mục bài blog — thêm, sửa, xoá, tất cả trong một lần ghi.
 *
 * Nhận **cả danh sách** thay vì từng danh mục một, cùng lý do với màn hình Menu: gửi cả danh sách
 * thì thứ tự và tập hợp là một trạng thái nhất quán, còn ba lời gọi riêng lẻ có thể dừng giữa chừng
 * và để lại một trạng thái không ai định tạo ra.
 *
 * Danh mục mới mang `id: null`; máy chủ cấp số. Client tự chọn id là client tự chọn cách trùng với
 * một danh mục đã có.
 */
const payloadSchema = z.strictObject({
  categories: z.array(blogCategoryInputSchema).max(100),
  /**
   * Bài của danh mục bị xoá sẽ chuyển sang danh mục này; `null` nghĩa là gỡ khỏi mọi danh mục.
   *
   * Bắt buộc phải nói rõ, vì mặc định im lặng ở đây là mặc định tệ: xoá một danh mục có 30 bài mà
   * không nói gì thì 30 bài đó lặng lẽ rơi ra khỏi mọi danh sách.
   */
  reassignTo: z.number().int().nullable().optional(),
});

export async function PUT(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ" }, { status: 400 });
  }

  const shape = payloadSchema.safeParse(raw);
  if (!shape.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu sai hình dạng",
        messages: shape.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      },
      { status: 400 },
    );
  }

  const existing = await readBlogCategories();
  let nextId = existing.reduce((max, category) => Math.max(max, category.id), 0) + 1;

  const categories: BlogCategory[] = shape.data.categories.map((input) => ({
    id: input.id ?? nextId++,
    name: input.name.trim(),
    slug: input.slug.trim(),
    description: input.description.trim(),
  }));

  const { errors } = validateBlogCategories(categories);
  if (errors.length) {
    return NextResponse.json(
      { error: "Danh mục chưa hợp lệ, chưa ghi gì xuống file", messages: errors },
      { status: 422 },
    );
  }

  // Id do client gửi lên phải là id có thật: một id lạ nghĩa là client đang cố ghi đè một danh mục
  // không tồn tại, và im lặng tạo mới cho nó sẽ giấu mất một lỗi ở phía gọi.
  const known = new Set(existing.map((category) => category.id));
  const invented = shape.data.categories
    .map((input) => input.id)
    .filter((id): id is number => id !== null && !known.has(id));
  if (invented.length) {
    return NextResponse.json(
      { error: `Danh mục không tồn tại: ${invented.join(", ")}` },
      { status: 422 },
    );
  }

  /* --- bài của danh mục vừa bị xoá --- */

  const kept = new Set(categories.map((category) => category.id));
  const removed = existing.filter((category) => !kept.has(category.id)).map((c) => c.id);

  let moved = 0;
  if (removed.length) {
    const reassignTo = shape.data.reassignTo ?? null;
    if (reassignTo !== null && !kept.has(reassignTo)) {
      return NextResponse.json(
        { error: "Danh mục nhận bài chuyển sang không tồn tại" },
        { status: 422 },
      );
    }

    const posts = await readBlogPosts();
    const now = new Date().toISOString();
    const updated = posts.map((post) => {
      if (!post.categoryIds.some((id) => removed.includes(id))) return post;
      moved += 1;
      const rest = post.categoryIds.filter((id) => !removed.includes(id));
      const next = reassignTo === null ? rest : [...new Set([...rest, reassignTo])];
      return { ...post, categoryIds: next, updatedAt: now };
    });
    if (moved) await writeBlogPosts(updated);
  }

  const parts = [`${categories.length} danh mục`];
  if (removed.length) parts.push(`xoá ${removed.length}`);
  if (moved) parts.push(`chuyển ${moved} bài`);

  const commit = await saveBlogCategories(categories, parts.join(", "));

  return NextResponse.json({ ok: true, categories, moved, commit });
}
