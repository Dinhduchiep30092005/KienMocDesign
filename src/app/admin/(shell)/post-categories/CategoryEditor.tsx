"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { commitNote, sendJson } from "@/app/admin/admin-fetch";
import type { CommitResult } from "@/lib/admin-types";
import { BLOG_SLUG_HINT, isValidBlogSlug } from "@/lib/blog-schema";
import type { BlogCategory } from "@/lib/blog-types";
import { slugify } from "@/lib/slug";

/**
 * Thêm, sửa, xoá danh mục blog — cả danh sách gửi đi trong **một** lần ghi.
 *
 * Gửi cả danh sách chứ không phải từng danh mục một, cùng lý do với màn hình Menu: cả danh sách là
 * một trạng thái nhất quán, còn ba lời gọi riêng lẻ có thể dừng giữa chừng và để lại một trạng thái
 * không ai định tạo ra.
 *
 * Xoá một danh mục còn bài thì **phải nói bài đi đâu**. Đó là điều màn hình này bắt buộc trước khi
 * cho Lưu: xoá im lặng sẽ khiến từng ấy bài rơi khỏi mọi danh sách mà không ai được báo — đúng loại
 * hỏng lặng lẽ mà cả Task 07 sinh ra để chống.
 */
type Draft = BlogCategory & { isNew?: boolean };

export default function CategoryEditor({
  categories,
  counts,
}: {
  categories: BlogCategory[];
  counts: Record<number, number>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [rows, setRows] = useState<Draft[]>(categories);
  const [reassignTo, setReassignTo] = useState<number | "none">("none");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [commit, setCommit] = useState<CommitResult | null>(null);

  /** Id âm cho hàng mới: chỉ để React phân biệt các hàng, máy chủ cấp id thật lúc lưu. */
  const [nextTemp, setNextTemp] = useState(-1);

  const removed = categories.filter((old) => !rows.some((row) => row.id === old.id));
  const orphaned = removed.reduce((sum, category) => sum + (counts[category.id] ?? 0), 0);

  function patch(id: number, change: Partial<Draft>) {
    setRows((previous) => previous.map((row) => (row.id === id ? { ...row, ...change } : row)));
  }

  async function save() {
    for (const row of rows) {
      if (!row.name.trim()) return setError("Mỗi danh mục phải có tên");
      if (!isValidBlogSlug(row.slug)) return setError(`"${row.name}": ${BLOG_SLUG_HINT}`);
    }
    if (orphaned > 0 && reassignTo === "none") {
      // Không chặn hẳn — nhưng bắt chọn rõ ràng, kể cả khi lựa chọn là "gỡ khỏi mọi danh mục".
      if (
        !window.confirm(
          `${orphaned} bài đang thuộc danh mục sắp xoá. Không chọn danh mục thay thế thì những bài ` +
            "đó sẽ không còn thuộc danh mục nào. Tiếp tục?",
        )
      ) {
        return;
      }
    }

    setBusy(true);
    setError(null);
    setMessage(null);

    const result = await sendJson<{ categories: BlogCategory[]; moved: number; commit: CommitResult }>(
      "/api/admin/blog/categories",
      "PUT",
      {
        categories: rows.map((row) => ({
          // Hàng mới mang `id: null` — máy chủ cấp số. Client tự chọn id là client tự chọn cách
          // trùng với một danh mục đã có.
          id: row.isNew ? null : row.id,
          name: row.name,
          slug: row.slug,
          description: row.description,
        })),
        reassignTo: reassignTo === "none" ? null : reassignTo,
      },
    );
    setBusy(false);

    if (!result.ok) {
      setError([result.error, ...result.messages].filter(Boolean).join(" · "));
      return;
    }

    setRows(result.categories);
    setCommit(result.commit);
    setMessage(
      result.moved ? `Đã lưu. Chuyển ${result.moved} bài sang danh mục khác.` : "Đã lưu.",
    );
    setReassignTo("none");
    startTransition(() => router.refresh());
  }

  return (
    <>
      {error ? <div className="adm-error">{error}</div> : null}
      {message ? (
        <div className="adm-note">
          {message} {commit ? commitNote(commit) : null}
        </div>
      ) : null}

      {orphaned > 0 ? (
        <div className="adm-note adm-note--warn">
          Sắp xoá {removed.length} danh mục đang có tổng cộng <strong>{orphaned}</strong> bài.
          <div className="adm-field">
            <label htmlFor="reassign">Chuyển những bài đó sang</label>
            <select
              id="reassign"
              className="adm-select"
              value={String(reassignTo)}
              onChange={(e) =>
                setReassignTo(e.target.value === "none" ? "none" : Number(e.target.value))
              }
            >
              <option value="none">— không chuyển, gỡ khỏi mọi danh mục —</option>
              {rows
                .filter((row) => !row.isNew)
                .map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.name}
                  </option>
                ))}
            </select>
          </div>
        </div>
      ) : null}

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Tên</th>
              <th>Slug</th>
              <th>Mô tả</th>
              <th>Số bài</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <input
                    className="adm-input"
                    value={row.name}
                    aria-label="Tên danh mục"
                    onChange={(e) => {
                      const name = e.target.value;
                      // Danh mục mới thì slug bám theo tên; danh mục đã có thì không, vì slug của
                      // nó có thể đã nằm trong một URL nào đó.
                      patch(row.id, row.isNew ? { name, slug: slugify(name) } : { name });
                    }}
                  />
                </td>
                <td>
                  <input
                    className="adm-input"
                    value={row.slug}
                    aria-label="Slug danh mục"
                    onChange={(e) => patch(row.id, { slug: e.target.value })}
                  />
                </td>
                <td>
                  <input
                    className="adm-input"
                    value={row.description}
                    aria-label="Mô tả danh mục"
                    onChange={(e) => patch(row.id, { description: e.target.value })}
                  />
                </td>
                <td className="adm-num">{row.isNew ? "—" : (counts[row.id] ?? 0)}</td>
                <td>
                  <button
                    type="button"
                    className="adm-linkbtn adm-linkbtn--danger"
                    onClick={() => setRows(rows.filter((other) => other.id !== row.id))}
                  >
                    Xoá
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="adm-toolbar">
        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          onClick={() => {
            setRows([
              ...rows,
              { id: nextTemp, name: "", slug: "", description: "", isNew: true },
            ]);
            setNextTemp(nextTemp - 1);
          }}
        >
          + Thêm danh mục
        </button>
        <button type="button" className="adm-btn" disabled={busy} onClick={() => void save()}>
          {busy ? "Đang lưu…" : "Lưu"}
        </button>
        {pending ? <span className="adm-dim">Đang cập nhật…</span> : null}
      </div>
    </>
  );
}
