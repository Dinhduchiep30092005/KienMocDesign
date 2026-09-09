import { readBlogCategories, readBlogPosts } from "@/lib/blog-store";

import CategoryEditor from "./CategoryEditor";

/**
 * Danh mục **bài blog** — tách hẳn khỏi 17 trang trong `categories.json`.
 *
 * Task 08 phần B3 nói rõ là không được trộn hai thứ, và lý do rất cụ thể: `categories.json` là bản
 * chụp CMS gốc, mỗi bản ghi ở đó ứng với một route có thật (`/du-an`, `/tin-tuc`) và mang cả cây
 * menu, `sortOrder`, `align`, `body`. Một "danh mục blog" thì không có route riêng, không có khối
 * nội dung, và không được xuất hiện trên thanh menu. Nhét chúng chung một file sẽ cần một cờ phân
 * biệt mà **mọi** nơi đọc file đó phải nhớ kiểm — `buildMenu`, `ProjectFilter`, trình sửa trang,
 * sitemap. Một cờ mà bốn chỗ phải nhớ là một cờ sẽ bị quên ở chỗ thứ năm.
 */
export default async function BlogCategoriesScreen() {
  const [categories, posts] = await Promise.all([readBlogCategories(), readBlogPosts()]);

  // Số bài của từng danh mục — thứ quyết định lời cảnh báo lúc xoá có ý nghĩa hay không.
  const counts: Record<number, number> = {};
  for (const post of posts) {
    for (const id of post.categoryIds) counts[id] = (counts[id] ?? 0) + 1;
  }

  return (
    <>
      <h1 className="adm-page-title">Danh mục bài blog</h1>
      <p className="adm-page-sub">
        Dùng để nhóm bài viết. Đây <strong>không phải</strong> danh mục của 17 trang trên thanh menu
        — hai thứ đó cố ý tách riêng.
      </p>

      <CategoryEditor categories={categories} counts={counts} />
    </>
  );
}
