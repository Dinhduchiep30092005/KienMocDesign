"use client";

import { useEffect, useMemo, useState } from "react";

import { useEditorAssets, type CatalogueItem } from "./editor-assets";

/** Đóng hộp thoại bằng Escape — thói quen chung của mọi lớp phủ trong admin này. */
function useEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
}

/* ------------------------------------------------------------------ chọn ảnh */

/**
 * Bộ chọn ảnh: lưới ảnh trong `public/files` có ô tìm theo tên.
 *
 * Không có ô gõ đường dẫn: đường dẫn gõ tay là cách nhanh nhất để trang thật hiện ảnh vỡ, và thư
 * viện ở Task 02 đã là nơi duy nhất ảnh được thêm vào.
 */
export function MediaPickerDialog({
  current,
  onPick,
  onClose,
}: {
  current: string;
  onPick: (url: string) => void;
  onClose: () => void;
}) {
  const { media } = useEditorAssets();
  const [query, setQuery] = useState("");
  useEscape(onClose);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? media.filter((m) => m.name.toLowerCase().includes(needle)) : media;
  }, [media, query]);

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="adm-modal__box adm-modal__box--wide" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__head">
          <strong>Chọn ảnh</strong>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Đóng
          </button>
        </div>

        <input
          className="adm-input"
          placeholder="Tìm theo tên tệp…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />

        <div className="adm-picker-grid">
          {visible.map((item) => (
            <button
              type="button"
              key={item.name}
              className={
                "adm-picker-card" + (item.url === current ? " adm-picker-card--on" : "")
              }
              onClick={() => {
                onPick(item.url);
                onClose();
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt="" loading="lazy" />
              <span>{item.name}</span>
            </button>
          ))}
          {visible.length === 0 ? <p className="adm-dim">Không có ảnh nào khớp.</p> : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ chọn bài viết / chuyên mục */

/**
 * Bộ chọn mục cho `itemPicker`.
 *
 * Bên trái là những mục đã chọn, **theo đúng thứ tự sẽ hiện trên trang** và đổi được thứ tự; bên
 * phải là toàn bộ bài viết/chuyên mục có ảnh đại diện để nhận ra bằng mắt. Chuỗi `"post-79"` do đây
 * sinh ra, không ai gõ tay.
 */
export function ItemPickerDialog({
  selected,
  onChange,
  onClose,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
  onClose: () => void;
}) {
  const { catalogue } = useEditorAssets();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "post" | "cat">("all");
  useEscape(onClose);

  const byRef = useMemo(() => {
    const map = new Map<string, CatalogueItem>();
    for (const item of catalogue) map.set(item.ref, item);
    return map;
  }, [catalogue]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalogue.filter((item) => {
      if (kind !== "all" && item.kind !== kind) return false;
      if (!needle) return true;
      return (
        item.name.toLowerCase().includes(needle) || item.slug.toLowerCase().includes(needle)
      );
    });
  }, [catalogue, kind, query]);

  const chosen = new Set(selected);

  function toggle(ref: string) {
    onChange(chosen.has(ref) ? selected.filter((r) => r !== ref) : [...selected, ref]);
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= selected.length) return;
    const next = [...selected];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="adm-modal__box adm-modal__box--wide" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__head">
          <strong>Chọn nội dung hiển thị</strong>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Xong
          </button>
        </div>

        <div className="adm-picker-split">
          <div className="adm-picker-chosen">
            <p className="adm-picker-chosen__head">Đã chọn ({selected.length})</p>
            {selected.length === 0 ? (
              <p className="adm-dim">Chưa chọn mục nào.</p>
            ) : (
              <ol className="adm-picker-chosen__list">
                {selected.map((ref, index) => {
                  const item = byRef.get(ref);
                  return (
                    <li key={ref}>
                      <span className="adm-picker-chosen__name">
                        {item ? item.name : <em className="adm-dim">{ref} (không còn tồn tại)</em>}
                      </span>
                      <span className="adm-picker-chosen__tools">
                        <button
                          type="button"
                          className="adm-linkbtn"
                          onClick={() => move(index, -1)}
                          disabled={index === 0}
                          aria-label="Lên trên"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="adm-linkbtn"
                          onClick={() => move(index, 1)}
                          disabled={index === selected.length - 1}
                          aria-label="Xuống dưới"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="adm-linkbtn adm-linkbtn--danger"
                          onClick={() => onChange(selected.filter((r) => r !== ref))}
                          aria-label="Bỏ chọn"
                        >
                          ✕
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="adm-picker-source">
            <div className="adm-picker-source__bar">
              <input
                className="adm-input"
                placeholder="Tìm theo tên hoặc đường dẫn…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              <select
                className="adm-select"
                value={kind}
                onChange={(e) => setKind(e.target.value as "all" | "post" | "cat")}
              >
                <option value="all">Tất cả</option>
                <option value="post">Bài viết</option>
                <option value="cat">Chuyên mục</option>
              </select>
            </div>

            <div className="adm-picker-grid">
              {visible.map((item) => (
                <button
                  type="button"
                  key={item.ref}
                  className={
                    "adm-picker-card" + (chosen.has(item.ref) ? " adm-picker-card--on" : "")
                  }
                  onClick={() => toggle(item.ref)}
                >
                  {item.backgroundImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.backgroundImg} alt="" loading="lazy" />
                  ) : (
                    <span className="adm-picker-card__blank">Không ảnh</span>
                  )}
                  <span>{item.name}</span>
                  <small className="adm-dim">{item.kind === "post" ? "Bài viết" : "Chuyên mục"}</small>
                </button>
              ))}
              {visible.length === 0 ? <p className="adm-dim">Không có mục nào khớp.</p> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
