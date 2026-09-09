import { notFound, redirect } from "next/navigation";

import BlogArticle from "@/components/site/blog/BlogArticle";
import { readBlogCategories, readBlogPosts } from "@/lib/blog-store";
import { isLoggedIn } from "@/lib/admin-auth";

/**
 * Xem trước một bài blog **chưa xuất bản**.
 *
 * Route công khai `/tin-tuc/[slug]` trả 404 cho bài nháp, bài hẹn giờ chưa tới hạn và bài trong
 * thùng rác — cố ý, vì "không tồn tại" là câu trả lời mạnh hơn "tồn tại nhưng xin đừng lập chỉ
 * mục". Nhưng người viết vẫn phải xem được bài mình đang soạn trông ra sao trên trang thật, nên
 * cùng một bài có hai cửa: cửa công khai đóng, cửa này mở cho người đã đăng nhập.
 *
 * Nằm dưới `/preview/*` để dùng lại đúng hàng rào có sẵn: `proxy.ts` đã chặn cả nhánh đó, và nhóm
 * `(site)` cho nó đúng bộ CSS, đúng header/footer, đúng lề 112px — thứ nhìn thấy ở đây chính là
 * thứ sẽ đăng.
 *
 * Không đụng route `/preview/[slug]` sẵn có (xem trước **trang**): đường dẫn này sâu hơn một đoạn.
 */
export const dynamic = "force-dynamic";

/**
 * `noindex` dù đã có hàng rào đăng nhập.
 *
 * Hai lớp cho cùng một chuyện, và lớp thứ hai rẻ: nếu một ngày `matcher` của proxy bị sửa hụt, thứ
 * lọt ra ngoài không nên đồng thời được Google lập chỉ mục — một bản nháp bị đánh chỉ mục sẽ cạnh
 * tranh với chính bài thật sau khi xuất bản.
 */
export const metadata = { robots: { index: false, follow: false } };

export default async function BlogPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isLoggedIn())) redirect("/admin/login");

  const { slug } = await params;
  const [posts, categories] = await Promise.all([readBlogPosts(), readBlogCategories()]);

  // Đọc từ danh sách đầy đủ chứ không phải danh sách công khai — đó là toàn bộ lý do route này tồn tại.
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();

  return <BlogArticle post={post} categories={categories} related={[]} />;
}
