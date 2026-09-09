import type { MetadataRoute } from "next";

import { readPublicBlogPosts } from "@/lib/blog-store";
import { blogHref } from "@/lib/blog-types";
import { getCategories, getPosts } from "@/lib/content-store";
import { categoryHref } from "@/lib/link";
import { absoluteUrl } from "@/lib/site-url";

/**
 * `/sitemap.xml`, dựng từ đúng dữ liệu mà trang công khai đọc.
 *
 * Chỉ gồm **những gì thật sự truy cập được**: 17 trang đang hiển thị, 77 trang chi tiết dự án, và
 * bài blog đã xuất bản. Dự án chỉ vào đây khi nó **có thân trang** — không có thì route trả 404,
 * và nộp cho Google một URL 404 là cách nhanh nhất để mất tín nhiệm thu thập dữ liệu. Bài
 * nháp, bài hẹn giờ chưa tới hạn và bài trong thùng rác không có mặt — `readPublicBlogPosts()` lọc
 * sẵn, nên điều đó đúng theo cấu trúc chứ không phải nhờ một phép lọc chép lại ở đây. Nộp cho
 * Google một URL trả 404 là cách nhanh nhất để mất tín nhiệm thu thập dữ liệu.
 *
 * Vòng đời trùng với hai route của blog (60 giây) vì lý do y hệt: một bài hẹn giờ tới hạn phải vào
 * được sitemap mà không cần deploy.
 */
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, projects, posts] = await Promise.all([
    getCategories(),
    getPosts(),
    readPublicBlogPosts(),
  ]);

  const pages: MetadataRoute.Sitemap = categories
    .filter((category) => category.isDisplay !== false)
    .map((category) => ({
      // `categoryHref` là chỗ duy nhất biết `home` ánh xạ về `/`; dựng đường dẫn ở đây bằng tay sẽ
      // nộp cho Google một `/home` mà site không có.
      url: absoluteUrl(categoryHref(category.slug)),
      changeFrequency: "monthly",
      priority: category.slug === "home" ? 1 : 0.8,
    }));

  // Điều kiện `body` không phải cho chắc: nó là đúng điều kiện mà `/du-an/[...slug]` dùng để quyết
  // định trả trang hay trả 404, nên hai chỗ không thể lệch nhau.
  const projectPages: MetadataRoute.Sitemap = projects
    .filter((project) => project.body?.length)
    .map((project) => ({
      url: absoluteUrl("/" + project.slug),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const articles: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(blogHref(post.slug)),
    lastModified: post.updatedAt || undefined,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...projectPages, ...articles];
}
