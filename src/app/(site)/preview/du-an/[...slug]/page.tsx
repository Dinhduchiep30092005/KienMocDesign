import { notFound, redirect } from "next/navigation";

import { isLoggedIn } from "@/lib/admin-auth";
import { findPost } from "@/lib/content-store";
import { getDraft, workingBody } from "@/lib/page-store";

import PreviewClient from "../../[slug]/PreviewClient";

/**
 * Xem trước trang chi tiết một dự án, thứ chạy bên trong khung của trình sửa.
 *
 * Cùng lý do tồn tại với `/preview/[slug]`: một route riêng thay vì `?preview=1`, để 77 trang công
 * khai giữ nguyên tính tĩnh và để mã gắn `data-block-id` không nằm trên đường đi của trang thật.
 * Nó dùng lại đúng `PreviewClient` — trang chi tiết dự án là cùng một mảng khối, nên không có gì
 * để viết lại.
 *
 * Đường dẫn ba đoạn (`/preview/du-an/…`) không giẫm lên `/preview/[slug]`, vốn chỉ khớp hai đoạn;
 * `/preview/tin-tuc/[slug]` đã đi trước theo đúng cách này. `proxy.ts` chặn cả nhánh `/preview/*`.
 *
 * **Nháp của dự án được khoá theo `post-<id>`, không theo slug** — slug dự án có dấu `/` nên không
 * làm tên file được, và id thì không đổi khi ai đó sửa slug. Xem `ContentTarget` trong
 * `page-actions.ts`.
 */
export const dynamic = "force-dynamic";

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  if (!(await isLoggedIn())) redirect("/admin/login");

  const { slug } = await params;
  const post = await findPost(`du-an/${slug.join("/")}`);
  if (!post) notFound();

  const draft = await getDraft(`post-${post.id}`);
  return <PreviewClient initialBody={workingBody(post.body ?? [], draft)} />;
}
