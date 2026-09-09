"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import type { OrphanIssue } from "@/lib/orphan-scan";

export type MediaItem = {
  name: string;
  url: string;
  size: number;
  modified: number;
  width?: number;
  height?: number;
};

type UploadOutcome =
  | { name: string; ok: true; url: string; size: number; converted: boolean }
  | { name: string; ok: false; error: string };

type Reference = { file: string; count: number };

/** Matches the labels the delete endpoint uses, so the dialog and the error text agree. */
const FILE_LABELS: Record<string, string> = {
  categories: "nội dung trang",
  posts: "bài viết",
  contact: "thông tin liên hệ",
  floatingButtons: "nút liên hệ nổi",
};

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
  if (bytes >= 1024) return Math.round(bytes / 1024) + " KB";
  return bytes + " B";
}

/**
 * The media library: a searchable grid, drag-and-drop upload, and a detail dialog that hands back
 * the `/files/…` URL to paste into an image field elsewhere in the admin.
 *
 * Deletion always asks the server where an image is used before offering the button, so the
 * warning names a real number of references rather than a guess.
 */
export default function MediaLibrary({
  items,
  maxBytes,
  accept,
}: {
  items: MediaItem[];
  maxBytes: number;
  accept: string[];
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [outcomes, setOutcomes] = useState<UploadOutcome[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [refs, setRefs] = useState<{ total: number; list: Reference[] } | null>(null);
  const [refsLoading, setRefsLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  /**
   * Những chỗ vừa gãy vì lần xoá cưỡng bức gần nhất.
   *
   * Hộp thoại đóng lại ngay sau khi xoá, nên danh sách này phải sống ở ngoài nó — bằng không thông
   * tin quan trọng nhất của cả thao tác biến mất cùng lúc với cái nút vừa bấm. Nó ở lại cho tới khi
   * người dùng tự đóng: đây là việc còn phải làm, không phải một thông báo thoáng qua.
   */
  const [broken, setBroken] = useState<{ name: string; orphans: OrphanIssue[] } | null>(null);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? items.filter((i) => i.name.toLowerCase().includes(needle)) : items;
  }, [items, query]);

  const totalBytes = useMemo(() => items.reduce((sum, i) => sum + i.size, 0), [items]);

  /**
   * Opening the dialog resets the reference panel here rather than in the effect below: a
   * synchronous setState inside an effect body triggers a second render pass before the browser
   * paints. An event handler is the right place for state that a click causes.
   */
  function openDetail(item: MediaItem) {
    setSelected(item);
    setRefs(null);
    setDeleteError(null);
    setRefsLoading(true);
  }

  // Asks the server where the image is used, so the delete button can carry a real count.
  useEffect(() => {
    if (!selected) return;
    let cancelled = false;

    fetch(`/api/admin/media/${encodeURIComponent(selected.name)}`)
      .then((r) => r.json())
      .then((data: { total?: number; references?: Reference[] }) => {
        if (cancelled) return;
        setRefs({ total: data.total ?? 0, list: data.references ?? [] });
      })
      .catch(() => {
        if (!cancelled) setRefs(null);
      })
      .finally(() => {
        if (!cancelled) setRefsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  // Escape closes the dialog, the way every other overlay in this admin will.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;

    setUploading(true);
    setOutcomes([]);
    try {
      const form = new FormData();
      for (const file of list) form.append("files", file);

      const response = await fetch("/api/admin/media", { method: "POST", body: form });
      const data = (await response.json()) as { error?: string; results?: UploadOutcome[] };

      if (!response.ok) {
        setOutcomes([{ name: "", ok: false, error: data.error ?? "Tải lên thất bại" }]);
        return;
      }
      setOutcomes(data.results ?? []);
      startTransition(() => router.refresh());
    } catch {
      setOutcomes([{ name: "", ok: false, error: "Không kết nối được tới máy chủ" }]);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
      window.prompt("Sao chép đường dẫn:", url);
    }
  }

  async function remove(item: MediaItem, force: boolean) {
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(
        `/api/admin/media/${encodeURIComponent(item.name)}${force ? "?force=1" : ""}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { error?: string; orphans?: OrphanIssue[] };
      if (!response.ok) {
        setDeleteError(data.error ?? "Xoá thất bại");
        return;
      }
      setSelected(null);
      setBroken(data.orphans?.length ? { name: item.name, orphans: data.orphans } : null);
      startTransition(() => router.refresh());
    } catch {
      setDeleteError("Không kết nối được tới máy chủ");
    } finally {
      setDeleting(false);
    }
  }

  const inUse = refs !== null && refs.total > 0;

  return (
    <>
      <div
        className={"adm-drop" + (dragging ? " adm-drop--over" : "")}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(e.dataTransfer.files);
        }}
      >
        <p className="adm-drop__title">Kéo ảnh vào đây để tải lên</p>
        <p className="adm-dim">
          Chấp nhận {accept.join(", ")} · tối đa {Math.round(maxBytes / 1024 / 1024)} MB mỗi ảnh ·
          ảnh lớn sẽ được thu nhỏ và chuyển sang WebP nếu nhẹ hơn
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          className="adm-visually-hidden"
          id="adm-upload"
          onChange={(e) => e.target.files && void upload(e.target.files)}
        />
        <label htmlFor="adm-upload" className="adm-btn" aria-disabled={uploading}>
          {uploading ? "Đang tải lên…" : "Chọn ảnh từ máy"}
        </label>
      </div>

      {outcomes.length > 0 ? (
        <ul className="adm-upload-report">
          {outcomes.map((outcome, index) => (
            <li key={index} className={outcome.ok ? "adm-ok" : "adm-bad"}>
              {outcome.ok ? (
                <>
                  <strong>{outcome.name}</strong> → <code className="adm-code">{outcome.url}</code>{" "}
                  ({formatSize(outcome.size)}
                  {outcome.converted ? ", đã chuyển WebP" : ""})
                </>
              ) : (
                <>
                  <strong>{outcome.name}</strong> {outcome.error}
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {broken ? (
        <div className="adm-note adm-note--alert">
          <strong>Đã xoá {broken.name}, và {broken.orphans.length} chỗ đang trỏ tới nó giờ hỏng:</strong>
          <ul>
            {broken.orphans.map((issue, index) => (
              <li key={`${issue.slug}-${issue.field}-${index}`}>
                {issue.where}
                {issue.block === null ? "" : ` · khối ${issue.block + 1} (${issue.blockName})`} ·{" "}
                <code className="adm-code">{issue.field}</code>
              </li>
            ))}
          </ul>
          Mở từng trang để chọn ảnh khác. Danh sách đầy đủ luôn có ở{" "}
          <a href="/admin/health">Kiểm tra dữ liệu</a>.
          <div className="adm-quickedit__actions">
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setBroken(null)}>
              Đã hiểu
            </button>
          </div>
        </div>
      ) : null}

      <div className="adm-toolbar">
        <label htmlFor="adm-search">Tìm theo tên tệp</label>
        <input
          id="adm-search"
          className="adm-input adm-select"
          type="search"
          value={query}
          placeholder="ví dụ: banner"
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="adm-dim">
          {visible.length} / {items.length} ảnh · tổng {formatSize(totalBytes)}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="adm-note">Không có ảnh nào khớp với từ khoá.</div>
      ) : (
        <ul className="adm-media-grid">
          {visible.map((item) => (
            <li key={item.name}>
              <button type="button" className="adm-media-card" onClick={() => openDetail(item)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="adm-media-card__img" src={item.url} alt={item.name} loading="lazy" />
                <span className="adm-media-card__name">{item.name}</span>
                <span className="adm-dim">
                  {formatSize(item.size)}
                  {item.width && item.height ? ` · ${item.width}×${item.height}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected ? (
        <div
          className="adm-modal"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="adm-modal__box">
            <div className="adm-modal__head">
              <strong>{selected.name}</strong>
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                onClick={() => setSelected(null)}
              >
                Đóng
              </button>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="adm-modal__img" src={selected.url} alt={selected.name} />

            <dl className="adm-meta">
              <dt>Đường dẫn</dt>
              <dd>
                <code className="adm-code">{selected.url}</code>
              </dd>
              <dt>Dung lượng</dt>
              <dd>{formatSize(selected.size)}</dd>
              <dt>Kích thước</dt>
              <dd>
                {selected.width && selected.height
                  ? `${selected.width} × ${selected.height} px`
                  : "không đọc được"}
              </dd>
              <dt>Đang dùng</dt>
              <dd>
                {refsLoading
                  ? "đang kiểm tra…"
                  : refs === null
                    ? "không kiểm tra được"
                    : refs.total === 0
                      ? "không nơi nào"
                      : `${refs.total} chỗ`}
              </dd>
            </dl>

            {deleteError ? <div className="adm-error">{deleteError}</div> : null}

            {inUse ? (
              <div className="adm-note adm-note--warn">
                Ảnh này đang được dùng ở {refs.total} chỗ:{" "}
                {refs.list
                  .map((r) => `${FILE_LABELS[r.file] ?? r.file} (${r.count})`)
                  .join(", ")}
                . Xoá sẽ làm ảnh vỡ trên trang thật. Hãy gỡ tham chiếu trước, hoặc bấm &ldquo;Vẫn
                xoá&rdquo; nếu bạn chắc chắn.
              </div>
            ) : null}

            <div className="adm-quickedit__actions">
              <button type="button" className="adm-btn" onClick={() => copyUrl(selected.url)}>
                {copied === selected.url ? "Đã sao chép" : "Sao chép đường dẫn"}
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--danger"
                disabled={deleting || refsLoading}
                onClick={() => remove(selected, inUse)}
              >
                {deleting ? "Đang xoá…" : inUse ? "Vẫn xoá" : "Xoá ảnh"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
