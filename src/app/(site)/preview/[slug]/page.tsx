import { notFound, redirect } from "next/navigation";

import { isLoggedIn } from "@/lib/admin-auth";
import { findCategory } from "@/lib/content-store";
import { getDraft, workingBody } from "@/lib/page-store";

import PreviewClient from "./PreviewClient";

/**
 * Trang xem trước, thứ chạy bên trong khung của trình sửa.
 *
 * Vì sao là một route riêng chứ không phải `?preview=1` trên chính route thật: 17 trang công khai
 * được prerender tĩnh, và một trang đọc `searchParams` sẽ bị Next chuyển sang render động. Đánh đổi
 * toàn bộ tính tĩnh của trang công khai để lấy một cờ chỉ admin dùng là cái giá sai. Route riêng
 * còn cho một bảo đảm mạnh hơn cho yêu cầu "HTML công khai không đổi": mã gắn thuộc tính
 * `data-block-id` không nằm trên đường đi của trang công khai, nên không có gì để rò rỉ.
 *
 * Nằm trong nhóm `(site)` là có chủ ý: xem trước phải có đúng bộ CSS gốc, đúng header/footer và
 * đúng `padding-top` 112px của `MainLayout`, nếu không thì thứ nhìn thấy không phải thứ sẽ đăng.
 *
 * Route này được `proxy.ts` chặn như mọi màn hình admin — nó đọc nội dung chưa xuất bản.
 *
 * Lần render đầu lấy **bản nháp** nếu trang đang có nháp, đúng như trình sửa. Sau đó trình sửa đẩy
 * nội dung xuống qua `postMessage` và khung này render lại từ bộ nhớ, nên thứ nhìn thấy luôn là
 * nội dung đang sửa chứ không phải nội dung đã xuất bản — kể cả trong khoảnh khắc trước khi thông
 * điệp đầu tiên tới.
 */
export const dynamic = "force-dynamic";

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isLoggedIn())) redirect("/admin/login");

  const { slug } = await params;
  const page = await findCategory(slug);
  if (!page) notFound();

  return <PreviewClient initialBody={workingBody(page.body ?? [], await getDraft(slug))} />;
}
