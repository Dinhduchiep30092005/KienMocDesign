import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { currentOperator } from "@/lib/audit-log";
import { blogValidationContext, saveBlogPosts, summarizeBlogChange } from "@/lib/blog-actions";
import {
  applyBlogInput,
  blogPostInputSchema,
  emptyBlogPost,
  suggestSlug,
  uniqueSlug,
  validateBlogPost,
} from "@/lib/blog-schema";
import { nextBlogId, readBlogPosts, takenSlugs } from "@/lib/blog-store";

/**
 * Danh sách và tạo mới bài blog.
 *
 * `GET` trả **toàn bộ** bài, kể cả nháp và thùng rác: đây là màn hình quản trị, và cái bảng đó
 * chính là chỗ duy nhất nhìn thấy được bài chưa xuất bản. Việc lọc theo tab do phía giao diện làm —
 * số bài ở đây tính bằng trăm chứ không phải bằng vạn, nên phân trang phía máy chủ chỉ thêm một
 * đường cho dữ liệu lệch nhau mà không đổi được gì về tốc độ.
 *
 * Thân bài (`content`) **không** bị cắt khỏi phản hồi dù bảng không cần: cắt đi thì trình sửa phải
 * gọi thêm một lượt nữa khi mở bài, và hai đường đọc cho cùng một bản ghi là hai đường sẽ lệch.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireSession();
  if (denied) return denied;

  return NextResponse.json({ ok: true, posts: await readBlogPosts() });
}

export async function POST(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ" }, { status: 400 });
  }

  const shape = blogPostInputSchema.safeParse(raw);
  if (!shape.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu sai hình dạng",
        messages: shape.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      },
      { status: 400 },
    );
  }

  const posts = await readBlogPosts();
  const id = nextBlogId(posts);

  // Slug trống thì suy ra từ tiêu đề, rồi tránh trùng. Bắt người viết tự nghĩ slug cho mỗi bài là
  // thêm một ô bắt buộc mà máy trả lời đúng được trong hầu hết trường hợp.
  const wanted = shape.data.slug.trim() || suggestSlug(shape.data.title);
  const slug = uniqueSlug(wanted, takenSlugs(posts));

  const { post, removedTags } = applyBlogInput(emptyBlogPost(id), { ...shape.data, slug });

  const { errors, warnings } = validateBlogPost(post, await blogValidationContext(id));
  if (Object.keys(errors).length) {
    return NextResponse.json(
      {
        error: "Bài viết chưa hợp lệ, chưa ghi gì xuống file",
        issues: errors,
        messages: Object.entries(errors).map(([key, message]) => `${key}: ${message}`),
      },
      { status: 422 },
    );
  }

  const next = [...posts, post];
  const commit = await saveBlogPosts(
    next,
    "blog",
    post.slug,
    summarizeBlogChange(undefined, post) + ` (bởi ${currentOperator()})`,
  );

  return NextResponse.json({ ok: true, post, warnings, removedTags, commit });
}
