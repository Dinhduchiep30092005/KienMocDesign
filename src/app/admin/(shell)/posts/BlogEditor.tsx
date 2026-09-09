"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MediaPickerDialog } from "@/app/admin/(shell)/pages/[slug]/pickers";
import { commitNote, sendJson } from "@/app/admin/admin-fetch";
import type { CommitResult } from "@/lib/admin-types";
import {
  BLOG_SLUG_HINT,
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  suggestSlug,
  toBlogInput,
  validateBlogPost,
} from "@/lib/blog-schema";
import { blogHref, type BlogCategory, type BlogPost, type BlogStatus } from "@/lib/blog-types";
import { htmlToText } from "@/lib/sanitize-html";
import { absoluteUrl } from "@/lib/site-url";

import RichText from "./RichText";

/**
 * Màn soạn bài — bố cục hai cột của wp-admin: nội dung bên trái, hộp Xuất bản và phân loại bên phải.
 *
 * **Tự lưu mỗi 60 giây** vào ô `autosave` riêng của bản ghi, không phải vào nội dung thật. Điều đó
 * làm cho "tự lưu không bao giờ đẩy một câu viết dở ra trang công khai" là chuyện đúng theo cấu
 * trúc. Cái giá đi kèm được nói thẳng trong giao diện: bản tự lưu không được commit, nên nó chống
 * mất bài vì đóng nhầm tab chứ không chống mất bài vì một lần deploy.
 *
 * **Cảnh báo không chặn lưu.** Thiếu mô tả ngắn, ảnh thiếu `alt`, tiêu đề SEO quá dài — tất cả hiện
 * ra dưới dạng gợi ý màu vàng và nút Xuất bản vẫn bấm được. Chặn cứng mấy thứ đó là cách chắc chắn
 * để người viết bỏ hẳn công cụ mà đăng tay lúc cần gấp; đó là ranh giới Task 08 phần D3 vạch ra và
 * `validateBlogPost` là nơi giữ nó.
 */

const AUTOSAVE_MS = 60_000;

type Props = {
  post: BlogPost;
  categories: BlogCategory[];
  /** Bài mới chưa có trên đĩa: nút đầu tiên phải là `POST` chứ không phải `PATCH`. */
  isNew: boolean;
};

/** Ô nhập có đếm ký tự và đổi màu khi vượt ngưỡng Google thường cắt. */
function Counted({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span className={over ? "adm-bad" : "adm-dim"}>
      {value.length}/{max}
      {over ? " — sẽ bị cắt" : ""}
    </span>
  );
}

