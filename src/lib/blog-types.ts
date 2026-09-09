/**
 * Hình dạng của một bài blog và danh mục blog.
 *
 * **Vì sao là loại nội dung riêng, không dùng lại `Post`.** `posts.json` là bản chụp CMS gốc của
 * *thẻ dự án*: bảy trường, không có thân bài, và 73 bản ghi trong đó đang được `ListProject` /
 * `ProjectSearch` hiển thị trên bảy trang của bản clone pixel-perfect. Nhồi thêm `content`,
 * `status`, `seo`, `autosave` vào đó là nhồi dữ liệu của mình vào bản chụp gốc — đúng thứ mà cả
 * `drafts.json` và `floating-buttons.json` đã tách ra để tránh. Blog vì thế có file riêng, và
 * `posts.json` không đổi một khoá nào.
 *
 * File này không import `node:` gì cả: màn soạn bài chạy trong trình duyệt cũng cần đúng những kiểu
 * này.
 */

/**
 * Tiền tố URL của blog.
 *
 * Không phải lựa chọn tự do: bản gốc đã đặt sẵn đường dẫn trong slug của bài — `posts.json` lưu
 * `"tin-tuc/vi-sao-..."` và `NewsList` render `href={"/" + item.slug}`. Đổi sang tiền tố khác là tự
 * bỏ đi phần SEO mà những URL ấy đã có. Nên hằng số này là thứ đọc ra từ dữ liệu, không phải thứ
 * chọn ra.
 */
export const BLOG_BASE = "tin-tuc";

export type BlogStatus = "draft" | "published" | "scheduled" | "trashed";

export type BlogSeo = {
  /** Để trống thì dùng `title` của bài. */
  title: string;
  description: string;
  /** Để trống thì dùng `thumbnail`. */
  ogImage: string;
  /** Để trống thì dùng chính URL của bài. */
  canonical: string;
};

/**
 * Bản tự lưu, tách hẳn khỏi nội dung thật.
 *
 * Đây là chỗ duy nhất trong cả bản thiết kế mà một bản sao dữ liệu được chấp nhận, và lý do rất
 * hẹp: tự lưu phải chạy được cả khi bài **đang xuất bản**, mà ghi thẳng vào `content` lúc đó nghĩa
 * là mỗi 60 giây lại đẩy một câu viết dở ra trang thật. Ghi ra ô riêng thì "tự lưu không bao giờ
 * đổi trang công khai" là điều đúng theo cấu trúc, giống hệt lý do `drafts.json` tồn tại.
 *
 * Bấm Lưu hoặc Xuất bản thì ô này bị xoá: nó đã hết việc, và để lại thì lần mở sau sẽ hỏi khôi phục
 * một bản cũ hơn thứ vừa lưu.
 */
export type BlogAutosave = {
  title: string;
  excerpt: string;
  content: string;
  at: string;
};

export type BlogPost = {
  id: number;
  /** Slug trần, không có tiền tố: `vi-sao-...`. URL đầy đủ do `blogHref()` dựng. */
  slug: string;
  title: string;
  excerpt: string;
  /** Thân bài — HTML **đã** đi qua `sanitizeHtml` trước khi chạm đĩa. */
  content: string;
  /** Ảnh đại diện, dùng cho thẻ ở danh sách và làm `ogImage` mặc định. */
  thumbnail: string;
  categoryIds: number[];
  tags: string[];
  status: BlogStatus;
  createdAt: string;
  updatedAt: string;
  /** Lần xuất bản đầu tiên — cái mà `datePublished` của JSON-LD dùng. */
  publishedAt: string | null;
  scheduledAt: string | null;
  trashedAt: string | null;
  seo: BlogSeo;
  autosave: BlogAutosave | null;
};

export type BlogCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

/**
 * Thẻ bài viết như `NewsList` cần.
 *
 * Đúng hình dạng `ListItem` của bản gốc (`id`/`name`/`slug`/`backgroundImg`) chứ không phải hình
 * dạng của `BlogPost`, và `slug` đã mang sẵn tiền tố — để `NewsList` không phải biết blog là gì.
 * Component đó là bản port pixel-perfect; nó nhận thẻ, không nhận khái niệm mới.
 */
export type BlogCard = {
  id: number;
  name: string;
  slug: string;
  backgroundImg?: string;
};

/** URL công khai của một bài. */
export function blogHref(slug: string): string {
  return `/${BLOG_BASE}/${slug}`;
}
