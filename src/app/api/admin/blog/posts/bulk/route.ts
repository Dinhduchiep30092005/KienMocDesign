import { NextResponse } from "next/server";
import { z } from "zod";

import { requireSession } from "@/lib/admin-auth";
import { saveBlogPosts } from "@/lib/blog-actions";
import { readBlogCategories, readBlogPosts } from "@/lib/blog-store";
import type { BlogPost } from "@/lib/blog-types";

/**
 * Thao tác hàng loạt trên bảng danh sách bài.
 *
 * Chỉ nhận bốn hành động có tên, chứ không nhận một mảng thay đổi tuỳ ý. Một endpoint "sửa hàng
 * loạt" nhận `{id, patch}` thì mạnh hơn nhưng nó bỏ qua toàn bộ tầng kiểm tra của `PATCH` — mà
 * bỏ qua tầng đó cho một bài thì chỉ hỏng một bài, cho năm mươi bài cùng lúc thì hỏng cả trang tin
 * tức trong một cú bấm. Bốn hành động dưới đây đều là những thay đổi **không cần kiểm tra lại nội
 * dung**: chúng chỉ đụng tới trạng thái và danh mục.
 *
 * `publish` cố ý **không** có trong danh sách. Xuất bản là lúc phải kiểm tra bài có nội dung chưa,
 * slug có trùng không, ảnh còn không — đúng những thứ `PATCH` làm. Cho phép xuất bản năm mươi bài
 * mà không kiểm gì là cách chắc chắn nhất để đẩy một bài rỗng ra trang thật.
 */
const bulkSchema = z.strictObject({
  ids: z.array(z.number().int()).min(1).max(500),
  action: z.enum(["trash", "restore", "draft", "setCategories"]),
  /** Chỉ dùng cho `setCategories`. */
  categoryIds: z.array(z.number().int()).max(20).optional(),
});

const ACTION_LABELS: Record<z.infer<typeof bulkSchema>["action"], string> = {
  trash: "chuyển vào thùng rác",
  restore: "khôi phục khỏi thùng rác",
  draft: "chuyển về nháp",
  setCategories: "đổi danh mục",
};

export async function POST(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ" }, { status: 400 });
  }

  const shape = bulkSchema.safeParse(raw);
  if (!shape.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu sai hình dạng",
        messages: shape.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      },
      { status: 400 },
    );
  }

  const { ids, action, categoryIds } = shape.data;

  if (action === "setCategories") {
    if (!categoryIds) {
      return NextResponse.json({ error: "Thiếu danh sách danh mục" }, { status: 400 });
    }
    const known = new Set((await readBlogCategories()).map((category) => category.id));
    const unknown = categoryIds.filter((id) => !known.has(id));
    if (unknown.length) {
      return NextResponse.json(
        { error: `Danh mục không tồn tại: ${unknown.join(", ")}` },
        { status: 422 },
      );
    }
  }

  const posts = await readBlogPosts();
  const wanted = new Set(ids);
  const now = new Date().toISOString();
  let touched = 0;

  const next = posts.map((post): BlogPost => {
    if (!wanted.has(post.id)) return post;
    touched += 1;

    switch (action) {
      case "trash":
        return { ...post, status: "trashed", trashedAt: now, updatedAt: now };
      case "restore":
        // Ra khỏi thùng rác thì về **nháp**, không về trạng thái cũ. Bài bị xoá nhầm rồi khôi phục
        // mà tự lên thẳng trang công khai là một bất ngờ khó chịu; để nháp thì người dùng tự quyết.
        return { ...post, status: "draft", trashedAt: null, updatedAt: now };
      case "draft":
        return { ...post, status: "draft", scheduledAt: null, trashedAt: null, updatedAt: now };
      case "setCategories":
        return { ...post, categoryIds: [...new Set(categoryIds ?? [])], updatedAt: now };
    }
  });

  if (touched === 0) {
    return NextResponse.json({ error: "Không có bài nào khớp" }, { status: 404 });
  }

  const summary = `${touched} bài: ${ACTION_LABELS[action]}`;
  const commit = await saveBlogPosts(next, "blog", "hàng loạt", summary);

  return NextResponse.json({ ok: true, touched, summary, commit });
}