export default function BlogEditor({ post: initial, categories, isNew }: Props) {
  const router = useRouter();

  const [post, setPost] = useState<BlogPost>(initial);
  const [saved, setSaved] = useState<BlogPost>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [commit, setCommit] = useState<CommitResult | null>(null);
  const [autosavedAt, setAutosavedAt] = useState<string | null>(null);
  const [removedTags, setRemovedTags] = useState<string[]>([]);
  const [picking, setPicking] = useState<null | "thumbnail" | "ogImage">(null);
  const [slugTouched, setSlugTouched] = useState(post.slug !== "");
  const [tagInput, setTagInput] = useState("");

  /** Bản tự lưu tìm thấy lúc mở bài, chờ người viết quyết định lấy hay bỏ. */
  const [pendingAutosave, setPendingAutosave] = useState(initial.autosave);

  const dirty = useMemo(
    () => JSON.stringify(toBlogInput(post)) !== JSON.stringify(toBlogInput(saved)),
    [post, saved],
  );

  const issues = useMemo(
    () =>
      validateBlogPost(post, {
        others: [],
        categoryIds: new Set(categories.map((category) => category.id)),
      }),
    [post, categories],
  );

  function patch(change: Partial<BlogPost>) {
    setPost((previous) => ({ ...previous, ...change }));
  }

  /* ---------------------------------------------------------------- lưu */

  const save = useCallback(
    async (status?: BlogStatus) => {
      const next = status ? { ...post, status } : post;
      setBusy(true);
      setError(null);
      setMessage(null);

      const result = await sendJson<{
        post: BlogPost;
        warnings: Record<string, string>;
        removedTags: string[];
        commit: CommitResult;
      }>(
        isNew ? "/api/admin/blog/posts" : `/api/admin/blog/posts/${post.id}`,
        isNew ? "POST" : "PATCH",
        toBlogInput(next),
      );
      setBusy(false);

      if (!result.ok) {
        setError([result.error, ...result.messages].filter(Boolean).join(" · "));
        return;
      }

      setPost(result.post);
      setSaved(result.post);
      setCommit(result.commit);
      setRemovedTags(result.removedTags ?? []);
      setAutosavedAt(null);
      setMessage(status === "published" ? "Đã xuất bản." : "Đã lưu.");

      // Bài mới vừa được cấp id: đổi URL sang trang sửa của nó, nếu không thì bấm Lưu lần thứ hai
      // sẽ tạo thêm một bài nữa.
      if (isNew) router.replace(`/admin/posts/${result.post.id}`);
      else router.refresh();
    },
    [isNew, post, router],
  );

  /* ---------------------------------------------------------------- tự lưu */

  /**
   * Bản mới nhất của bài, đọc được từ bên trong bộ đếm giờ.
   *
   * Bộ đếm được đặt **một lần** (xem `useEffect` bên dưới) nên closure của nó giữ mãi giá trị của
   * lần render đầu; không có hai ref này thì cứ 60 giây nó lại tự lưu đúng bản trắng lúc mới mở.
   * Cách kia là cho `post` vào mảng phụ thuộc, nhưng như vậy bộ đếm bị dựng lại sau **mỗi phím gõ**
   * và mốc 60 giây không bao giờ tới.
   *
   * Cập nhật trong effect chứ không phải giữa lúc render: ghi vào ref trong render là thứ React
   * cảnh báo đúng, vì lần render đó có thể bị bỏ đi và giá trị vẫn ở lại.
   */
  const postRef = useRef(post);
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    postRef.current = post;
    dirtyRef.current = dirty;
  });

  useEffect(() => {
    // Bài chưa tồn tại trên đĩa thì không có bản ghi nào để gắn bản tự lưu vào. Bấm Lưu nháp một
    // lần là từ đó trở đi được bảo vệ.
    if (isNew) return;

    const timer = window.setInterval(async () => {
      if (!dirtyRef.current) return;
      const current = postRef.current;
      const result = await sendJson<{ at: string }>(
        `/api/admin/blog/posts/${current.id}/autosave`,
        "POST",
        { title: current.title, excerpt: current.excerpt, content: current.content },
      );
      if (result.ok) setAutosavedAt(result.at);
    }, AUTOSAVE_MS);

    return () => window.clearInterval(timer);
  }, [isNew]);

  /** Nhắc trước khi rời trang khi còn thay đổi chưa lưu. */
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /* ---------------------------------------------------------------- giao diện */

  const seoTitle = post.seo.title.trim() || post.title.trim();
  const seoDescription =
    post.seo.description.trim() || post.excerpt.trim() || htmlToText(post.content).slice(0, 160);
  const previewUrl = absoluteUrl(blogHref(post.slug || "…"));

  return (
    <>
      {pendingAutosave ? (
        <div className="adm-note adm-note--warn">
          Có một bản tự lưu lúc {new Date(pendingAutosave.at).toLocaleString("vi-VN")} mới hơn bản đã
          lưu. Nội dung đang mở là <strong>bản đã lưu</strong>.
          <div className="adm-quickedit__actions">
            <button
              type="button"
              className="adm-btn"
              onClick={() => {
                patch({
                  title: pendingAutosave.title,
                  excerpt: pendingAutosave.excerpt,
                  content: pendingAutosave.content,
                });
                setPendingAutosave(null);
              }}
            >
              Dùng bản tự lưu
            </button>
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              onClick={() => {
                void sendJson(`/api/admin/blog/posts/${post.id}/autosave`, "DELETE");
                setPendingAutosave(null);
              }}
            >
              Bỏ bản tự lưu
            </button>
          </div>
        </div>
      ) : null}

      {error ? <div className="adm-error">{error}</div> : null}
      {message ? (
        <div className="adm-note">
          {message} {commit ? commitNote(commit) : null}
        </div>
      ) : null}
      {removedTags.length ? (
        <div className="adm-note adm-note--warn">
          Bộ làm sạch đã gỡ khỏi bài các thẻ không được phép: <code>{removedTags.join(", ")}</code>.
        </div>
      ) : null}

      <div className="adm-blog-cols">
        {/* ---------------- cột nội dung ---------------- */}
        <div className="adm-blog-main">
          <div className="adm-field">
            <label htmlFor="blog-title">Tiêu đề</label>
            <input
              id="blog-title"
              className="adm-input adm-input--title"
              value={post.title}
              placeholder="Tiêu đề bài viết"
              onChange={(e) => {
                const title = e.target.value;
                // Slug tự bám theo tiêu đề cho tới khi người viết tự sửa nó. Sau đó thì thôi: đổi
                // slug của một bài đã đăng là đổi URL, và URL đã chia sẻ thì không nên tự đổi.
                patch(slugTouched ? { title } : { title, slug: suggestSlug(title) });
              }}
            />
            {issues.errors.title ? <p className="adm-inline-error">{issues.errors.title}</p> : null}
          </div>

          <div className="adm-field">
            <label htmlFor="blog-slug">Slug</label>
            <input
              id="blog-slug"
              className="adm-input"
              value={post.slug}
              onChange={(e) => {
                setSlugTouched(true);
                patch({ slug: e.target.value });
              }}
            />
            <p className="adm-field__hint">
              {BLOG_SLUG_HINT} Địa chỉ bài: <code className="adm-code">{blogHref(post.slug || "…")}</code>
            </p>
            {issues.errors.slug ? <p className="adm-inline-error">{issues.errors.slug}</p> : null}
            {issues.warnings.slug ? <p className="adm-inline-warn">{issues.warnings.slug}</p> : null}
          </div>

          <div className="adm-field">
            <label>Nội dung</label>
            <RichText value={post.content} onChange={(content) => patch({ content })} />
            {issues.errors.content ? (
              <p className="adm-inline-error">{issues.errors.content}</p>
            ) : null}
            {issues.warnings.content ? (
              <p className="adm-inline-warn">{issues.warnings.content}</p>
            ) : null}
          </div>

          <div className="adm-field">
            <label htmlFor="blog-excerpt">Mô tả ngắn</label>
            <textarea
              id="blog-excerpt"
              className="adm-input adm-input--area"
              rows={3}
              value={post.excerpt}
              placeholder="Một hai câu tóm tắt, hiện ở thẻ bài và làm mô tả mặc định cho Google."
              onChange={(e) => patch({ excerpt: e.target.value })}
            />
            {issues.warnings.excerpt ? (
              <p className="adm-inline-warn">{issues.warnings.excerpt}</p>
            ) : null}
          </div>

          {/* ---------------- hộp SEO ---------------- */}
          <fieldset className="adm-fieldset">
            <legend>SEO</legend>

            <div className="adm-field">
              <label htmlFor="seo-title">
                Tiêu đề SEO <Counted value={seoTitle} max={SEO_TITLE_MAX} />
              </label>
              <input
                id="seo-title"
                className="adm-input"
                value={post.seo.title}
                placeholder={post.title || "Mặc định lấy theo tiêu đề bài"}
                onChange={(e) => patch({ seo: { ...post.seo, title: e.target.value } })}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="seo-description">
                Mô tả SEO <Counted value={seoDescription} max={SEO_DESCRIPTION_MAX} />
              </label>
              <textarea
                id="seo-description"
                className="adm-input adm-input--area"
                rows={2}
                value={post.seo.description}
                placeholder={post.excerpt || "Mặc định lấy theo mô tả ngắn"}
                onChange={(e) => patch({ seo: { ...post.seo, description: e.target.value } })}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="seo-canonical">Canonical</label>
              <input
                id="seo-canonical"
                className="adm-input"
                value={post.seo.canonical}
                placeholder={previewUrl}
                onChange={(e) => patch({ seo: { ...post.seo, canonical: e.target.value } })}
              />
              <p className="adm-field__hint">
                Để trống là đúng trong hầu hết trường hợp — khi đó bài tự trỏ về chính nó.
              </p>
            </div>

            <div className="adm-field">
              <label>Ảnh chia sẻ (Open Graph)</label>
              <div className="adm-imagefield">
                {post.seo.ogImage || post.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="adm-imagefield__thumb"
                    src={post.seo.ogImage || post.thumbnail}
                    alt=""
                  />
                ) : (
                  <div className="adm-imagefield__thumb adm-imagefield__thumb--empty">—</div>
                )}
                <div className="adm-imagefield__side">
                  <code className="adm-code">{post.seo.ogImage || "(dùng ảnh đại diện)"}</code>
                  <div className="adm-imagefield__tools">
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost"
                      onClick={() => setPicking("ogImage")}
                    >
                      Chọn ảnh
                    </button>
                    {post.seo.ogImage ? (
                      <button
                        type="button"
                        className="adm-linkbtn"
                        onClick={() => patch({ seo: { ...post.seo, ogImage: "" } })}
                      >
                        Dùng ảnh đại diện
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
              {issues.errors["seo.ogImage"] ? (
                <p className="adm-inline-error">{issues.errors["seo.ogImage"]}</p>
              ) : null}
            </div>

            {/* Xem trước dạng kết quả Google: người viết thấy ngay bài mình hiện ra sao. */}
            <div className="adm-snippet">
              <div className="adm-snippet__url">{post.seo.canonical || previewUrl}</div>
              <div className="adm-snippet__title">{seoTitle || "(chưa có tiêu đề)"}</div>
              <div className="adm-snippet__desc">
                {seoDescription || "(chưa có mô tả — Google sẽ tự trích một đoạn trong bài)"}
              </div>
            </div>

            {issues.warnings["seo.title"] ? (
              <p className="adm-inline-warn">{issues.warnings["seo.title"]}</p>
            ) : null}
            {issues.warnings["seo.description"] ? (
              <p className="adm-inline-warn">{issues.warnings["seo.description"]}</p>
            ) : null}
          </fieldset>
        </div>

        {/* ---------------- cột bên phải ---------------- */}
        <aside className="adm-blog-side">
          <fieldset className="adm-fieldset">
            <legend>Xuất bản</legend>

            <div className="adm-field">
              <label htmlFor="blog-status">Trạng thái</label>
              <select
                id="blog-status"
                className="adm-select"
                value={post.status}
                onChange={(e) => patch({ status: e.target.value as BlogStatus })}
              >
                <option value="draft">Nháp</option>
                <option value="published">Đã xuất bản</option>
                <option value="scheduled">Đã lên lịch</option>
                <option value="trashed">Thùng rác</option>
              </select>
            </div>

            {post.status === "scheduled" ? (
              <div className="adm-field">
                <label htmlFor="blog-scheduled">Đăng lúc</label>
                <input
                  id="blog-scheduled"
                  className="adm-input"
                  type="datetime-local"
                  // `datetime-local` không nhận chuỗi ISO có múi giờ; cắt phần giây trở đi.
                  value={post.scheduledAt ? post.scheduledAt.slice(0, 16) : ""}
                  onChange={(e) =>
                    patch({
                      scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : null,
                    })
                  }
                />
                <p className="adm-field__hint">
                  Tới giờ bài tự hiện trên trang thật, chậm nhất một phút. Không cần thao tác gì thêm.
                </p>
                {issues.errors.scheduledAt ? (
                  <p className="adm-inline-error">{issues.errors.scheduledAt}</p>
                ) : null}
              </div>
            ) : null}

            <p className="adm-dim">
              {dirty ? "Có thay đổi chưa lưu." : "Đã lưu."}
              {autosavedAt
                ? ` Tự lưu lúc ${new Date(autosavedAt).toLocaleTimeString("vi-VN")}.`
                : ""}
            </p>

            <div className="adm-quickedit__actions">
              <button
                type="button"
                className="adm-btn"
                disabled={busy}
                onClick={() => void save("draft")}
              >
                {busy ? "Đang lưu…" : "Lưu nháp"}
              </button>
              <a
                className="adm-btn adm-btn--ghost"
                target="_blank"
                rel="noreferrer"
                href={`/preview/tin-tuc/${post.slug}`}
              >
                Xem trước
              </a>
              <button
                type="button"
                className="adm-btn"
                disabled={busy || Object.keys(issues.errors).length > 0}
                onClick={() => void save("published")}
              >
                Xuất bản
              </button>
            </div>
            <p className="adm-field__hint">Xem trước hiện bản đã lưu gần nhất, không phải bản đang gõ.</p>
          </fieldset>

          <fieldset className="adm-fieldset">
            <legend>Danh mục</legend>
            {categories.length === 0 ? (
              <p className="adm-dim">
                Chưa có danh mục nào. <Link href="/admin/post-categories">Tạo danh mục</Link>
              </p>
            ) : (
              categories.map((category) => (
                <label key={category.id} className="adm-checkline">
                  <input
                    type="checkbox"
                    checked={post.categoryIds.includes(category.id)}
                    onChange={(e) =>
                      patch({
                        categoryIds: e.target.checked
                          ? [...post.categoryIds, category.id]
                          : post.categoryIds.filter((id) => id !== category.id),
                      })
                    }
                  />
                  {category.name}
                </label>
              ))
            )}
            {issues.warnings.categoryIds ? (
              <p className="adm-inline-warn">{issues.warnings.categoryIds}</p>
            ) : null}
          </fieldset>

          <fieldset className="adm-fieldset">
            <legend>Từ khoá</legend>
            <div className="adm-chips">
              {post.tags.map((tag) => (
                <span key={tag} className="adm-chip">
                  {tag}
                  <button
                    type="button"
                    className="adm-linkbtn"
                    onClick={() => patch({ tags: post.tags.filter((t) => t !== tag) })}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <input
              className="adm-input"
              value={tagInput}
              placeholder="Gõ từ khoá rồi Enter"
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                const tag = tagInput.trim();
                if (!tag) return;
                // So sánh không phân biệt hoa thường để "Nội thất" và "nội thất" không thành hai
                // từ khoá — nhưng lưu đúng chữ người viết gõ.
                if (!post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
                  patch({ tags: [...post.tags, tag] });
                }
                setTagInput("");
              }}
            />
          </fieldset>

          <fieldset className="adm-fieldset">
            <legend>Ảnh đại diện</legend>
            <div className="adm-imagefield">
              {post.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="adm-imagefield__thumb" src={post.thumbnail} alt="" />
              ) : (
                <div className="adm-imagefield__thumb adm-imagefield__thumb--empty">—</div>
              )}
              <div className="adm-imagefield__side">
                <div className="adm-imagefield__tools">
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost"
                    onClick={() => setPicking("thumbnail")}
                  >
                    {post.thumbnail ? "Đổi ảnh" : "Chọn ảnh"}
                  </button>
                  {post.thumbnail ? (
                    <button
                      type="button"
                      className="adm-linkbtn adm-linkbtn--danger"
                      onClick={() => patch({ thumbnail: "" })}
                    >
                      Bỏ ảnh
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            {issues.errors.thumbnail ? (
              <p className="adm-inline-error">{issues.errors.thumbnail}</p>
            ) : null}
            {issues.warnings.thumbnail ? (
              <p className="adm-inline-warn">{issues.warnings.thumbnail}</p>
            ) : null}
          </fieldset>
        </aside>
      </div>

      {picking ? (
        <MediaPickerDialog
          current={picking === "thumbnail" ? post.thumbnail : post.seo.ogImage}
          onPick={(url) =>
            picking === "thumbnail"
              ? patch({ thumbnail: url })
              : patch({ seo: { ...post.seo, ogImage: url } })
          }
          onClose={() => setPicking(null)}
        />
      ) : null}
    </>
  );
}
