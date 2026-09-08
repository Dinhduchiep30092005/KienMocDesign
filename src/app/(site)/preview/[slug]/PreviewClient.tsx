"use client";

import { useEffect, useState } from "react";

import DynamicRenderer from "@/components/site/DynamicRenderer";
import {
  BLOCK_ATTR,
  FIELD_ATTR,
  KIND_ATTR,
  LABEL_ATTR,
  annotatePreview,
} from "@/lib/preview-annotate";
import { PREVIEW_SOURCE, parseEditorMessage } from "@/lib/preview-protocol";
import type { BodyBlock } from "@/lib/types";

/**
 * Nội dung trang bên trong khung xem trước.
 *
 * Nó render đúng `DynamicRenderer` mà trang thật dùng, với đúng bộ CSS gốc và đúng header/footer —
 * khác biệt duy nhất là `body[]` đến từ `postMessage` của trình sửa thay vì từ file. Không có đường
 * nào từ đây ghi xuống đĩa: dữ liệu chỉ sống trong bộ nhớ tab này.
 *
 * Lớp CSS ở dưới nằm trong chính component thay vì trong `site.css`. Quy tắc "không viết CSS mới"
 * bảo vệ bản clone; các luật này chỉ chọn theo `[data-field-key]`, thứ không bao giờ tồn tại trên
 * trang công khai, nên chúng không thể chạm tới một pixel nào của bản clone.
 */

/** Viền dùng `outline` chứ không phải `border`: border chiếm chỗ và làm lệch bố cục. */
const PREVIEW_CSS = `
[${FIELD_ATTR}] { cursor: pointer; }
[${FIELD_ATTR}]:hover { outline: 2px solid #2271b1; outline-offset: -2px; }
[${BLOCK_ATTR}].kmd-selected { outline: 2px dashed rgba(34, 113, 177, .65); outline-offset: -2px; }
#kmd-tip {
  position: fixed;
  z-index: 2147483647;
  padding: 2px 8px;
  border-radius: 3px;
  background: #2271b1;
  color: #fff;
  font: 12px/1.6 -apple-system, "Segoe UI", Roboto, sans-serif;
  pointer-events: none;
  white-space: nowrap;
}
`;

function sameOrigin(event: MessageEvent): boolean {
  return event.origin === window.location.origin;
}

export default function PreviewClient({ initialBody }: { initialBody: BodyBlock[] }) {
  const [body, setBody] = useState<BodyBlock[]>(initialBody);
  const [selected, setSelected] = useState<number | null>(null);

  // Nhận dữ liệu từ trình sửa. Origin phải khớp và hình dạng phải qua `parseEditorMessage` — kênh
  // `message` là kênh mà bất kỳ trang nào cũng gửi vào được.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (!sameOrigin(event)) return;
      const message = parseEditorMessage(event.data);
      if (!message) return;

      if (message.type === "body") {
        setBody(message.body);
        setSelected(message.selected);
        return;
      }

      if (message.type === "scroll-to") {
        const target = document.querySelector(`[${BLOCK_ATTR}="${message.blockId}"]`);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ source: PREVIEW_SOURCE, type: "ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Gắn nhãn lại sau mỗi lần dữ liệu đổi. Lần chạy trễ là để đón những khối dựng DOM muộn —
  // Swiper nhân bản slide ở chế độ chạy vòng, và ảnh chỉ có thẻ `img` sau khi tải xong.
  useEffect(() => {
    // Tìm từ `document` chứ không bọc `DynamicRenderer` trong một div để giữ ref: thêm một node
    // quanh `.content-page` là đúng thứ Task 04 cấm, vì nó chen vào giữa khối và cha của nó.
    const root = document.querySelector(".content-page");
    annotatePreview(root, body);
    const timer = window.setTimeout(() => annotatePreview(root, body), 400);
    return () => window.clearTimeout(timer);
  }, [body]);

  // Viền nét đứt quanh khối đang chọn ở cột trái.
  useEffect(() => {
    for (const el of document.querySelectorAll(".kmd-selected")) el.classList.remove("kmd-selected");
    if (selected === null) return;
    document.querySelector(`[${BLOCK_ATTR}="${selected}"]`)?.classList.add("kmd-selected");
  }, [selected, body]);

  // Bấm để chọn, và chú giải khi rê chuột.
  useEffect(() => {
    const tip = document.createElement("div");
    tip.id = "kmd-tip";
    tip.hidden = true;
    document.body.appendChild(tip);

    function onOver(event: MouseEvent) {
      const el = (event.target as Element | null)?.closest?.(`[${FIELD_ATTR}]`);
      if (!el) {
        tip.hidden = true;
        return;
      }
      const box = el.getBoundingClientRect();
      tip.textContent = el.getAttribute(LABEL_ATTR) ?? "";
      tip.hidden = false;
      tip.style.left = Math.max(4, box.left) + "px";
      tip.style.top = (box.top > 24 ? box.top - 24 : box.bottom + 4) + "px";
    }

    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      if (!target) return;

      const blockEl = target.closest(`[${BLOCK_ATTR}]`);
      if (!blockEl) return;

      // Trong khung xem trước, mọi liên kết đều chết: bấm vào thẻ dự án mà khung điều hướng đi thì
      // người biên tập mất luôn trang đang sửa.
      const link = target.closest("a");
      if (link) event.preventDefault();

      const fieldEl = target.closest(`[${FIELD_ATTR}]`);
      window.parent?.postMessage(
        {
          source: PREVIEW_SOURCE,
          type: "select-field",
          blockId: Number(blockEl.getAttribute(BLOCK_ATTR)),
          fieldPath: fieldEl?.getAttribute(FIELD_ATTR) ?? null,
          isImage: fieldEl?.getAttribute(KIND_ATTR) === "image",
        },
        window.location.origin,
      );
    }

    document.addEventListener("mouseover", onOver, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("mouseover", onOver, true);
      document.removeEventListener("click", onClick, true);
      tip.remove();
    };
  }, []);

  return (
    <>
      {/*
        `href` + `precedence` là cách React 19 nhấc thẻ style lên `<head>`. Không có chúng, thẻ này
        nằm ngay cạnh `.content-page` và trở thành phần tử con đầu tiên của khung trang — vô hình,
        nhưng vẫn đếm trong `:nth-child`, thứ mà bộ CSS gốc có dùng.
      */}
      <style href="kmd-preview" precedence="high">
        {PREVIEW_CSS}
      </style>
      <DynamicRenderer body={body} />
    </>
  );
}
