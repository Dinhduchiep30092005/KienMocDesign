import { publicationNow } from "@/lib/blog-schema";
import { readBlogCategories, readBlogPosts } from "@/lib/blog-store";

import BlogTable from "./BlogTable";

/**
 * Bảng danh sách bài blog — cửa vào chính của hệ thống viết bài.
 *
 * Đọc **toàn bộ** bài, kể cả nháp, hẹn giờ và thùng rác: đây là màn hình quản trị, và nó là chỗ duy
 * nhất nhìn thấy được những bài chưa công khai. Việc lọc theo tab do phía trình duyệt làm — số bài
 * ở đây tính bằng trăm, nên lọc phía máy chủ chỉ thêm một vòng gọi mạng cho mỗi lần bấm tab mà
 * không nhanh hơn được chút nào.
 *
 * Đường dẫn `/admin/posts` trước đây là bảng thẻ dự án; nó đã dời sang `/admin/projects`. Hai loại
 * nội dung tách hẳn nhau vì chúng khác nhau thật: dự án là thẻ dẫn tới thư viện ảnh, bài blog là
 * văn bản dài có thân bài, danh mục, trạng thái và SEO riêng.
 */
export default async function AdminBlogScreen() {
  const [posts, categories] = await Promise.all([readBlogPosts(), readBlogCategories()]);

  return (
    <>
      <h1 className="adm-page-title">Bài blog</h1>
      <p className="adm-page-sub">
        Viết, sửa và xuất bản bài cho mục Tin tức. Bài nháp và bài hẹn giờ không hiện trên trang
        thật nhưng xem trước được từ đây.
      </p>

      {/* Mốc thời gian tính một lần ở đây rồi truyền xuống — xem doc comment của `now` trong
          BlogTable: nó quyết định bài hẹn giờ nào đã tới hạn, và cả hai lần render phải cùng một số. */}
      <BlogTable posts={posts} categories={categories} now={publicationNow()} />
    </>
  );
}
