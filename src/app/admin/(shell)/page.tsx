import { readdir } from "node:fs/promises";
import path from "node:path";

import { getContent } from "@/lib/content-store";

/**
 * Bảng tin. The counts are read through the same runtime store the public site uses, so this page
 * doubles as a check that the JSON on disk is being read live rather than from the build output.
 */
async function countMediaFiles(): Promise<number> {
  try {
    const entries = await readdir(path.join(process.cwd(), "public", "files"), {
      withFileTypes: true,
    });
    return entries.filter((e) => e.isFile()).length;
  } catch {
    return 0;
  }
}

export default async function AdminDashboard() {
  const [{ categories, posts, contactInfo }, mediaCount] = await Promise.all([
    getContent(),
    countMediaFiles(),
  ]);

  const visible = categories.filter((c) => c.isDisplay !== false).length;
  const blocks = categories.reduce((sum, c) => sum + (c.body?.length ?? 0), 0);

  const stats = [
    { label: "Trang", value: categories.length, hint: `${visible} đang hiển thị` },
    { label: "Bài viết", value: posts.length, hint: "dự án & tin tức" },
    { label: "Khối nội dung", value: blocks, hint: "trên toàn bộ trang" },
    { label: "Tệp media", value: mediaCount, hint: "trong /public/files" },
    { label: "Thông tin liên hệ", value: contactInfo.length, hint: "dòng đang lưu" },
  ];

  return (
    <>
      <h1 className="adm-page-title">Bảng tin</h1>
      <p className="adm-page-sub">Tổng quan nội dung đang chạy trên website.</p>

      <div className="adm-grid">
        {stats.map((s) => (
          <div key={s.label} className="adm-card">
            <div className="adm-card__label">{s.label}</div>
            <div className="adm-card__value">{s.value}</div>
            <div className="adm-page-sub" style={{ margin: 0 }}>
              {s.hint}
            </div>
          </div>
        ))}
      </div>

      <div className="adm-stack">
        <div className="adm-note">
          Nội dung được đọc trực tiếp từ các tệp JSON lúc chạy, không nhúng vào bản build. Sau khi
          sửa dữ liệu, gọi <code>POST /api/admin/revalidate</code> để trang public cập nhật mà không
          cần build lại.
        </div>

        <div className="adm-note">
          Khi có sự cố — quên cách khôi phục bản trước, cần thu hồi phiên đăng nhập, cần sao lưu
          trước một đợt sửa lớn — sổ tay vận hành nằm ở <code>docs/admin-README.md</code> trong repo.
          Phần kiểm tra tham chiếu hỏng có sẵn ở mục <strong>Kiểm tra dữ liệu</strong> bên trái.
        </div>
      </div>
    </>
  );
}
