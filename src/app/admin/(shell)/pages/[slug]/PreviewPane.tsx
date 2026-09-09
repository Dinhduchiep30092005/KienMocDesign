"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  EDITOR_SOURCE,
  parsePreviewMessage,
  type PreviewMessage,
} from "@/lib/preview-protocol";
import type { BodyBlock } from "@/lib/types";

/**
 * Cột giữa: khung xem trước cập nhật theo thời gian thực.
 *
 * Khung **không** tải lại sau mỗi lần gõ. Nó được tải đúng một lần, rồi trình sửa bắn `body[]` hiện
 * tại vào qua `postMessage`; bên trong khung, React render lại bằng dữ liệu trong bộ nhớ. Đó là
 * khác biệt giữa "thấy ngay" và "chớp trắng một cái rồi mới thấy" — và cũng là lý do không có gì
 * chạm tới đĩa cho tới khi bấm lưu ở Task 05.
 *
 * Gửi có debounce 300ms: gõ một câu tiêu đề là vài chục lần đổi state, mỗi lần gửi là một lần
 * React trong khung render lại cả trang.
 */

const VIEWPORTS = {
  desktop: { width: 1440, label: "Máy tính" },
  mobile: { width: 390, label: "Điện thoại" },
} as const;

type ViewportKey = keyof typeof VIEWPORTS;

export default function PreviewPane({
  previewPath,
  body,
  selected,
  onPreviewMessage,
}: {
  /** Đường dẫn route xem trước của thứ đang sửa: `/preview/<slug>` hoặc `/preview/du-an/<…>`. */
  previewPath: string;
  body: BodyBlock[];
  selected: number;
  onPreviewMessage: (message: PreviewMessage) => void;
}) {
  const [viewport, setViewport] = useState<ViewportKey>("desktop");
  const [ready, setReady] = useState(false);
  const [box, setBox] = useState({ width: 0, height: 0 });

  const frameRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const send = useCallback((message: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage(
      { source: EDITOR_SOURCE, ...message },
      // Không dùng "*": thông điệp mang toàn bộ nội dung trang chưa xuất bản.
      window.location.origin,
    );
  }, []);

  // Nghe khung báo về. Bỏ qua mọi thứ không đúng origin và không đúng hình dạng.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const message = parsePreviewMessage(event.data);
      if (!message) return;
      if (message.type === "ready") setReady(true);
      onPreviewMessage(message);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onPreviewMessage]);

  // Đẩy nội dung sang khung, gộp các lần gõ liên tiếp lại.
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => send({ type: "body", body, selected }), 300);
    return () => window.clearTimeout(timer);
  }, [body, selected, ready, send]);

  // Chọn khối ở cột trái thì khung cuộn tới đúng chỗ đó.
  useEffect(() => {
    if (!ready || selected < 0) return;
    send({ type: "scroll-to", blockId: selected });
  }, [selected, ready, send]);

  /**
   * Đo khung chứa để thu nhỏ trang 1440px vào cột giữa.
   *
   * Bỏ qua khi kích thước không đổi: đây là `ResizeObserver` quan sát một phần tử mà chính state
   * này ảnh hưởng tới, và `setState` vô điều kiện sẽ chạy vòng vô tận.
   */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(() => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      setBox((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const target = VIEWPORTS[viewport].width;
  const scale = box.width > 0 ? Math.min(1, box.width / target) : 1;

  return (
    <section className="adm-editor__preview">
      <div className="adm-editor__colhead">
        Xem trước
        <span className="adm-viewport">
          {(Object.keys(VIEWPORTS) as ViewportKey[]).map((key) => (
            <button
              type="button"
              key={key}
              className={"adm-viewport__btn" + (viewport === key ? " adm-viewport__btn--on" : "")}
              onClick={() => setViewport(key)}
            >
              {VIEWPORTS[key].label} {VIEWPORTS[key].width}px
            </button>
          ))}
        </span>
      </div>

      <div className="adm-stage" ref={stageRef}>
        <iframe
          ref={frameRef}
          className="adm-stage__frame"
          src={previewPath}
          title="Xem trước trang"
          style={{
            width: target,
            // Chiều cao bù lại đúng phần đã thu nhỏ, để khung vẫn lấp đầy cột theo chiều dọc.
            height: scale > 0 ? box.height / scale : box.height,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        />
      </div>
    </section>
  );
}
