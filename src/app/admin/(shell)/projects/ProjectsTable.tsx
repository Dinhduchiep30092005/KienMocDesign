"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { POST_SLUG_HINT, isValidPostSlug } from "@/lib/slug";

export type PostRow = {
  id: number;
  name: string;
  slug: string;
  backgroundImg?: string;
  categoryId?: number;
};

export type CategoryOption = { id: number; name: string };

type Draft = { name: string; slug: string; backgroundImg: string };

/**
 * Bảng thẻ dự án, với hai tương tác kiểu wp-admin: lọc theo danh mục, và Sửa nhanh — hàng biến
 * thành form ngay tại chỗ thay vì mở hộp thoại.
 *
 * Validation is duplicated on purpose. The checks here only save a round trip; the API repeats all
 * of them, because this component's copy of the rules is whatever was loaded into the browser and
 * cannot be trusted to be current.
 */
export default function ProjectsTable({
  posts,
  categories,
}: {
  posts: PostRow[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [filter, setFilter] = useState<number | "all">("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>({ name: "", slug: "", backgroundImg: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const post of posts) {
      if (post.categoryId === undefined) continue;
      map.set(post.categoryId, (map.get(post.categoryId) ?? 0) + 1);
    }
    return map;
  }, [posts]);

  const visible = useMemo(
    () => (filter === "all" ? posts : posts.filter((p) => p.categoryId === filter)),
    [posts, filter],
  );

  function startEdit(post: PostRow) {
    setEditingId(post.id);
    setError(null);
    setDraft({ name: post.name, slug: post.slug, backgroundImg: post.backgroundImg ?? "" });
  }

  function cancelEdit() {
    setEditingId(null);
    setError(null);
  }

  async function save(id: number) {
    const name = draft.name.trim();
    const slug = draft.slug.trim();
    const backgroundImg = draft.backgroundImg.trim();

    if (!name) return setError("Tên bài viết không được để trống");
    if (!slug) return setError("Slug không được để trống");
    if (!isValidPostSlug(slug)) return setError(POST_SLUG_HINT);
    if (posts.some((p) => p.id !== id && p.slug === slug)) {
      return setError(`Slug "${slug}" đã được dùng cho một bài viết khác`);
    }
    if (backgroundImg !== "" && !backgroundImg.startsWith("/")) {
      return setError("Ảnh bìa phải là đường dẫn nội bộ, bắt đầu bằng /");
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, slug, backgroundImg }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Lưu thất bại");
        return;
      }
      setEditingId(null);
      startTransition(() => router.refresh());
    } catch {
      setError("Không kết nối được tới máy chủ");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="adm-toolbar">
        <label htmlFor="adm-filter">Chuyên mục</label>
        <select
          id="adm-filter"
          className="adm-input adm-select"
          value={filter === "all" ? "all" : String(filter)}
          onChange={(e) => {
            setFilter(e.target.value === "all" ? "all" : Number(e.target.value));
            cancelEdit();
          }}
        >
          <option value="all">Tất cả ({posts.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({counts.get(c.id) ?? 0})
            </option>
          ))}
        </select>
        <span className="adm-dim">
          Hiển thị {visible.length} / {posts.length} bài
          {pending ? " · đang tải lại…" : ""}
        </span>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th className="adm-thumb-col">Ảnh bìa</th>
              <th>Tên bài viết</th>
              <th>Slug</th>
              <th>Chuyên mục</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((post) =>
              editingId === post.id ? (
                <tr key={post.id} className="adm-row--editing">
                  <td colSpan={4}>
                    <div className="adm-quickedit">
                      <div className="adm-quickedit__title">Sửa nhanh #{post.id}</div>
                      {error ? <div className="adm-error">{error}</div> : null}

                      <div className="adm-field">
                        <label htmlFor={`name-${post.id}`}>Tên bài viết</label>
                        <input
                          id={`name-${post.id}`}
                          className="adm-input"
                          value={draft.name}
                          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        />
                      </div>

                      <div className="adm-field">
                        <label htmlFor={`slug-${post.id}`}>Slug</label>
                        <input
                          id={`slug-${post.id}`}
                          className="adm-input"
                          value={draft.slug}
                          onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                        />
                        <span className="adm-dim">{POST_SLUG_HINT}</span>
                      </div>

                      <div className="adm-field">
                        <label htmlFor={`img-${post.id}`}>Ảnh bìa</label>
                        <input
                          id={`img-${post.id}`}
                          className="adm-input"
                          placeholder="/files/…"
                          value={draft.backgroundImg}
                          onChange={(e) => setDraft({ ...draft, backgroundImg: e.target.value })}
                        />
                        <span className="adm-dim">
                          Để trống nếu muốn dùng ảnh mặc định. Thư viện ảnh có ở Task 02.
                        </span>
                      </div>

                      <div className="adm-quickedit__actions">
                        <button
                          type="button"
                          className="adm-btn"
                          onClick={() => save(post.id)}
                          disabled={saving}
                        >
                          {saving ? "Đang lưu…" : "Lưu"}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost"
                          onClick={cancelEdit}
                          disabled={saving}
                        >
                          Huỷ
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={post.id}>
                  <td className="adm-thumb-col">
                    {post.backgroundImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="adm-thumb" src={post.backgroundImg} alt="" loading="lazy" />
                    ) : (
                      <span className="adm-dim">—</span>
                    )}
                  </td>
                  <td>
                    <span className="adm-table__title">{post.name}</span>
                    <div className="adm-row-actions">
                      <button type="button" className="adm-linkbtn" onClick={() => startEdit(post)}>
                        Sửa nhanh
                      </button>
                      <Link className="adm-linkbtn" href={`/admin/projects/${post.id}`}>
                        Sửa trang chi tiết
                      </Link>
                    </div>
                  </td>
                  <td>
                    <code className="adm-code">{post.slug}</code>
                  </td>
                  <td>
                    {post.categoryId !== undefined && categoryName.has(post.categoryId) ? (
                      categoryName.get(post.categoryId)
                    ) : (
                      <span className="adm-dim">—</span>
                    )}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
