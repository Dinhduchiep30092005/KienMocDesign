import "server-only";

import { revalidatePath } from "next/cache";

import { recordChange } from "./admin-sync";
import type { AuditAction } from "./audit-log";
import type { BlogValidationContext } from "./blog-schema";
import { writeBlogCategories, writeBlogPosts } from "./blog-store";
import type { BlogCategory, BlogPost } from "./blog-types";
import type { CommitResult } from "./admin-types";
import { getContent } from "./content-store";
import { listMedia, listOriginalAssetImages } from "./media";

/**
 * Bước chung của mọi lần ghi dữ liệu blog: ghi file, ghi nhật ký, commit, làm mới trang.
 *
 * Có mặt vì lý do mà `admin-sync.ts` đã nêu ở một tầng cao hơn — bốn endpoint của blog (tạo, sửa,
 * hàng loạt, danh mục) đều phải làm đúng bốn việc này theo đúng thứ tự này, và endpoint thứ hai nào
 * tự làm lấy sẽ là endpoint quên mất một việc. Ở đây thường là quên `revalidatePath`, thứ chỉ lộ ra
 * khi có người mở trang thật và thấy nội dung cũ.
 */

export const BLOG_POSTS_FILE = "src/data/blog-posts.json";
export const BLOG_CATEGORIES_FILE = "src/data/blog-categories.json";

/**
 * Bối cảnh kiểm tra, đọc lại từ đĩa **ngay lúc lưu**.
 *
 * Không nhận từ yêu cầu HTTP, và không dùng ảnh chụp lúc mở màn hình: người viết mở tab soạn bài cả
 * buổi, trong lúc đó một danh mục có thể bị xoá hoặc một ảnh bị gỡ khỏi thư viện ở tab khác. Cùng
 * lý do với `validationContext()` của phía trang.
 */
export async function blogValidationContext(exceptId?: number): Promise<BlogValidationContext> {
  const [content, media, assets] = await Promise.all([
    getContent(),
    listMedia(),
    listOriginalAssetImages(),
  ]);

  return {
    others: content.blogPosts
      .filter((post) => post.id !== exceptId)
      .map((post) => ({ id: post.id, slug: post.slug, title: post.title })),
    categoryIds: new Set(content.blogCategories.map((category) => category.id)),
    images: new Set([...media.map((item) => item.url), ...assets]),
  };
}

/** Ghi danh sách bài, rồi đồng bộ. Trả kết quả commit để giao diện nói được "đã lên remote chưa". */
export async function saveBlogPosts(
  posts: BlogPost[],
  action: AuditAction,
  target: string,
  summary: string,
): Promise<CommitResult> {
  await writeBlogPosts(posts);
  const commit = await recordChange(action, target, summary, [BLOG_POSTS_FILE]);
  // Phạm vi cả layout: thẻ bài blog nằm trong `ContentProvider` mà layout đổ xuống, nên một bài mới
  // ảnh hưởng tới `/tin-tuc`, tới trang chi tiết, và tới `sitemap.xml` cùng lúc.
  revalidatePath("/", "layout");
  return commit;
}

export async function saveBlogCategories(
  categories: BlogCategory[],
  summary: string,
): Promise<CommitResult> {
  await writeBlogCategories(categories);
  const commit = await recordChange("blog-category", "blog", summary, [BLOG_CATEGORIES_FILE]);
  revalidatePath("/", "layout");
  return commit;
}

/** Một câu mô tả thay đổi, cho nhật ký và cho lời nhắn commit. */
export function summarizeBlogChange(
  previous: BlogPost | undefined,
  next: BlogPost,
): string {
  if (!previous) return `Tạo bài "${next.title || next.slug}"`;

  const parts: string[] = [];
  if (previous.status !== next.status) parts.push(`${previous.status} → ${next.status}`);
  if (previous.title !== next.title) parts.push("đổi tiêu đề");
  if (previous.slug !== next.slug) parts.push(`slug ${previous.slug} → ${next.slug}`);
  if (previous.content !== next.content) parts.push("sửa nội dung");
  if (previous.thumbnail !== next.thumbnail) parts.push("đổi ảnh đại diện");
  if (JSON.stringify(previous.categoryIds) !== JSON.stringify(next.categoryIds)) {
    parts.push("đổi danh mục");
  }
  if (JSON.stringify(previous.seo) !== JSON.stringify(next.seo)) parts.push("sửa SEO");

  const what = parts.length ? parts.join(", ") : "không có thay đổi";
  return `Bài "${next.title || next.slug}": ${what}`;
}
