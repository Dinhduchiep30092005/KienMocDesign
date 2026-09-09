import { getContent } from "@/lib/content-store";

import ProjectsTable, { type CategoryOption } from "./ProjectsTable";

/**
 * Dự án có **hai** phần sửa được, và màn hình này là phần thứ nhất. Các khối danh sách trên trang
 * công khai chỉ đọc `name`, `slug` và `backgroundImg` — đúng bằng những gì Sửa nhanh cho sửa. Phần
 * thứ hai là thân trang chi tiết `/du-an/…`, một mảng khối y như trang danh mục, và nó có trình sửa
 * riêng ở `/admin/projects/<id>` dùng chung `BlockEditor`.
 *
 * Màn hình này từng nằm ở `/admin/posts`. Task 08 lấy đường dẫn đó cho hệ thống blog, nên nó dời
 * sang đây thay vì bị bỏ — 73 bản ghi trong `posts.json` là nội dung đang chạy trên bảy trang, và
 * chúng vẫn cần sửa được. Đây cũng là ranh giới giữa hai loại nội dung: dự án là thẻ dẫn tới thư
 * viện ảnh, bài blog là văn bản dài có thân bài, danh mục và SEO riêng.
 *
 * Không có cột "sửa lần cuối" vì dữ liệu CMS gốc không mang mốc thời gian nào.
 */
export default async function AdminProjectsScreen() {
  const { posts, categories } = await getContent();

  // Only sections that actually hold posts become filter options; the other 15 categories would be
  // dead entries in the dropdown.
  const used = new Set(
    posts.map((p) => p.categoryId).filter((id): id is number => id !== undefined),
  );
  const options: CategoryOption[] = categories
    .filter((c) => used.has(c.id))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((c) => ({ id: c.id, name: c.name }));

  return (
    <>
      <h1 className="adm-page-title">Dự án</h1>
      <p className="adm-page-sub">
        {posts.length} thẻ dự án hiện trong các khối danh sách của trang Dự án và các trang con.
        <strong> Sửa nhanh</strong> sửa phần thẻ; <strong>Sửa trang chi tiết</strong> mở trình sửa
        khối của trang <code className="adm-code">/du-an/…</code> tương ứng, có nháp, xem trước và
        lịch sử như trình sửa trang. Bài viết có thân bài nằm ở mục <strong>Bài blog</strong>.
      </p>

      <ProjectsTable
        posts={posts.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          backgroundImg: p.backgroundImg,
          categoryId: p.categoryId,
        }))}
        categories={options}
      />
    </>
  );
}
