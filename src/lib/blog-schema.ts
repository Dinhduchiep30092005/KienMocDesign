import { z } from "zod";

import { htmlToText, sanitizeHtml } from "./sanitize-html";
import { isValidCategorySlug, slugify } from "./slug";
import type { BlogCategory, BlogPost, BlogSeo, BlogStatus } from "./blog-types";

/**
 * Luật của một bài blog: slug, trạng thái, kiểm tra khi lưu.
 *
 * Thuần — không `node:`, không `server-only` — vì đúng những luật này phải chạy ở ba nơi: màn soạn
 * bài (báo lỗi ngay khi gõ), đường ghi phía máy chủ (hàng rào thật), và `npm run check:blog`. Cùng
 * một lối tách như `blockSchemas.ts` với `block-zod.ts`: một bản luật, ba nơi gọi.
 *
 * Ranh giới giữa **lỗi** và **cảnh báo** ở đây là ranh giới của Task 08 phần D3, và nó không phải
 * chuyện thẩm mỹ: lỗi chặn lưu, cảnh báo thì không. Thiếu mô tả ngắn hay ảnh thiếu `alt` làm bài
 * kém đi về SEO, nhưng chặn xuất bản vì mấy chuyện đó là cách chắc chắn để người viết bỏ hẳn công
 * cụ mà đăng tay lúc cần gấp.
 */

/* ------------------------------------------------------------------ slug */

/**
 * Slug bài viết là **một đoạn**, không có dấu `/`.
 *
 * Cùng luật với slug danh mục, và cố ý dùng lại đúng hàm đó chứ không chép: tiền tố `tin-tuc/` do
 * `blogHref()` ghép vào, nên slug mang sẵn dấu `/` sẽ đẻ ra `/tin-tuc/a/b` — một URL mà route
 * `/tin-tuc/[slug]` không bắt được, và bài sẽ 404 dù đã "xuất bản".
 */
export function isValidBlogSlug(slug: string): boolean {
  return isValidCategorySlug(slug);
}

export const BLOG_SLUG_HINT =
  "Slug chỉ gồm chữ cái không dấu, số và dấu gạch ngang — không có dấu / và không có khoảng trắng.";

/** Gợi ý slug từ tiêu đề, cắt ở ranh giới từ để không đứt giữa chừng. */
export function suggestSlug(title: string, max = 60): string {
  const base = slugify(title).replace(/\//g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (base.length <= max) return base;
  const cut = base.slice(0, max);
  const lastDash = cut.lastIndexOf("-");
  return (lastDash > max / 2 ? cut.slice(0, lastDash) : cut).replace(/-$/, "");
}

/** Slug chưa bị bài khác dùng; thêm `-2`, `-3`… nếu trùng. */
export function uniqueSlug(candidate: string, taken: ReadonlySet<string>): string {
  if (!taken.has(candidate)) return candidate;
  for (let n = 2; n < 500; n++) {
    const next = `${candidate}-${n}`;
    if (!taken.has(next)) return next;
  }
  return `${candidate}-${Date.now()}`;
}

/* ------------------------------------------------------------------ trạng thái */

/**
 * Trạng thái **thật sự** của bài lúc này.
 *
 * Đây là chỗ giải quyết chuyện lên lịch mà không cần cron job: bài `scheduled` có `scheduledAt` đã
 * qua thì tính là đã xuất bản. Task 08 phần C3 nêu hai cách và ưu tiên cách này — cron riêng trên
 * Render là một dịch vụ tính tiền thêm, và một dịch vụ nữa để hỏng.
 *
 * Cái giá của nó nằm ở chỗ khác và phải trả ở chỗ khác: trang công khai được prerender, nên "tới
 * giờ tự hiện" chỉ đúng nếu trang được dựng lại. Hai route của blog vì thế đặt `revalidate = 60`;
 * xem `src/app/(site)/tin-tuc/page.tsx`.
 */
export function effectiveStatus(
  post: Pick<BlogPost, "status" | "scheduledAt">,
  now = Date.now(),
): Exclude<BlogStatus, "scheduled"> {
  if (post.status === "trashed") return "trashed";
  if (post.status === "published") return "published";
  if (post.status === "scheduled") {
    const at = post.scheduledAt ? Date.parse(post.scheduledAt) : NaN;
    return Number.isFinite(at) && at <= now ? "published" : "draft";
  }
  return "draft";
}

/**
 * Mốc "bây giờ" dùng để quyết định bài hẹn giờ nào đã tới hạn.
 *
 * Là một hàm có tên chứ không phải `Date.now()` viết thẳng trong component, và không phải để né bộ
 * kiểm lint: chỗ **được phép** đọc đồng hồ là server component render theo từng yêu cầu, nơi giá trị
 * đọc ra được gửi kèm xuống trình duyệt nên lần hydrate dùng lại đúng con số đó. Đọc đồng hồ trong
 * một client component thì ngược lại — máy chủ và trình duyệt sẽ cho hai giá trị, và một bài vừa
 * tới giờ đăng sẽ nhảy tab ngay trước mắt người dùng.
 *
 * Gom vào một chỗ để ranh giới đó có tên gọi, và để chỗ gọi đọc lên là thấy ngay ý định.
 */
export function publicationNow(): number {
  return Date.now();
}

/** Bài này có được phép hiện trên trang công khai không. */
export function isPublicPost(
  post: Pick<BlogPost, "status" | "scheduledAt">,
  now = Date.now(),
): boolean {
  return effectiveStatus(post, now) === "published";
}

/** Thứ tự hiển thị: mới nhất trước, theo ngày đăng (chưa đăng thì theo ngày sửa). */
export function blogSortKey(post: BlogPost): number {
  const at = post.publishedAt ?? post.scheduledAt ?? post.updatedAt ?? post.createdAt;
  const parsed = at ? Date.parse(at) : NaN;
  return Number.isFinite(parsed) ? parsed : 0;
}

export function sortByNewest(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => blogSortKey(b) - blogSortKey(a));
}

