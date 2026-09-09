import "server-only";

import { isPublicPost, sortByNewest } from "./blog-schema";
import type { BlogCategory, BlogPost } from "./blog-types";
import { getContent, writeContentFile } from "./content-store";

/**
 * Đọc và ghi bài blog.
 *
 * Mỏng có chủ ý: mọi việc nặng đã nằm ở `content-store.ts` — bộ nhớ đệm theo mtime, ghi qua file
 * tạm rồi `rename` (nên người đọc không bao giờ bắt gặp file dở dang), và kiểu chuỗi hoá riêng cho
 * từng file. Dựng một kho riêng cho blog sẽ là dựng lại đúng ba thứ đó, và bản thứ hai là bản sẽ
 * lệch. Ở đây chỉ còn phần thuộc về blog: tìm theo slug, cấp id mới, lọc bài công khai.
 */

export async function readBlogPosts(): Promise<BlogPost[]> {
  return (await getContent()).blogPosts;
}

export async function readBlogCategories(): Promise<BlogCategory[]> {
  return (await getContent()).blogCategories;
}

export async function writeBlogPosts(posts: BlogPost[]): Promise<void> {
  await writeContentFile("blogPosts", posts);
}

export async function writeBlogCategories(categories: BlogCategory[]): Promise<void> {
  await writeContentFile("blogCategories", categories);
}

export async function findBlogPost(id: number): Promise<BlogPost | undefined> {
  return (await readBlogPosts()).find((post) => post.id === id);
}

/**
 * Bài công khai theo slug — thứ route `/tin-tuc/[slug]` dùng.
 *
 * Bài trong thùng rác **không** tìm thấy ở đây, kể cả khi gõ đúng URL cũ: "chuyển vào thùng rác"
 * phải có nghĩa là biến mất khỏi trang thật ngay, nếu không thì nút đó không làm được việc mà
 * người dùng nghĩ nó làm.
 */
export async function findPublicBlogPost(slug: string): Promise<BlogPost | undefined> {
  const now = Date.now();
  return (await readBlogPosts()).find((post) => post.slug === slug && isPublicPost(post, now));
}

/** Bài đang được phép hiện, mới nhất trước. */
export async function readPublicBlogPosts(): Promise<BlogPost[]> {
  const now = Date.now();
  return sortByNewest((await readBlogPosts()).filter((post) => isPublicPost(post, now)));
}

/**
 * Id kế tiếp: lớn nhất cộng một, **kể cả** bài trong thùng rác.
 *
 * Không dùng `length + 1`: xoá một bài rồi tạo bài mới sẽ cấp lại đúng id vừa mất, và nếu có chỗ
 * nào còn trỏ tới id cũ thì nó âm thầm trỏ sang bài khác — một kiểu hỏng khó lần ra hơn nhiều so
 * với một tham chiếu mồ côi, vì nó *có* dữ liệu để hiện, chỉ là dữ liệu sai.
 */
export function nextBlogId(posts: { id: number }[]): number {
  return posts.reduce((max, post) => Math.max(max, post.id), 0) + 1;
}

/** Các slug đã bị dùng, trừ bài đang sửa — để `uniqueSlug` không tránh chính nó. */
export function takenSlugs(posts: BlogPost[], exceptId?: number): Set<string> {
  return new Set(posts.filter((post) => post.id !== exceptId).map((post) => post.slug));
}
