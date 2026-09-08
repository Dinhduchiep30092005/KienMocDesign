import Link from "next/link";
import { notFound } from "next/navigation";

import { findCategory } from "@/lib/content-store";
import { categoryHref } from "@/lib/link";

/**
 * Stand-in for the block editor, which is Task 03/04. It lists the blocks the page is built from so
 * the "Sửa" action in the table leads somewhere truthful, but edits nothing.
 */
export default async function AdminPageDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await findCategory(slug);
  if (!page) notFound();

  return (
    <>
      <h1 className="adm-page-title">{page.name}</h1>
      <p className="adm-page-sub">
        <code className="adm-code">{page.slug}</code> · {page.body?.length ?? 0} khối ·{" "}
        <Link href="/admin/pages">Quay lại danh sách</Link>
        {" · "}
        <a href={categoryHref(page.slug)} target="_blank" rel="noreferrer">
          Xem trang thật ↗
        </a>
      </p>

      <div className="adm-note">
        Trình sửa khối được dựng ở Task 03 và 04. Dưới đây là các khối tạo nên trang này, chỉ để
        xem.
      </div>

      <div className="adm-table-wrap" style={{ marginTop: 16 }}>
        <table className="adm-table">
          <thead>
            <tr>
              <th className="adm-num">#</th>
              <th>Khối</th>
              <th>Các thuộc tính đang có</th>
            </tr>
          </thead>
          <tbody>
            {(page.body ?? []).map((block, index) => (
              <tr key={`${block.name}-${index}`}>
                <td className="adm-num">{index + 1}</td>
                <td>
                  <span className="adm-table__title">{block.name}</span>
                </td>
                <td>
                  <code className="adm-code">
                    {Object.keys(block.props ?? {}).join(", ") || "(không có)"}
                  </code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