/* ------------------------------------------------------------------ bài mới */

const EMPTY_SEO: BlogSeo = { title: "", description: "", ogImage: "", canonical: "" };

export function emptyBlogPost(id: number, now = new Date().toISOString()): BlogPost {
  return {
    id,
    slug: "",
    title: "",
    excerpt: "",
    content: "",
    thumbnail: "",
    categoryIds: [],
    tags: [],
    status: "draft",
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
    scheduledAt: null,
    trashedAt: null,
    seo: { ...EMPTY_SEO },
    autosave: null,
  };
}

/* ------------------------------------------------------------------ kiểm tra */

export type BlogValidationContext = {
  /** Các bài khác, để bắt slug trùng và tiêu đề trùng. */
  others?: Pick<BlogPost, "id" | "slug" | "title">[];
  /** Id danh mục blog có thật. */
  categoryIds?: ReadonlySet<number>;
  /** Đường dẫn ảnh có thật trên đĩa. */
  images?: ReadonlySet<string>;
};

export type BlogIssues = {
  errors: Record<string, string>;
  warnings: Record<string, string>;
};

/** Độ dài khuyến nghị của thẻ tiêu đề và mô tả — con số Google cắt ở khoảng đó. */
export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 160;

const IMG_TAG = /<img\b[^>]*>/gi;

/** Số ảnh trong thân bài không có `alt` có nghĩa. */
export function imagesMissingAlt(html: string): number {
  let missing = 0;
  for (const tag of html.match(IMG_TAG) ?? []) {
    const alt = tag.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const value = alt?.[1] ?? alt?.[2] ?? alt?.[3] ?? "";
    if (!value.trim()) missing += 1;
  }
  return missing;
}

/**
 * Lỗi và cảnh báo của một bài.
 *
 * Bài `draft` được để trống gần hết: người viết lưu nháp một cái tiêu đề rồi đi họp là chuyện bình
 * thường, và chặn lại ở đó là chặn đúng lúc bản nháp có ích nhất. Ràng buộc thật sự chỉ áp khi bài
 * ra công khai — `published` hoặc `scheduled`.
 */
