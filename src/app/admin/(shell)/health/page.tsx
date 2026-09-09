import Link from "next/link";

import { checkOrphans } from "@/lib/orphan-check";
import type { OrphanIssue, OrphanScope } from "@/lib/orphan-scan";

import RecheckButton from "./RecheckButton";

/**
 * "Kiểm tra dữ liệu" — bản báo cáo tham chiếu mồ côi, đọc thẳng từ đĩa mỗi lần mở.
 *
 * Vì sao là một màn hình riêng chứ không phải một cảnh báo gắn vào trình sửa: những chỗ hỏng mà
 * phép quét này tìm ra **không** do người biên tập vừa gõ ra. Chúng tới từ một lần xoá ảnh có
 * `?force=1`, một lần sửa tay `posts.json`, một lần `git revert` — nghĩa là chúng có thể nằm ở một
 * trang mà không ai định mở hôm nay. Một màn hình liệt kê cả site là cách duy nhất nhìn thấy chúng
 * mà không phải mở lần lượt 17 trang.
 */
export const metadata = { title: "Kiểm tra dữ liệu" };

const SCOPE_LABELS: Record<OrphanScope, string> = {
  page: "Trang đã xuất bản",
  draft: "Bản nháp",
  post: "Bài viết",
  buttons: "Nút liên hệ nổi",
  blog: "Bài blog",
};

const KIND_LABELS: Record<OrphanIssue["kind"], string> = {
  ref: "Tham chiếu mất",
  image: "Ảnh mất",
  block: "Khối lạ",
};

/** Trang có slug thì mở thẳng được trình sửa; bài viết và nút nổi thì không có chỗ để mở. */
function editorHref(issue: OrphanIssue): string | null {
  if (issue.scope === "page" || issue.scope === "draft") return `/admin/pages/${issue.slug}`;
  // Bài blog: phép quét chỉ mang theo slug, còn trình sửa định danh theo id — nên trỏ về bảng danh
  // sách, nơi tìm theo tiêu đề được. Nhét thêm id vào báo cáo chỉ để dựng một liên kết thì không
  // đáng làm phình một kiểu dữ liệu mà ba nơi khác đang dùng.
  if (issue.scope === "post" || issue.scope === "blog") return "/admin/posts";
  return "/admin/settings";
}

export default async function HealthPage() {
  const { issues, counts, at } = await checkOrphans();

  const stats = [
    { label: "Trang", value: counts.pages },
    { label: "Bản nháp", value: counts.drafts },
    { label: "Khối nội dung", value: counts.blocks },
    { label: "Bài viết", value: counts.posts },
    { label: "Tham chiếu đã tra", value: counts.references },
    { label: "Đường dẫn ảnh đã tra", value: counts.images },
  ];

  return (
    <>
      <h1 className="adm-page-title">Kiểm tra dữ liệu</h1>
      <p className="adm-page-sub">
        Tìm những chỗ nội dung còn trỏ tới thứ không còn tồn tại: bài viết đã xoá, ảnh đã xoá, tên
        khối không có thật. Cả ba kiểu này đều hỏng <strong>trong im lặng</strong> trên trang thật —
        mục hoặc khối chỉ đơn giản biến mất, không có thông báo lỗi nào.
      </p>

      <RecheckButton />

      <div className="adm-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="adm-card">
            <div className="adm-card__label">{stat.label}</div>
            <div className="adm-card__value">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="adm-stack">
        {issues.length === 0 ? (
          <div className="adm-note">
            <strong className="adm-ok">Không tìm thấy tham chiếu mồ côi nào.</strong> Toàn bộ ảnh và
            mục được tham chiếu đều còn tồn tại. Quét lúc{" "}
            {new Date(at).toLocaleString("vi-VN")}.
          </div>
        ) : (
          <>
            <div className="adm-note adm-note--warn">
              Tìm thấy <strong>{issues.length}</strong> chỗ hỏng. Sửa bằng cách mở trang tương ứng
              rồi chọn lại ảnh hoặc bỏ mục không còn tồn tại — hoặc khôi phục ảnh đã xoá vào lại{" "}
              <code>public/files</code> nếu còn bản sao lưu.
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Ở đâu</th>
                    <th>Khối</th>
                    <th>Trường</th>
                    <th>Trỏ tới</th>
                    <th>Vấn đề</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue, index) => {
                    const href = editorHref(issue);
                    return (
                      <tr key={`${issue.scope}-${issue.slug}-${issue.field}-${index}`}>
                        <td>
                          <div className="adm-table__title">
                            {href ? <Link href={href}>{issue.where}</Link> : issue.where}
                          </div>
                          <div className="adm-dim">{SCOPE_LABELS[issue.scope]}</div>
                        </td>
                        <td className="adm-num">
                          {issue.block === null ? "—" : issue.block + 1}
                          {issue.blockName ? (
                            <div className="adm-dim">{issue.blockName}</div>
                          ) : null}
                        </td>
                        <td>
                          <code className="adm-code">{issue.field}</code>
                        </td>
                        <td>
                          <code className="adm-code">{issue.value}</code>
                        </td>
                        <td>
                          <div className="adm-bad">{KIND_LABELS[issue.kind]}</div>
                          <div className="adm-dim">{issue.message}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="adm-note">
          Phép quét này cũng chạy được ngoài trình duyệt: <code>npm run check:orphans</code> đọc
          cùng dữ liệu và trả mã lỗi khác 0 khi có vấn đề, nên dùng được trong quy trình trước khi
          deploy. Hai phép kiểm tra còn lại: <code>npm run check:security</code> (mọi endpoint
          <code>/api/admin/*</code> đều chặn người chưa đăng nhập) và <code>npm run check:blocks</code>{" "}
          (mọi khối trong dữ liệu đều có schema).
        </div>
      </div>
    </>
  );
}
