import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site-url";

/**
 * `/robots.txt`.
 *
 * Chặn `/admin` và `/preview` là phần đáng nói. Cả hai đã được `proxy.ts` chặn bằng phiên đăng
 * nhập, nên đây **không** phải hàng rào bảo mật — robots.txt không chặn được ai cả, nó chỉ là lời
 * đề nghị với bộ thu thập dữ liệu biết điều. Giá trị thật của hai dòng đó là ngăn địa chỉ nội bộ
 * lọt vào kết quả tìm kiếm dưới dạng trang lỗi đăng nhập, và tiết kiệm hạn mức thu thập cho những
 * URL thật sự có nội dung.
 *
 * Đúng vì thế mà nó không thay được `noindex` ở route xem trước: robots.txt nói "đừng ghé", còn
 * `noindex` nói "ghé rồi thì đừng lập chỉ mục" — trang bị chặn trong robots.txt vẫn có thể xuất
 * hiện trong kết quả nếu có nơi khác liên kết tới nó.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/admin/", "/preview/"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/").replace(/\/$/, ""),
  };
}