export function validateBlogPost(post: BlogPost, context: BlogValidationContext = {}): BlogIssues {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};
  const goingPublic = post.status === "published" || post.status === "scheduled";

  if (!post.title.trim()) errors.title = "Bài viết phải có tiêu đề";

  const slug = post.slug.trim();
  if (!slug) {
    errors.slug = "Bài viết phải có slug";
  } else if (!isValidBlogSlug(slug)) {
    errors.slug = BLOG_SLUG_HINT;
  } else if (context.others?.some((other) => other.slug === slug)) {
    errors.slug = `Slug "${slug}" đã được dùng cho một bài khác`;
  } else if (slug.length > 75) {
    warnings.slug = `Slug dài ${slug.length} ký tự — URL ngắn dễ đọc và dễ chia sẻ hơn.`;
  }

  if (goingPublic && !htmlToText(post.content)) {
    errors.content = "Bài viết chưa có nội dung";
  }

  if (post.status === "scheduled") {
    const at = post.scheduledAt ? Date.parse(post.scheduledAt) : NaN;
    if (!Number.isFinite(at)) errors.scheduledAt = "Chọn ngày giờ đăng";
  }

  if (context.categoryIds) {
    const unknown = post.categoryIds.filter((id) => !context.categoryIds!.has(id));
    if (unknown.length) errors.categoryIds = `Danh mục không còn tồn tại: ${unknown.join(", ")}`;
  }

  if (context.images && post.thumbnail && !context.images.has(post.thumbnail)) {
    errors.thumbnail = "Ảnh đại diện không còn trong thư viện";
  }
  if (context.images && post.seo.ogImage && !context.images.has(post.seo.ogImage)) {
    errors["seo.ogImage"] = "Ảnh chia sẻ không còn trong thư viện";
  }

  /* --- cảnh báo: đúng cú pháp, lưu được, nhưng bài sẽ yếu về SEO --- */

  if (goingPublic && !post.excerpt.trim()) {
    warnings.excerpt =
      "Chưa có mô tả ngắn. Google thường lấy đoạn này làm dòng mô tả dưới tiêu đề.";
  }
  if (goingPublic && !post.thumbnail) {
    warnings.thumbnail = "Chưa có ảnh đại diện — thẻ bài và ảnh chia sẻ sẽ trống.";
  }
  if (goingPublic && post.categoryIds.length === 0) {
    warnings.categoryIds = "Bài chưa thuộc danh mục nào, sẽ khó tìm thấy trong danh sách.";
  }

  const missingAlt = imagesMissingAlt(post.content);
  if (missingAlt) {
    warnings.content = `${missingAlt} ảnh trong bài chưa có mô tả (alt) — ảnh thiếu alt là lỗi SEO và khả năng tiếp cận phổ biến nhất.`;
  }

  const seoTitle = post.seo.title.trim() || post.title.trim();
  if (seoTitle.length > SEO_TITLE_MAX) {
    warnings["seo.title"] = `Tiêu đề SEO dài ${seoTitle.length} ký tự, Google thường cắt ở khoảng ${SEO_TITLE_MAX}.`;
  }
  const seoDescription = post.seo.description.trim() || post.excerpt.trim();
  if (seoDescription.length > SEO_DESCRIPTION_MAX) {
    warnings["seo.description"] = `Mô tả SEO dài ${seoDescription.length} ký tự, Google thường cắt ở khoảng ${SEO_DESCRIPTION_MAX}.`;
  }

  const title = post.title.trim().toLowerCase();
  if (title && context.others?.some((other) => other.title.trim().toLowerCase() === title)) {
    warnings.title = "Một bài khác đang có đúng tiêu đề này — hai bài trùng tiêu đề cạnh tranh nhau trên Google.";
  }

  return { errors, warnings };
}

/* ------------------------------------------------------------------ đường ghi */

const seoSchema = z.object({
  title: z.string().max(200).default(""),
  description: z.string().max(500).default(""),
  ogImage: z.string().max(500).default(""),
  canonical: z.string().max(500).default(""),
});

/**
 * Hình dạng dữ liệu nhận từ trình soạn bài.
 *
 * `strictObject`: khoá lạ bị từ chối chứ không lặng lẽ bỏ đi, đúng quy ước của mọi endpoint ghi
 * khác trong `/admin`. `id`, `createdAt` và các mốc thời gian **không** nằm ở đây — chúng do máy
 * chủ đặt, và nhận chúng từ client là cho client tự chọn ngày đăng của mình.
 */
export const blogPostInputSchema = z.strictObject({
  slug: z.string().max(120),
  title: z.string().max(300),
  excerpt: z.string().max(1000),
  content: z.string().max(500_000),
  thumbnail: z.string().max(500),
  categoryIds: z.array(z.number().int()).max(20),
  tags: z.array(z.string().min(1).max(60)).max(30),
  status: z.enum(["draft", "published", "scheduled", "trashed"]),
  scheduledAt: z.string().max(60).nullable(),
  seo: seoSchema,
});

export type BlogPostInput = z.infer<typeof blogPostInputSchema>;

