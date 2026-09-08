"use client";

import { useEffect, useMemo, useState } from "react";

import { BLOCK_NAMES, BLOCK_SCHEMAS } from "@/lib/blockSchemas";

import BlockThumb from "./BlockThumb";

/**
 * Bảng chọn loại khối để thêm vào trang.
 *
 * Lưới hình chứ không phải danh sách tên: người biên tập biết mình cần "ảnh cạnh nội dung" khi nhìn
 * thấy bố cục đó, chứ không biết `ImageContentSection` là gì. Tên tiếng Việt và câu mô tả nằm dưới
 * hình, còn tên component thì không xuất hiện ở đâu trên giao diện này.
 */
export default function AddBlockPanel({
  onPick,
  onClose,
}: {
  onPick: (blockName: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return BLOCK_NAMES;
    return BLOCK_NAMES.filter((name) => {
      const schema = BLOCK_SCHEMAS[name];
      return (
        schema.label.toLowerCase().includes(needle) ||
        schema.description.toLowerCase().includes(needle)
      );
    });
  }, [query]);

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="adm-modal__box adm-modal__box--wide" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal__head">
          <strong>Thêm khối</strong>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Đóng
          </button>
        </div>

        <input
          className="adm-input"
          placeholder="Tìm theo tên hoặc mô tả…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />

        <div className="adm-blockgrid">
          {visible.map((name) => {
            const schema = BLOCK_SCHEMAS[name];
            return (
              <button type="button" key={name} className="adm-blockcard" onClick={() => onPick(name)}>
                <BlockThumb name={name} />
                <strong>{schema.label}</strong>
                <small>{schema.description}</small>
              </button>
            );
          })}
          {visible.length === 0 ? <p className="adm-dim">Không có loại khối nào khớp.</p> : null}
        </div>
      </div>
    </div>
  );
}
