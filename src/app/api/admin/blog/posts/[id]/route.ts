import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { blogValidationContext, saveBlogPosts, summarizeBlogChange } from "@/lib/blog-actions";
import {
  applyBlogInput,
  blogPostInputSchema,
  suggestSlug,
  uniqueSlug,
  validateBlogPost,
} from "@/lib/blog-schema";
import { readBlogPosts, takenSlugs } from "@/lib/blog-store";
import { checkOrphans } from "@/lib/orphan-check";
import { referencesTo } from "@/lib/orphan-scan";

/** Id từ URL, hoặc `null` nếu không phải số nguyên. */
function readId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) ? id : null;
}

/**
 * Sửa một bài.
 *
 * Nhận cả bản ghi (không phải từng trường) vì trình soạn bài giữ cả bài trong state và gửi nguyên
 * đi — nhưng những trường **máy chủ sở hữu** (`id`, `createdAt`, `publishedAt`, `updatedAt`,
 * `trashedAt`) không nằm trong schema đầu vào, nên client không đặt được chúng. Đó là ranh giới
 * thật: gửi cả bản ghi thì tiện, gửi được cả *ngày đăng của mình* thì không.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = readId((await params).id);
  if (id === null) return NextResponse.json({ error: "Id bài viết không hợp lệ" }, { status: 400 });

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
  const previous = posts.find((post) => post.id === id);
  if (!previous) {
    return NextResponse.json({ error: `Không tìm thấy bài #${id}` }, { status: 404 });
  }

  const wanted = shape.data.slug.trim() || suggestSlug(shape.data.title);
  const slug = uniqueSlug(wanted, takenSlugs(posts, id));

  const { post, removedTags } = applyBlogInput(previous, { ...shape.data, slug });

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

  const commit = await saveBlogPosts(
    posts.map((entry) => (entry.id === id ? post : entry)),
    "blog",
    post.slug,
    summarizeBlogChange(previous, post),
  );

  return NextResponse.json({ ok: true, post, warnings, removedTags, commit });
}

/**
 * Xoá: mặc định là **chuyển vào thùng rác**, `?permanent=1` mới xoá hẳn.
 *
 * Đây là chỗ WordPress làm đúng và đáng bắt chước — xoá nhầm bài là lỗi phổ biến, và một thao tác
 * một-cú-bấm không hoàn tác được là thao tác sẽ có ngày gây tiếc nuối. Chuyển vào thùng rác thì bài
 * biến mất khỏi trang thật ngay (`isPublicPost` loại `trashed`) mà dữ liệu vẫn còn nguyên.
 *
 * Chỉ khi xoá **vĩnh viễn** mới chạy phép quét tham chiếu ngược, và chạy *trước* khi xoá: nếu còn
 * khối nào trỏ tới bài này thì `resolveItems` sẽ bỏ qua id đó trong im lặng và thẻ biến mất khỏi
 * trang mà không ai được báo. Từ chối kèm danh sách chỗ đang trỏ tới, đòi `?force=1` để đi tiếp —
 * cùng luật với xoá ảnh đang được dùng.
 */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = readId((await params).id);
  if (id === null) return NextResponse.json({ error: "Id bài viết không hợp lệ" }, { status: 400 });

  const posts = await readBlogPosts();
  const target = posts.find((post) => post.id === id);
  if (!target) return NextResponse.json({ error: `Không tìm thấy bài #${id}` }, { status: 404 });

  const url = new URL(request.url);
  const permanent = url.searchParams.get("permanent") === "1";
  const force = url.searchParams.get("force") === "1";

  if (!permanent) {
    const now = new Date().toISOString();
    const trashed = { ...target, status: "trashed" as const, trashedAt: now, updatedAt: now };
    const commit = await saveBlogPosts(
      posts.map((post) => (post.id === id ? trashed : post)),
      "blog",
      trashed.slug,
      `Chuyển vào thùng rác: "${trashed.title || trashed.slug}"`,
    );
    return NextResponse.json({ ok: true, post: trashed, commit });
  }

  // `blog-<id>`, **không** phải `post-<id>`: `post-` là không gian id của `posts.json` (73 thẻ dự
  // án), và hai không gian id đó chồng lên nhau — hỏi nhầm tiền tố sẽ báo động vì một dự án trùng
  // số, rồi từ chối xoá một bài blog mà chẳng có ai trỏ tới.
  const uses = referencesTo(await checkOrphans(), `blog-${id}`);
  if (uses.length && !force) {
    return NextResponse.json(
      {
        error:
          `Bài này đang được ${uses.length} khối trỏ tới. Xoá vĩnh viễn sẽ làm những mục đó ` +
          "biến mất khỏi trang mà không có thông báo nào.",
        references: uses,
      },
      { status: 409 },
    );
  }

  const commit = await saveBlogPosts(
    posts.filter((post) => post.id !== id),
    "blog",
    target.slug,
    `Xoá vĩnh viễn: "${target.title || target.slug}"`,
  );

  return NextResponse.json({ ok: true, deleted: id, forced: uses.length > 0, commit });
}
