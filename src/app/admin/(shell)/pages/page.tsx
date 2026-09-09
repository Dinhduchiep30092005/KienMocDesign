import Link from "next/link";

import { getContent } from "@/lib/content-store";
import { categoryHref } from "@/lib/link";
import { readDrafts, statusOf } from "@/lib/page-store";

import PagePublishButton from "./PagePublishButton";
import PageVisibilityToggle from "./PageVisibilityToggle";

/**
 * The pages table, modelled on `wp-admin/edit.php`: one row per CMS category, row actions that
 * appear on hover, and a status control that writes without leaving the list.
 *
 * Rows are ordered by `sortOrder`, which is also the order the header menu uses, so the table reads
 * top to bottom the way the navigation does.
 *
 * Cột "Trạng thái" đọc từ `drafts.json`, không phải từ `categories.json`: nháp là khái niệm của
 * admin và sống ở file của admin (`page-store.ts`). Một trang chưa từng sửa qua admin không có bản
 * ghi nào ở đó, và nó hiện là "Đã xuất bản" — đúng, vì nội dung của nó chính là nội dung công khai.
 */
export default async function AdminPagesScreen() {
  const [{ categories }, drafts] = await Promise.all([getContent(), readDrafts()]);

  const byId = new Map(categories.map((c) => [c.id, c]));
  const rows = [...categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return (
    <>
      <h1 className="adm-page-title">Trang</h1>
      <p className="adm-page-sub">
        {rows.length} trang. Nội dung từng khối được sửa trong trình sửa khối (Task 04); ở đây là
        các trường cơ bản.
      </p>

      {/*
        Chân trang không phải một trang nên nó không có hàng trong bảng dưới — nhưng nó là nội dung
        hiện ở cuối *mọi* trang, nên chỗ tự nhiên để đi tới nó là ngay đây, chứ không phải lẫn trong
        màn hình Cài đặt cùng với thông tin liên hệ và mấy nút nổi.
      */}
      <div className="adm-toolbar">
        <Link href="/admin/pages/footer" className="adm-btn adm-btn--ghost">
          Sửa chân trang (dùng chung mọi trang)
        </Link>
        <span className="adm-dim">
          Tiêu đề các cột, mạng xã hội, liên kết hỗ trợ, dòng bản quyền…
        </span>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Tên trang</th>
              <th>Slug</th>
              <th>Trạng thái</th>
              <th>Trang cha</th>
              <th className="adm-num">Số khối</th>
              <th className="adm-num">Thứ tự</th>
              <th>Hiển thị</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((page) => {
              const parent = page.parentId ? byId.get(page.parentId) : undefined;
              const draft = drafts[page.slug];
              const hasDraft = statusOf(draft) === "draft";
              return (
                <tr key={page.id}>
                  <td>
                    <Link className="adm-table__title" href={`/admin/pages/${page.slug}`}>
                      {page.name}
                    </Link>
                    <div className="adm-row-actions">
                      <Link href={`/admin/pages/${page.slug}`}>Sửa</Link>
                      <span aria-hidden="true"> | </span>
                      <a href={categoryHref(page.slug)} target="_blank" rel="noreferrer">
                        Xem
                      </a>
                      {hasDraft ? (
                        <>
                          <span aria-hidden="true"> | </span>
                          <PagePublishButton slug={page.slug} name={page.name} />
                        </>
                      ) : null}
                    </div>
                  </td>
                  <td>
                    <code className="adm-code">{page.slug}</code>
                  </td>
                  <td>
                    {hasDraft ? (
                      <span className="adm-badge adm-badge--warn">Nháp chưa xuất bản</span>
                    ) : (
                      <span className="adm-badge adm-badge--ok">Đã xuất bản</span>
                    )}
                    {draft ? (
                      <div className="adm-dim" style={{ fontSize: 12, marginTop: 4 }}>
                        {new Date(draft.updatedAt).toLocaleString("vi-VN")} · {draft.updatedBy}
                      </div>
                    ) : null}
                  </td>
                  <td>{parent ? parent.name : <span className="adm-dim">—</span>}</td>
                  <td className="adm-num">{page.body?.length ?? 0}</td>
                  <td className="adm-num">{page.sortOrder ?? 0}</td>
                  <td>
                    <div className="adm-switch-cell">
                      <PageVisibilityToggle
                        slug={page.slug}
                        name={page.name}
                        visible={page.isDisplay !== false}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="adm-note" style={{ marginTop: 20 }}>
        Ẩn một trang sẽ gỡ nó khỏi menu trên header; trang vẫn truy cập được bằng đường dẫn trực
        tiếp. Bản nháp không ảnh hưởng gì tới trang công khai cho tới khi bấm Xuất bản.
      </div>
    </>
  );
}
