import { NextResponse } from "next/server";
import { z } from "zod";

import { requireSession } from "@/lib/admin-auth";
import { readBlogPosts, writeBlogPosts } from "@/lib/blog-store";
import { sanitizeHtml } from "@/lib/sanitize-html";

/**
 * Tự lưu bài đang soạn.
 *
 * Ba điều khiến endpoint này khác hẳn `PATCH`, và cả ba đều có chủ ý:
 *
 * 1. **Ghi vào ô `autosave`, không đụng nội dung thật.** Bài đang xuất bản mà tự lưu ghi thẳng vào
 *    `content` thì cứ 60 giây lại đẩy một câu viết dở ra trang công khai. Ô riêng khiến "tự lưu
 *    không bao giờ đổi trang thật" là điều đúng theo cấu trúc — cùng lý do `drafts.json` tồn tại.
 * 2. **Không commit, không `revalidatePath`.** Một lần soạn bài dài sinh ra hàng chục lần tự lưu;
 *    commit từng lần sẽ chôn mọi thay đổi thật dưới một đống commit vô nghĩa, và push liên tục lên
 *    remote chỉ để lưu một câu đang gõ dở là lãng phí. Cái giá phải trả được nói rõ: bản tự lưu là
 *    thứ **không** sống sót qua một lần deploy. Nó chống mất bài vì đóng nhầm tab, không chống mất
 *    bài vì hạ tầng — việc đó là của nút Lưu.
 * 3. **Không kiểm tra ràng buộc.** Bài đang gõ dở thì đương nhiên chưa hợp lệ; từ chối tự lưu vì
 *    thiếu tiêu đề là từ chối đúng lúc nó cần nhất.
 *
 * Thân bài vẫn đi qua `sanitizeHtml`: dữ liệu chạm đĩa là dữ liệu đã lọc, không có ngoại lệ nào —
 * kể cả cho một ô mà trang công khai không đọc, vì "trang công khai không đọc ô này" là điều đúng
 * hôm nay chứ không phải điều bảo đảm mãi mãi.
 */
const autosaveSchema = z.strictObject({
  title: z.string().max(300),
  excerpt: z.string().max(1000),
  content: z.string().max(500_000),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = Number((await params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Id bài viết không hợp lệ" }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ" }, { status: 400 });
  }

  const shape = autosaveSchema.safeParse(raw);
  if (!shape.success) {
    return NextResponse.json({ error: "Dữ liệu sai hình dạng" }, { status: 400 });
  }

  const posts = await readBlogPosts();
  const target = posts.find((post) => post.id === id);
  if (!target) return NextResponse.json({ error: `Không tìm thấy bài #${id}` }, { status: 404 });

  const at = new Date().toISOString();
  const autosave = {
    title: shape.data.title,
    excerpt: shape.data.excerpt,
    content: sanitizeHtml(shape.data.content).html,
    at,
  };

  await writeBlogPosts(posts.map((post) => (post.id === id ? { ...post, autosave } : post)));

  return NextResponse.json({ ok: true, at });
}

/** Bỏ bản tự lưu — người viết chọn "dùng bản đã lưu" thay vì bản khôi phục. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const id = Number((await params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Id bài viết không hợp lệ" }, { status: 400 });
  }

  const posts = await readBlogPosts();
  if (!posts.some((post) => post.id === id)) {
    return NextResponse.json({ error: `Không tìm thấy bài #${id}` }, { status: 404 });
  }

  await writeBlogPosts(posts.map((post) => (post.id === id ? { ...post, autosave: null } : post)));
  return NextResponse.json({ ok: true });
}
