/**
 * Địa chỉ gốc của site, cho `canonical`, thẻ Open Graph, JSON-LD và `sitemap.xml`.
 *
 * Bốn thứ đó đều cần **URL tuyệt đối** — đường dẫn tương đối trong `og:image` hay trong sitemap là
 * không hợp lệ, và Google bỏ qua chúng trong im lặng. Nên giá trị này phải tồn tại ở mọi môi
 * trường, kể cả khi chưa ai đặt biến.
 *
 * Thứ tự tra: `NEXT_PUBLIC_SITE_URL` (khai trong `.env.local` và trong phần Environment của
 * Render), rồi `RENDER_EXTERNAL_URL` (Render tự đặt sẵn, nên môi trường thật đúng ngay cả khi quên
 * khai), cuối cùng là localhost cho lúc phát triển.
 *
 * Bỏ dấu `/` cuối, vì mọi nơi gọi đều ghép tiếp một đường dẫn bắt đầu bằng `/` — không bỏ thì sinh
 * ra `https://site.vn//tin-tuc/bai`, một URL khác với URL thật dưới mắt công cụ tìm kiếm.
 */
export function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/** URL tuyệt đối từ một đường dẫn nội bộ. */
export function absoluteUrl(path: string): string {
  return siteUrl() + (path.startsWith("/") ? path : "/" + path);
}
