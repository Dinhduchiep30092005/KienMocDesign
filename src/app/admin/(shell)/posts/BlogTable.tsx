"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { sendJson } from "@/app/admin/admin-fetch";
import {
  BLOG_SLUG_HINT,
  effectiveStatus,
  isValidBlogSlug,
  blogSortKey,
  toBlogInput,
} from "@/lib/blog-schema";
import { blogHref, type BlogCategory, type BlogPost, type BlogStatus } from "@/lib/blog-types";

/**
 * Bảng bài blog, dựng theo đúng những tương tác của wp-admin mà Task 08 phần C1 liệt kê: tab lọc
 * nhanh, tìm kiếm, Sửa nhanh ngay tại hàng, thao tác hàng loạt, phân trang.
 *
 * **Lọc và phân trang chạy hoàn toàn ở trình duyệt.** Máy chủ trả cả danh sách một lần. Với vài
 * trăm bài thì đó là vài chục KB, đổi lại mỗi lần bấm tab hay gõ tìm kiếm là tức thì và không có
 * trạng thái tải nào — còn lọc phía máy chủ sẽ cần một vòng gọi cho mỗi thao tác đó. Khi nào số bài
 * lên tới mức thấy chậm thì đổi, và chỗ phải đổi nằm gọn trong hàm `visible` bên dưới.
 *
 * **Tab đọc theo trạng thái *thật sự*** (`effectiveStatus`), không theo trường `status` thô. Một
 * bài hẹn giờ đã qua giờ đăng thì đang công khai trên trang thật, nên nó phải nằm ở tab "Đã xuất
 * bản" — nếu không, bảng quản trị sẽ nói khác với thứ khách đang đọc.
 */

type Tab = "all" | "published" | "draft" | "scheduled" | "trashed";

const TAB_LABELS: Record<Tab, string> = {
  all: "Tất cả",
  published: "Đã xuất bản",
  draft: "Nháp",
  scheduled: "Đã lên lịch",
  trashed: "Thùng rác",
};

const STATUS_LABELS: Record<BlogStatus, string> = {
  published: "Đã xuất bản",
  draft: "Nháp",
  scheduled: "Đã lên lịch",
  trashed: "Thùng rác",
};

const PER_PAGE = 20;

/** Tab mà một bài thuộc về. */
function tabOf(post: BlogPost, now: number): Exclude<Tab, "all"> {
  if (post.status === "trashed") return "trashed";
  if (post.status === "scheduled") {
    // Hẹn giờ nhưng đã tới hạn = đang công khai. Xem doc comment ở đầu file.
    return effectiveStatus(post, now) === "published" ? "published" : "scheduled";
  }
  return post.status === "published" ? "published" : "draft";
}

function formatWhen(iso: string | null): string {
  if (!iso) return "—";
  const at = Date.parse(iso);
  return Number.isFinite(at) ? new Date(at).toLocaleString("vi-VN") : "—";
}

type QuickDraft = { title: string; slug: string; status: BlogStatus; categoryIds: number[] };

