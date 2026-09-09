import type { Metadata } from "next";
import { notFound } from "next/navigation";

import DynamicRenderer from "@/components/site/DynamicRenderer";
import { findPost, getPosts } from "@/lib/content-store";

const BASE = "du-an";

/**
 * Trang chi tiết một dự án — `/du-an/<…>`.
 *
 * **Trang này không phải một loại trang mới.** Trên nutdesign.vn, `/du-an/<…>` và các trang danh mục
 * dùng chung đúng một component `DynamicPage`: cả hai đều là một mảng khối `{name, props}`, chỉ khác
 * chỗ mảng ấy lấy từ đâu — `getPostBySlug` thay vì `getCategoryBySlug`. Bản port giữ nguyên hình
 * dạng đó, nên `DynamicRenderer` và toàn bộ section component dùng lại y nguyên.
 *
 * **Segment động, và là catch-all — cả hai đều do dữ liệu quyết định chứ không phải sở thích.**
 * 16 route công khai kia mỗi cái một `page.tsx` riêng vì chúng là danh sách đóng do người viết mã
 * quản. Dự án thì không: `/admin` thêm được dự án mới, mà một `page.tsx` cho mỗi dự án sẽ biến
 * "đăng một dự án" thành "sửa mã nguồn rồi deploy". Và slug dự án **không phải lúc nào cũng hai
 * đoạn**: 28 trong 77 dự án có dạng `du-an/thiet-ke/<tên>`, đã kiểm chứng là render thật trên bản
 * gốc, nên một `[slug]` đơn sẽ bỏ rơi hơn một phần ba số trang.
 *
 * `generateStaticParams` vẫn dựng sẵn đủ 77 đường dẫn lúc build, nên kết quả phục vụ ra tĩnh y như
 * các trang kia; `dynamicParams` mặc định bật nên dự án thêm sau đó được dựng ở lần truy cập đầu.
 */
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts
    .filter((post) => post.slug.startsWith(BASE + "/"))
    .map((post) => ({ slug: post.slug.slice(BASE.length + 1).split("/") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await findPost(`${BASE}/${slug.join("/")}`);
  if (!post) return { title: "Không tìm thấy dự án" };

  const title = "Kiến Mộc Design | " + post.name.trim();
  const description = post.description || post.name;
  const images = post.backgroundImg ? [post.backgroundImg] : undefined;

  return {
    title,
    description,
    openGraph: { title, description, type: "article", siteName: "Kiến Mộc Design", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const post = await findPost(`${BASE}/${slug.join("/")}`);
  // Dự án không có thân trang cũng coi như không tồn tại: bản gốc render `ErrorNotFound` chứ không
  // dựng một trang trống, và một trang trắng trả 200 là câu trả lời tệ hơn hẳn 404.
  if (!post?.body?.length) notFound();
  return <DynamicRenderer body={post.body} />;
}
