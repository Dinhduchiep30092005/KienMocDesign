import Link from "next/link";

import { getContent } from "@/lib/content-store";
import { categoryHref } from "@/lib/link";

import PageVisibilityToggle from "./PageVisibilityToggle";

/**
 * The pages table, modelled on `wp-admin/edit.php`: one row per CMS category, row actions that
 * appear on hover, and a status control that writes without leaving the list.
 *
 * Rows are ordered by `sortOrder`, which is also the order the header menu uses, so the table reads
 * top to bottom the way the navigation does.
 */
export default async function AdminPagesScreen() {
  const { categories } = await getContent();

  const byId = new Map(categories.map((c) => [c.id, c]));
  const rows = [...categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return (
    <>
      <h1 className="adm-page-title">Trang</h1>
      <p className="adm-page-sub">
        {rows.length} trang. Nội dung từng khối được sửa trong trình sửa khối (Task 04); ở đây là
        các trường cơ bản.
      </p>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Tên trang</th>
              <th>Slug</th>
              <th>Trang cha</th>
              <th className="adm-num">Số khối</th>
              <th className="adm-num">Thứ tự</th>
              <th>Hiển thị</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((page) => {
              const parent = page.parentId ? byId.get(page.parentId) : undefined;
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
                    </div>
                  </td>
                  <td>
                    <code className="adm-code">{page.slug}</code>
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
        Ẩn một trang sẽ gỡ nó khỏi menu trên header. Trang vẫn truy cập được bằng đường dẫn trực
        tiếp — trạng thái nháp/xuất bản đầy đủ sẽ có ở Task 05.
      </div>
    </>
  );
}
