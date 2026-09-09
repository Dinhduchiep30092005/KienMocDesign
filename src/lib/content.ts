import type { BlogCard } from "./blog-types";
import type { ListItem, Post, ClientCategory } from "./types";

/**
 * Constants and pure helpers shared by server and client code.
 *
 * The actual CMS payloads used to be `import`ed here from `src/data/*.json`, which baked them into
 * the build. They now live in `content-store.ts` (server, reads from disk at runtime) and reach
 * client components through `ContentProvider`. Keep this module free of `node:` imports — half the
 * section components are `"use client"` and import from it.
 */

export const CONTACT_TYPE = {
  email: 0,
  phone: 1,
  address: 2,
  website: 3,
  mapUrl: 4,
} as const;

export const DEFAULT_NO_IMAGE = "/assets/defaultNoImage_large-DToltCLk.png";

/**
 * Rút đoạn mô tả ngắn của một thẻ ra từ `body` của bài nó trỏ tới — bản port của hàm nội bộ mà
 * `NewsFeature` dùng cho dòng chữ dưới tiêu đề mỗi thẻ.
 *
 * Giữ nguyên từng bước của bản gốc, kể cả những chỗ trông như thiếu sót: chỉ lấy khối **đầu tiên**
 * có `props.content` (không phải khối có nhiều chữ nhất, cũng không nối các khối lại), gỡ thẻ bằng
 * đúng biểu thức chính quy đó, rồi `trim`. `body` hỏng hay không phải mảng thì trả chuỗi rỗng —
 * thẻ vẫn hiện, chỉ mất dòng mô tả.
 *
 * Bản gốc chạy hàm này ở trình duyệt trên `item.body`; bản port gọi nó ở máy chủ khi dựng payload,
 * nên `body` không phải đi theo xuống trình duyệt. Kết quả trả về là một chuỗi như nhau.
 */
export function bodyExcerpt(body: unknown): string {
  try {
    // Ảnh chụp trong repo lưu `body` đã parse; CMS gốc trả về chuỗi JSON. Nhận cả hai để hàm này
    // dùng được cho dữ liệu vừa lấy từ API lẫn dữ liệu đã nằm trên đĩa.
    const blocks: unknown = typeof body === "string" ? JSON.parse(body) : body;
    if (!Array.isArray(blocks)) return "";
    const first = (blocks as { props?: { content?: unknown } }[]).find(
      (block) => typeof block?.props?.content === "string" && block.props.content !== "",
    );
    if (!first) return "";
    return String(first.props?.content)
      .replace(/<\/?[^>]+(>|$)/g, "")
      .trim();
  } catch {
    return "";
  }
}

/** The lists `resolveItems` looks ids up in. */
export type ItemSource = {
  posts: (Pick<Post, "id" | "name" | "slug" | "backgroundImg"> & { excerpt?: string })[];
  categories: (Pick<ClientCategory, "id" | "name" | "slug" | "backgroundImg"> & {
    excerpt?: string;
  })[];
  /**
   * Bài blog đã công khai (Task 08). Không có trong bản gốc, nên để tuỳ chọn: nơi gọi nào chưa
   * truyền thì `blog-…` đơn giản không khớp gì, đúng như trước khi có blog.
   */
  blogPosts?: BlogCard[];
};

/**
 * Port of the shared `loadByIds` used by ProjectSearch / ListProject / NewsList: ids arrive as
 * "post-<id>" or "cat-<id>" strings and resolve, in the given order, against posts or categories.
 * An array of plain objects is passed through untouched, same as the original.
 *
 * `blog-<id>` là tiền tố thứ ba, thêm ở Task 08. Nó phải là một không gian id **riêng** chứ không
 * dùng chung `post-`: `posts.json` và `blog-posts.json` đánh số độc lập, nên `post-1` và bài blog
 * số 1 là hai thứ khác nhau, và gộp chúng lại sẽ khiến một khối trỏ tới dự án số 1 bỗng hiện ra
 * một bài blog — một kiểu hỏng tệ hơn cả tham chiếu mồ côi, vì nó *có* nội dung để hiện.
 */
export function resolveItems(source: ItemSource, ids: unknown): ListItem[] {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  if (typeof ids[0] === "object" && ids[0] !== null) return ids as ListItem[];

  const out: ListItem[] = [];
  for (const raw of ids) {
    if (typeof raw !== "string") continue;
    if (raw.startsWith("post-")) {
      const id = Number(raw.slice(5));
      const post = source.posts.find((p) => p.id === id);
      if (post) {
        out.push({
          id: post.id,
          name: post.name,
          slug: post.slug,
          backgroundImg: post.backgroundImg,
          excerpt: post.excerpt,
        });
      }
    } else if (raw.startsWith("cat-")) {
      const id = Number(raw.slice(4));
      const cat = source.categories.find((c) => c.id === id);
      if (cat) {
        out.push({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          backgroundImg: cat.backgroundImg,
          excerpt: cat.excerpt,
        });
      }
    } else if (raw.startsWith("blog-")) {
      const id = Number(raw.slice(5));
      // `blogPosts` chỉ chứa bài đã công khai (lọc ở `getClientContent`), nên ghim một bài rồi
      // chuyển nó về nháp sẽ khiến nó biến mất khỏi khối — đúng điều mong muốn.
      const entry = source.blogPosts?.find((b) => b.id === id);
      if (entry) {
        out.push({ id: entry.id, name: entry.name, slug: entry.slug, backgroundImg: entry.backgroundImg });
      }
    }
  }
  return out;
}
