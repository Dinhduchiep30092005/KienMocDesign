import Link from "next/link";

import type { BlogCategory, BlogPost } from "@/lib/blog-types";
import { blogHref } from "@/lib/blog-types";
import { DEFAULT_NO_IMAGE } from "@/lib/content";

/**
 * Một bài blog trên trang công khai.
 *
 * **Không có một dòng CSS mới nào**, đúng luật của repo, và đó không phải là chịu đựng — bản gốc đã
 * có sẵn đúng thứ cần: `.content-html[data-v-618820db]` là vùng chứa HTML do CMS soạn của
 * `IntroSection`, và bộ quy tắc kèm theo nó cho ảnh/video/iframe `max-width:100%`, cho bảng
 * `overflow-x:auto`, cho mọi phần tử con `box-sizing:border-box`. Đó chính xác là hợp đồng mà một
 * thân bài dài cần, nên thân bài mượn lại vùng đó thay vì mọc ra một stylesheet thứ hai.
 *
 * Phần còn lại dựng bằng lớp tiện ích của Quasar đã có trong `site.css` (`q-pa-*`, `text-h4`,
 * `q-mx-auto`, `text-grey-7`), cộng vài `style` nội tuyến cho bề rộng cột chữ — nội tuyến chứ không
 * phải một quy tắc mới, nên nó không thể chạm tới 17 trang đã clone.
 *
 * `dangerouslySetInnerHTML` ở đây an toàn vì `content` **đã** đi qua `sanitizeHtml` trước khi chạm
 * đĩa (xem `applyBlogInput`), tức là không có đường nào ghi được HTML chưa lọc vào file.
 */
const V = "data-v-618820db";

/** Cột chữ hẹp hơn khung trang: dòng quá dài thì mắt khó bắt đầu dòng tiếp theo. */
const COLUMN = { maxWidth: "820px" } as const;

/** Định dạng cố định múi giờ Việt Nam, để HTML dựng lúc build và lúc chạy không lệch nhau. */
const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function formatBlogDate(iso: string | null): string {
  if (!iso) return "";
  const at = Date.parse(iso);
  return Number.isFinite(at) ? DATE_FORMAT.format(at) : "";
}

export default function BlogArticle({
  post,
  categories,
  related,
}: {
  post: BlogPost;
  categories: BlogCategory[];
  related: BlogPost[];
}) {
  const shown = categories.filter((category) => post.categoryIds.includes(category.id));
  const published = formatBlogDate(post.publishedAt ?? post.scheduledAt);

  return (
    <article className="q-pa-lg">
      <div className="q-mx-auto" style={COLUMN}>
        <h1 className="text-h4 q-mt-none q-mb-md">{post.title}</h1>

        <p className="text-grey-7 q-mb-lg">
          {published ? <time dateTime={post.publishedAt ?? undefined}>{published}</time> : null}
          {published && shown.length ? " · " : null}
          {shown.map((category, index) => (
            <span key={category.id}>
              {index > 0 ? ", " : null}
              {category.name}
            </span>
          ))}
        </p>

        {post.thumbnail ? (
          // Lớp `responsive` là của bản gốc (`img.responsive{max-width:100%;height:auto}`).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="responsive q-mb-lg"
            src={post.thumbnail || DEFAULT_NO_IMAGE}
            alt={post.title}
          />
        ) : null}

        {post.excerpt ? <p className="text-body1 q-mb-lg">{post.excerpt}</p> : null}

        <div
          {...{ [V]: "" }}
          className="content-html"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.tags.length ? (
          <p className="text-grey-7 q-mt-xl">Từ khoá: {post.tags.join(", ")}</p>
        ) : null}

        {related.length ? (
          <section className="q-mt-xl q-pt-lg">
            <h2 className="text-h6 q-mb-md">Bài viết liên quan</h2>
            <ul>
              {related.map((item) => (
                <li key={item.id} className="q-mb-sm">
                  <Link href={blogHref(item.slug)} className="link-custom text-black">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}
