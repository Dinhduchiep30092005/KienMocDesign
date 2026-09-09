import type { Metadata } from "next";
import { notFound } from "next/navigation";

import BlogArticle from "@/components/site/blog/BlogArticle";
import { sortByNewest } from "@/lib/blog-schema";
import { blogHref, type BlogPost } from "@/lib/blog-types";
import { findPublicBlogPost, readBlogCategories, readPublicBlogPosts } from "@/lib/blog-store";
import { htmlToText } from "@/lib/sanitize-html";
import { absoluteUrl } from "@/lib/site-url";

/**
 * Trang chi tiết một bài blog — `/tin-tuc/<slug>`.
 *
 * Đường dẫn không phải lựa chọn tự do mà là thứ đọc ra từ dữ liệu gốc: `posts.json` lưu slug bài
 * tin tức dưới dạng `"tin-tuc/vi-sao-..."` và `NewsList` dựng liên kết bằng `"/" + item.slug`. Giữ
 * đúng hình dạng đó nghĩa là những URL bản gốc đã có không mất đi khi hệ thống blog thay chỗ.
 *
 * **`revalidate = 60` là thứ làm cho lên lịch đăng chạy được mà không cần cron.** `effectiveStatus`
 * coi bài `scheduled` đã tới giờ là đã xuất bản, nhưng một trang prerender thì không tự biết là
 * thời gian đã trôi — nó phục vụ lại đúng HTML đã dựng. Đặt vòng đời 60 giây ở đây (và ở
 * `/tin-tuc`) là cách rẻ nhất để "tới giờ tự hiện" thành sự thật: chậm nhất một phút, không thêm
 * dịch vụ nào, không thêm hoá đơn nào. 16 trang còn lại vẫn tĩnh hoàn toàn.
 */
export const revalidate = 60;

/**
 * Dựng sẵn các bài đã xuất bản lúc build; bài đăng sau đó được dựng theo yêu cầu ở lần truy cập đầu
 * (`dynamicParams` mặc định là bật). Không có nó thì mỗi bài mới cần một lần deploy mới xem được.
 */
export async function generateStaticParams() {
  return (await readPublicBlogPosts()).map((post) => ({ slug: post.slug }));
}

/** Mô tả dùng cho `<meta>`: ưu tiên ô SEO, rồi mô tả ngắn, cuối cùng là mấy dòng đầu thân bài. */
function descriptionOf(post: BlogPost): string {
  const seo = post.seo.description.trim();
  if (seo) return seo;
  const excerpt = post.excerpt.trim();
  if (excerpt) return excerpt;
  return htmlToText(post.content).slice(0, 160);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await findPublicBlogPost(slug);
  if (!post) return { title: "Không tìm thấy bài viết" };

  const title = post.seo.title.trim() || `${post.title} | Kiến Mộc Design`;
  const description = descriptionOf(post);
  const image = post.seo.ogImage.trim() || post.thumbnail;
  const images = image ? [absoluteUrl(image)] : undefined;
  // Ô canonical để trống thì tự dùng URL của chính bài — đúng câu trả lời trong hầu hết trường hợp,
  // nên bắt người viết điền tay chỉ tạo cơ hội điền sai.
  const canonical = post.seo.canonical.trim() || absoluteUrl(blogHref(post.slug));

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "Kiến Mộc Design",
      url: canonical,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await findPublicBlogPost(slug);
  // Bài nháp, bài hẹn giờ chưa tới hạn và bài trong thùng rác đều rơi vào đây: 404 chứ không phải
  // một trang có `noindex`. Không tồn tại thì mạnh hơn là tồn tại nhưng xin đừng lập chỉ mục.
  if (!post) notFound();

  const [categories, all] = await Promise.all([readBlogCategories(), readPublicBlogPosts()]);

  const related = sortByNewest(
    all.filter(
      (other) =>
        other.id !== post.id && other.categoryIds.some((id) => post.categoryIds.includes(id)),
    ),
  ).slice(0, 4);

  /**
   * JSON-LD `Article`.
   *
   * Mọi dấu nhỏ hơn được thay bằng dạng escape JSON của nó trước khi đưa vào thẻ `script`: một cặp
   * ký tự đóng thẻ nằm lọt trong chuỗi JSON —
   * chẳng hạn tiêu đề bài có chứa `</p>` — sẽ đóng sớm thẻ script và biến phần còn lại thành HTML.
   * Đây là chỗ duy nhất trên trang công khai có dữ liệu người dùng nhập nằm ngoài phạm vi của
   * `sanitizeHtml`, nên nó phải tự lo lấy.
   */
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: descriptionOf(post),
    image: (post.seo.ogImage.trim() || post.thumbnail)
      ? [absoluteUrl(post.seo.ogImage.trim() || post.thumbnail)]
      : undefined,
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt,
    author: { "@type": "Organization", name: "Kiến Mộc Design" },
    publisher: { "@type": "Organization", name: "Kiến Mộc Design" },
    mainEntityOfPage: absoluteUrl(blogHref(post.slug)),
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <BlogArticle post={post} categories={categories} related={related} />
    </>
  );
}