export default function BlogTable({
  posts,
  categories,
  now,
}: {
  posts: BlogPost[];
  categories: BlogCategory[];
  /**
   * Mốc thời gian do **server component** truyền xuống, không phải `Date.now()` gọi trong render.
   *
   * Hai lý do, và cả hai đều thật: gọi trong render là hàm không thuần (React cảnh báo đúng), và
   * quan trọng hơn — bảng này được render cả ở máy chủ lẫn khi hydrate, nên hai lần gọi sẽ cho hai
   * giá trị khác nhau và một bài hẹn giờ vừa tới hạn sẽ nhảy tab ngay trước mắt người dùng. Nhận
   * từ trên xuống thì hai lần render dùng đúng một con số. Màn hình admin là `force-dynamic` nên
   * con số đó vẫn mới ở mỗi lần tải trang.
   */
  now: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<QuickDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(() => {
    const out: Record<Tab, number> = { all: 0, published: 0, draft: 0, scheduled: 0, trashed: 0 };
    for (const post of posts) {
      out[tabOf(post, now)] += 1;
      // "Tất cả" theo nghĩa của wp-admin là mọi thứ **trừ** thùng rác: thùng rác có tab riêng, và
      // trộn bài đã xoá vào danh sách chính là cách làm người dùng tưởng mình chưa xoá được.
      if (post.status !== "trashed") out.all += 1;
    }
    return out;
  }, [posts, now]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts
      .filter((post) => (tab === "all" ? post.status !== "trashed" : tabOf(post, now) === tab))
      .filter((post) => (categoryFilter === "all" ? true : post.categoryIds.includes(categoryFilter)))
      .filter((post) =>
        needle ? `${post.title} ${post.slug}`.toLowerCase().includes(needle) : true,
      )
      .sort((a, b) => blogSortKey(b) - blogSortKey(a));
  }, [posts, tab, categoryFilter, query, now]);

  const maxPage = Math.max(1, Math.ceil(visible.length / PER_PAGE));
  const current = Math.min(page, maxPage);
  const rows = visible.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  /** Đổi bộ lọc thì quay về trang 1 — ở lại trang 7 của một danh sách 2 trang là màn hình trống. */
  function refilter(change: () => void) {
    change();
    setPage(1);
    setSelected(new Set());
  }

  function nameOf(id: number): string {
    return categories.find((category) => category.id === id)?.name ?? `#${id}`;
  }

  /* ---------------------------------------------------------------- ghi */

  async function send(url: string, method: string, body?: unknown): Promise<boolean> {
    setBusy(true);
    setError(null);
    const result = await sendJson<Record<string, unknown>>(url, method, body);
    setBusy(false);
    if (!result.ok) {
      setError([result.error, ...result.messages].filter(Boolean).join(" · "));
      return false;
    }
    startTransition(() => router.refresh());
    return true;
  }

  async function saveQuickEdit(post: BlogPost) {
    if (!draft) return;
    if (!draft.title.trim()) return setError("Bài viết phải có tiêu đề");
    if (draft.slug && !isValidBlogSlug(draft.slug)) return setError(BLOG_SLUG_HINT);

    // Gửi cả bản ghi: `PATCH` nhận đúng một hình dạng, và Sửa nhanh chỉ là bản ghi đó với vài
    // trường bị thay. Gửi riêng mấy trường vừa sửa sẽ cần một endpoint thứ hai với một tầng kiểm
    // tra thứ hai — và tầng thứ hai là tầng sẽ lệch.
    const ok = await send(`/api/admin/blog/posts/${post.id}`, "PATCH", {
      ...toBlogInput(post),
      title: draft.title,
      slug: draft.slug,
      status: draft.status,
      categoryIds: draft.categoryIds,
    });
    if (ok) {
      setEditingId(null);
      setDraft(null);
    }
  }

  async function bulk(action: string, categoryIds?: number[]) {
    if (selected.size === 0) return;
    const ok = await send("/api/admin/blog/posts/bulk", "POST", {
      ids: [...selected],
      action,
      ...(categoryIds ? { categoryIds } : {}),
    });
    if (ok) setSelected(new Set());
  }

  async function trash(post: BlogPost) {
    await send(`/api/admin/blog/posts/${post.id}`, "DELETE");
  }

  async function destroy(post: BlogPost) {
    const first = await sendJson<{ references?: unknown[] }>(
      `/api/admin/blog/posts/${post.id}?permanent=1`,
      "DELETE",
    );
    if (first.ok) {
      startTransition(() => router.refresh());
      return;
    }
    // 409: còn khối đang trỏ tới bài này. Hỏi lại kèm con số thật thay vì một lời cảnh báo chung.
    if (!window.confirm(`${first.error}\n\nVẫn xoá vĩnh viễn?`)) return;
    await send(`/api/admin/blog/posts/${post.id}?permanent=1&force=1`, "DELETE");
  }

  /* ---------------------------------------------------------------- giao diện */

  const allOnPageSelected = rows.length > 0 && rows.every((post) => selected.has(post.id));

  return (
    <>
      <div className="adm-toolbar">
        {(Object.keys(TAB_LABELS) as Tab[]).map((key) => (
          <button
            key={key}
            type="button"
            className={"adm-linkbtn" + (tab === key ? " adm-linkbtn--on" : "")}
            onClick={() => refilter(() => setTab(key))}
          >
            {TAB_LABELS[key]} ({counts[key]})
          </button>
        ))}

        <Link href="/admin/posts/new" className="adm-btn">
          Viết bài mới
        </Link>
      </div>

      <div className="adm-toolbar">
        <label htmlFor="blog-search">Tìm theo tiêu đề</label>
        <input
          id="blog-search"
          className="adm-input adm-select"
          type="search"
          value={query}
          placeholder="ví dụ: nội thất"
          onChange={(e) => refilter(() => setQuery(e.target.value))}
        />

        <label htmlFor="blog-category">Danh mục</label>
        <select
          id="blog-category"
          className="adm-select"
          value={String(categoryFilter)}
          onChange={(e) =>
            refilter(() =>
              setCategoryFilter(e.target.value === "all" ? "all" : Number(e.target.value)),
            )
          }
        >
          <option value="all">Tất cả</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <span className="adm-dim">
          {visible.length} bài · trang {current}/{maxPage}
        </span>
      </div>

      {error ? <div className="adm-error">{error}</div> : null}

      {selected.size > 0 ? (
        <div className="adm-toolbar">
          <strong>Đã chọn {selected.size} bài:</strong>
          {tab === "trashed" ? (
            <button type="button" className="adm-btn" disabled={busy} onClick={() => bulk("restore")}>
              Khôi phục
            </button>
          ) : (
            <>
              <button type="button" className="adm-btn" disabled={busy} onClick={() => bulk("draft")}>
                Chuyển về nháp
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--danger"
                disabled={busy}
                onClick={() => bulk("trash")}
              >
                Chuyển vào thùng rác
              </button>
            </>
          )}
          <select
            className="adm-select"
            defaultValue=""
            disabled={busy}
            onChange={(e) => {
              if (!e.target.value) return;
              void bulk("setCategories", [Number(e.target.value)]);
              e.target.value = "";
            }}
          >
            <option value="">Đặt danh mục…</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <button type="button" className="adm-linkbtn" onClick={() => setSelected(new Set())}>
            Bỏ chọn
          </button>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <div className="adm-note">Không có bài nào khớp bộ lọc.</div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Chọn tất cả trên trang này"
                    checked={allOnPageSelected}
                    onChange={(e) => {
                      const next = new Set(selected);
                      for (const post of rows) {
                        if (e.target.checked) next.add(post.id);
                        else next.delete(post.id);
                      }
                      setSelected(next);
                    }}
                  />
                </th>
                <th className="adm-thumb-col">Ảnh</th>
                <th>Tiêu đề</th>
                <th>Danh mục</th>
                <th>Từ khoá</th>
                <th>Trạng thái</th>
                <th>Ngày</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((post) => {
                const editing = editingId === post.id;
                const shown = tabOf(post, now);

                if (editing && draft) {
                  return (
                    <tr key={post.id} className="adm-row--editing">
                      <td colSpan={7}>
                        <div className="adm-quickedit">
                          <div className="adm-quickedit__title">Sửa nhanh</div>

                          <div className="adm-field">
                            <label htmlFor={`qe-title-${post.id}`}>Tiêu đề</label>
                            <input
                              id={`qe-title-${post.id}`}
                              className="adm-input"
                              value={draft.title}
                              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                            />
                          </div>

                          <div className="adm-field">
                            <label htmlFor={`qe-slug-${post.id}`}>Slug</label>
                            <input
                              id={`qe-slug-${post.id}`}
                              className="adm-input"
                              value={draft.slug}
                              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                            />
                            <p className="adm-field__hint">{BLOG_SLUG_HINT}</p>
                          </div>

                          <div className="adm-field">
                            <label htmlFor={`qe-status-${post.id}`}>Trạng thái</label>
                            <select
                              id={`qe-status-${post.id}`}
                              className="adm-select"
                              value={draft.status}
                              onChange={(e) =>
                                setDraft({ ...draft, status: e.target.value as BlogStatus })
                              }
                            >
                              <option value="draft">Nháp</option>
                              <option value="published">Đã xuất bản</option>
                              {post.scheduledAt ? (
                                <option value="scheduled">Đã lên lịch</option>
                              ) : null}
                            </select>
                          </div>

                          <div className="adm-field">
                            <span>Danh mục</span>
                            {categories.map((category) => (
                              <label key={category.id} className="adm-checkline">
                                <input
                                  type="checkbox"
                                  checked={draft.categoryIds.includes(category.id)}
                                  onChange={(e) =>
                                    setDraft({
                                      ...draft,
                                      categoryIds: e.target.checked
                                        ? [...draft.categoryIds, category.id]
                                        : draft.categoryIds.filter((id) => id !== category.id),
                                    })
                                  }
                                />
                                {category.name}
                              </label>
                            ))}
                          </div>

                          <div className="adm-quickedit__actions">
                            <button
                              type="button"
                              className="adm-btn"
                              disabled={busy}
                              onClick={() => void saveQuickEdit(post)}
                            >
                              {busy ? "Đang lưu…" : "Lưu"}
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn--ghost"
                              onClick={() => {
                                setEditingId(null);
                                setDraft(null);
                                setError(null);
                              }}
                            >
                              Huỷ
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={post.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Chọn ${post.title}`}
                        checked={selected.has(post.id)}
                        onChange={(e) => {
                          const next = new Set(selected);
                          if (e.target.checked) next.add(post.id);
                          else next.delete(post.id);
                          setSelected(next);
                        }}
                      />
                    </td>
                    <td className="adm-thumb-col">
                      {post.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="adm-thumb" src={post.thumbnail} alt="" loading="lazy" />
                      ) : (
                        <span className="adm-dim">—</span>
                      )}
                    </td>
                    <td>
                      <div className="adm-table__title">
                        <Link href={`/admin/posts/${post.id}`}>{post.title || "(chưa có tiêu đề)"}</Link>
                      </div>
                      <div className="adm-dim">/{post.slug}</div>
                      <div className="adm-row-actions">
                        <Link href={`/admin/posts/${post.id}`} className="adm-linkbtn">
                          Sửa
                        </Link>
                        <button
                          type="button"
                          className="adm-linkbtn"
                          onClick={() => {
                            setEditingId(post.id);
                            setError(null);
                            setDraft({
                              title: post.title,
                              slug: post.slug,
                              status: post.status,
                              categoryIds: post.categoryIds,
                            });
                          }}
                        >
                          Sửa nhanh
                        </button>
                        <a
                          className="adm-linkbtn"
                          target="_blank"
                          rel="noreferrer"
                          // Bài chưa công khai thì trang thật trả 404, nên nút Xem trỏ sang route
                          // xem trước — cùng bố cục, cùng CSS, chỉ khác là nó đọc được bài nháp.
                          href={
                            shown === "published"
                              ? blogHref(post.slug)
                              : `/preview/tin-tuc/${post.slug}`
                          }
                        >
                          Xem
                        </a>
                        {post.status === "trashed" ? (
                          <>
                            <button
                              type="button"
                              className="adm-linkbtn"
                              disabled={busy}
                              onClick={() => void bulkOne(post.id)}
                            >
                              Khôi phục
                            </button>
                            <button
                              type="button"
                              className="adm-linkbtn adm-linkbtn--danger"
                              disabled={busy}
                              onClick={() => void destroy(post)}
                            >
                              Xoá vĩnh viễn
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="adm-linkbtn adm-linkbtn--danger"
                            disabled={busy}
                            onClick={() => void trash(post)}
                          >
                            Thùng rác
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      {post.categoryIds.length
                        ? post.categoryIds.map(nameOf).join(", ")
                        : <span className="adm-dim">—</span>}
                    </td>
                    <td>
                      {post.tags.length ? post.tags.join(", ") : <span className="adm-dim">—</span>}
                    </td>
                    <td>
                      <span className={"adm-badge" + (shown === "published" ? " adm-badge--ok" : "")}>
                        {STATUS_LABELS[post.status]}
                      </span>
                      {post.status === "scheduled" && shown === "published" ? (
                        <div className="adm-dim">đã tới giờ, đang hiện</div>
                      ) : null}
                    </td>
                    <td className="adm-dim">
                      {formatWhen(post.publishedAt ?? post.scheduledAt ?? post.updatedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {maxPage > 1 ? (
        <div className="adm-toolbar">
          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            disabled={current <= 1}
            onClick={() => setPage(current - 1)}
          >
            ← Trước
          </button>
          <span className="adm-dim">
            Trang {current} / {maxPage}
          </span>
          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            disabled={current >= maxPage}
            onClick={() => setPage(current + 1)}
          >
            Sau →
          </button>
        </div>
      ) : null}

      {pending ? <p className="adm-dim">Đang cập nhật…</p> : null}
    </>
  );

  /** Khôi phục một bài — dùng lại đúng endpoint hàng loạt, chỉ với một id. */
  async function bulkOne(id: number) {
    await send("/api/admin/blog/posts/bulk", "POST", { ids: [id], action: "restore" });
  }
}