/**
 * Bản ghi đầy đủ → dữ liệu gửi lên.
 *
 * Cần vì `blogPostInputSchema` là `strictObject`: gửi thừa `id` hay `updatedAt` sẽ bị từ chối 400.
 * Nơi nào cũng đi qua hàm này thì cả trình soạn bài lẫn Sửa nhanh trên bảng danh sách đều gửi đúng
 * một hình dạng, và thêm một trường mới chỉ phải sửa ở đây.
 */
export function toBlogInput(post: BlogPost): BlogPostInput {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    thumbnail: post.thumbnail,
    categoryIds: post.categoryIds,
    tags: post.tags,
    status: post.status,
    scheduledAt: post.scheduledAt,
    seo: { ...post.seo },
  };
}

/**
 * Ghép dữ liệu người dùng gửi lên vào bản ghi cũ, và **làm sạch thân bài ở đây**.
 *
 * Đặt `sanitizeHtml` đúng chỗ này là có chủ ý: đây là con đường duy nhất dữ liệu đi từ HTTP xuống
 * đĩa, nên không có nhánh nào bỏ qua nó được. Làm sạch ở trình soạn thảo là tiện lợi cho người
 * viết; làm sạch ở đây mới là điều khiến `dangerouslySetInnerHTML` trên trang công khai an toàn.
 */
export function applyBlogInput(
  previous: BlogPost,
  input: BlogPostInput,
  now = new Date().toISOString(),
): { post: BlogPost; removedTags: string[] } {
  const { html, removed } = sanitizeHtml(input.content);

  const status = input.status;
  const nowPublic = status === "published";

  /**
   * Bỏ từ khoá trùng, so sánh không phân biệt hoa thường, và **giữ cách viết của lần gõ đầu tiên**.
   *
   * Lần gõ đầu chứ không phải lần cuối: người viết đặt ra cách viết của một từ khoá khi họ dùng nó
   * lần đầu, và một lần gõ vội chữ thường ở bài sau không nên đổi tên nhãn đã dùng khắp nơi. Viết
   * bằng vòng lặp thay vì một `Map` một dòng chính vì chỗ này — `Map` giữ giá trị cuối, tức là
   * đúng ngược lại, và im lặng.
   */
  const tags: string[] = [];
  const seenTags = new Set<string>();
  for (const raw of input.tags) {
    const tag = raw.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seenTags.has(key)) continue;
    seenTags.add(key);
    tags.push(tag);
  }

  return {
    post: {
      ...previous,
      slug: input.slug.trim(),
      title: input.title.trim(),
      excerpt: input.excerpt.trim(),
      content: html,
      thumbnail: input.thumbnail.trim(),
      categoryIds: [...new Set(input.categoryIds)],
      tags,
      status,
      updatedAt: now,
      // `publishedAt` là **lần đăng đầu tiên**, không phải lần sửa gần nhất: `datePublished` của
      // JSON-LD nhảy tới lui mỗi lần sửa chính tả là tín hiệu xấu gửi cho Google.
      publishedAt: nowPublic ? (previous.publishedAt ?? now) : previous.publishedAt,
      scheduledAt: status === "scheduled" ? input.scheduledAt : null,
      trashedAt: status === "trashed" ? (previous.trashedAt ?? now) : null,
      seo: {
        title: input.seo.title.trim(),
        description: input.seo.description.trim(),
        ogImage: input.seo.ogImage.trim(),
        canonical: input.seo.canonical.trim(),
      },
      // Lưu tay xong thì bản tự lưu hết việc; giữ lại chỉ khiến lần mở sau hỏi khôi phục bản cũ hơn.
      autosave: null,
    },
    removedTags: removed,
  };
}

/* ------------------------------------------------------------------ danh mục */

export const blogCategoryInputSchema = z.strictObject({
  id: z.number().int().nullable(),
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(120),
  description: z.string().max(500),
});

export function validateBlogCategories(
  categories: BlogCategory[],
): { errors: string[] } {
  const errors: string[] = [];
  const slugs = new Set<string>();

  for (const category of categories) {
    if (!category.name.trim()) errors.push("Danh mục phải có tên");
    if (!isValidBlogSlug(category.slug)) {
      errors.push(`Danh mục "${category.name}": ${BLOG_SLUG_HINT}`);
    } else if (slugs.has(category.slug)) {
      errors.push(`Hai danh mục cùng slug "${category.slug}"`);
    }
    slugs.add(category.slug);
  }

  return { errors };
}
