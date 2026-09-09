"use client";

import { useEffect, useRef, useState } from "react";

import { MediaPickerDialog } from "@/app/admin/(shell)/pages/[slug]/pickers";
import { sanitizeHtml } from "@/lib/sanitize-html";

/**
 * Trình soạn thân bài blog.
 *
 * **Làm sạch bằng đúng hàm mà máy chủ dùng** (`sanitizeHtml`), không phải bằng `rich-text.ts`. Đó
 * là điểm khác quan trọng nhất so với ô richtext của trình sửa khối: `rich-text.ts` chạy bằng DOM
 * của trình duyệt và có bộ luật riêng, nên thứ người viết nhìn thấy có thể khác thứ được lưu. Ở đây
 * hai bên là **một hàm duy nhất** — hàm đó thuần, không cần DOM, nên chạy được cả hai phía. Người
 * viết dán một đoạn vào và thấy ngay cái sẽ được lưu, không có bất ngờ ở bước sau.
 *
 * Vùng soạn là `contentEditable` **không kiểm soát**: React ghi `innerHTML` một lần lúc gắn vào
 * DOM rồi để trình duyệt tự quản. Ghi lại `innerHTML` sau mỗi phím sẽ đẩy con trỏ về đầu dòng. Vì
 * thế việc làm sạch chạy vào hai lúc — khi **dán** (nguồn HTML bẩn số một trong thực tế) và khi
 * **rời ô** — chứ không chạy theo từng phím.
 *
 * `document.execCommand` đã bị đánh dấu deprecated. Nó vẫn ở đây vì nó là cách duy nhất mọi trình
 * duyệt đều làm được định dạng inline mà không phải kéo cả một thư viện soạn thảo (ProseMirror,
 * Slate…) vào một trang admin — thêm vài trăm KB và một mô hình dữ liệu thứ hai để đồng bộ, đổi lấy
 * những nút mà `execCommand` đã làm đúng.
 */

/** Nút chỉ cần gọi một lệnh, không cần hỏi thêm gì. */
const SIMPLE_TOOLS: { label: string; title: string; command: string; value?: string }[] = [
  { label: "H2", title: "Tiêu đề mục", command: "formatBlock", value: "h2" },
  { label: "H3", title: "Tiêu đề phụ", command: "formatBlock", value: "h3" },
  { label: "H4", title: "Tiêu đề nhỏ", command: "formatBlock", value: "h4" },
  { label: "¶", title: "Đoạn văn thường", command: "formatBlock", value: "p" },
  { label: "B", title: "Đậm", command: "bold" },
  { label: "I", title: "Nghiêng", command: "italic" },
  { label: "U", title: "Gạch chân", command: "underline" },
  { label: "• —", title: "Danh sách không thứ tự", command: "insertUnorderedList" },
  { label: "1. —", title: "Danh sách có thứ tự", command: "insertOrderedList" },
  { label: "❝", title: "Trích dẫn", command: "formatBlock", value: "blockquote" },
  { label: "──", title: "Đường kẻ ngang", command: "insertHorizontalRule" },
  { label: "✕", title: "Xoá định dạng", command: "removeFormat" },
];

/**
 * Không có nút H1.
 *
 * `h1` của trang là tiêu đề bài. Hai `h1` trên một trang là lỗi SEO kinh điển, và bộ làm sạch phía
 * máy chủ cũng gỡ `h1` — nên nút này vắng mặt là để hai đầu nói cùng một chuyện, chứ không phải để
 * người viết bấm rồi mất công tìm hiểu vì sao định dạng biến mất sau khi lưu.
 */

type Panel = null | "link" | "image" | "video";

export default function RichText({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);
  const [source, setSource] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [picking, setPicking] = useState(false);

  const [linkUrl, setLinkUrl] = useState("");
  const [linkNofollow, setLinkNofollow] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [panelError, setPanelError] = useState<string | null>(null);

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = value ?? "";
    // Cố ý chỉ chạy lúc gắn vào DOM — xem doc comment ở đầu file.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Ghi nhớ vùng chọn trước khi con trỏ rời khỏi vùng soạn.
   *
   * Bấm vào một ô nhập trong bảng công cụ sẽ làm mất vùng chọn, và `execCommand` sau đó không biết
   * áp định dạng vào đâu — chèn liên kết sẽ rơi vào hư không. Lưu `Range` lúc còn giữ được rồi khôi
   * phục ngay trước khi chạy lệnh là cách rẻ nhất để nút "Chèn liên kết" hoạt động như người dùng
   * mong đợi.
   */
  function remember() {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && ref.current?.contains(selection.anchorNode)) {
      saved.current = selection.getRangeAt(0).cloneRange();
    }
  }

  function restore() {
    const selection = window.getSelection();
    if (!selection || !saved.current) return;
    selection.removeAllRanges();
    selection.addRange(saved.current);
  }

  function run(command: string, argument?: string) {
    ref.current?.focus();
    restore();
    document.execCommand(command, false, argument);
    if (ref.current) onChange(ref.current.innerHTML);
  }

  function insert(html: string) {
    run("insertHTML", html);
    closePanel();
  }

  function closePanel() {
    setPanel(null);
    setPanelError(null);
  }

  /* ---------------------------------------------------------------- chèn */

  function insertLink() {
    const url = linkUrl.trim();
    if (!url) return setPanelError("Nhập địa chỉ liên kết");
    // Liên kết ngoài mở tab mới; `rel` do bộ làm sạch bổ sung `noopener noreferrer`, ở đây chỉ thêm
    // `nofollow` khi người viết chọn — đó là quyết định về SEO, không phải về an toàn.
    const external = /^https?:\/\//i.test(url);
    const rel = [linkNofollow ? "nofollow" : "", external ? "noopener noreferrer" : ""]
      .filter(Boolean)
      .join(" ");
    const attrs = [
      `href="${url.replace(/"/g, "&quot;")}"`,
      external ? 'target="_blank"' : "",
      rel ? `rel="${rel}"` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const selection = window.getSelection();
    const text = selection?.toString() || url;
    insert(`<a ${attrs}>${text.replace(/</g, "&lt;")}</a>`);
    setLinkUrl("");
    setLinkNofollow(false);
  }

  function insertImage() {
    if (!imageUrl) return setPanelError("Chọn một ảnh từ thư viện");
    // `alt` bắt buộc, và đây là chỗ duy nhất bắt buộc được: bộ làm sạch phía máy chủ chỉ có thể
    // thêm `alt=""` cho ảnh thiếu nó, chứ không đoán được ảnh vẽ gì. Ảnh thiếu mô tả là lỗi SEO và
    // khả năng tiếp cận phổ biến nhất, nên nó bị chặn ở đúng lúc người viết còn nhìn thấy tấm ảnh.
    if (!imageAlt.trim()) return setPanelError("Nhập mô tả ảnh (alt) — bắt buộc");
    insert(
      `<figure><img src="${imageUrl}" alt="${imageAlt.trim().replace(/"/g, "&quot;")}" loading="lazy"></figure>`,
    );
    setImageUrl("");
    setImageAlt("");
  }

  /**
   * Địa chỉ YouTube → dạng nhúng.
   *
   * Nhận cả `watch?v=`, `youtu.be/` lẫn `/embed/` vì đó là ba thứ người ta thật sự dán vào, và chỉ
   * dạng thứ ba mới nhúng được. Bắt người viết tự đổi là bắt họ nhớ một chi tiết kỹ thuật mà máy
   * suy ra được chắc chắn.
   */
  function embedUrl(raw: string): string | null {
    const url = raw.trim();
    const id =
      url.match(/[?&]v=([\w-]{6,})/)?.[1] ??
      url.match(/youtu\.be\/([\w-]{6,})/)?.[1] ??
      url.match(/\/embed\/([\w-]{6,})/)?.[1];
    return id ? `https://www.youtube.com/embed/${id}` : null;
  }

  function insertVideo() {
    const src = embedUrl(videoUrl);
    if (!src) return setPanelError("Không nhận ra địa chỉ YouTube");
    insert(
      `<figure><iframe src="${src}" width="560" height="315" title="Video" allowfullscreen></iframe></figure>`,
    );
    setVideoUrl("");
  }

  /* ---------------------------------------------------------------- giao diện */

  if (source) {
    return (
      <div className="adm-rich">
        <div className="adm-rich__bar">
          <button
            type="button"
            className="adm-rich__tool adm-rich__tool--on"
            onClick={() => setSource(false)}
          >
            Soạn thảo
          </button>
          <span className="adm-dim">Mã vẫn đi qua bộ làm sạch khi lưu.</span>
        </div>
        <textarea
          className="adm-input adm-input--area adm-rich__source"
          rows={20}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onChange(sanitizeHtml(e.target.value).html)}
        />
      </div>
    );
  }

  return (
    <div className="adm-rich">
      <div className="adm-rich__bar">
        {SIMPLE_TOOLS.map((tool) => (
          <button
            key={tool.label + tool.command}
            type="button"
            className="adm-rich__tool"
            title={tool.title}
            // Giữ con trỏ trong vùng soạn: nút nhận focus thì lệnh không biết áp vào đâu.
            onMouseDown={(e) => {
              e.preventDefault();
              remember();
            }}
            onClick={() => run(tool.command, tool.value)}
          >
            {tool.label}
          </button>
        ))}

        <button
          type="button"
          className={"adm-rich__tool" + (panel === "link" ? " adm-rich__tool--on" : "")}
          title="Chèn liên kết"
          onMouseDown={(e) => {
            e.preventDefault();
            remember();
          }}
          onClick={() => setPanel(panel === "link" ? null : "link")}
        >
          🔗
        </button>
        <button
          type="button"
          className={"adm-rich__tool" + (panel === "image" ? " adm-rich__tool--on" : "")}
          title="Chèn ảnh từ thư viện"
          onMouseDown={(e) => {
            e.preventDefault();
            remember();
          }}
          onClick={() => setPanel(panel === "image" ? null : "image")}
        >
          🖼
        </button>
        <button
          type="button"
          className={"adm-rich__tool" + (panel === "video" ? " adm-rich__tool--on" : "")}
          title="Nhúng video YouTube"
          onMouseDown={(e) => {
            e.preventDefault();
            remember();
          }}
          onClick={() => setPanel(panel === "video" ? null : "video")}
        >
          ▶
        </button>

        <button
          type="button"
          className="adm-rich__tool adm-rich__tool--right"
          onClick={() => setSource(true)}
        >
          HTML
        </button>
      </div>

      {panel ? (
        <div className="adm-rich__panel">
          {panel === "link" ? (
            <>
              <input
                className="adm-input"
                placeholder="https://… hoặc /tin-tuc/bai-khac"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
              <label className="adm-checkline">
                <input
                  type="checkbox"
                  checked={linkNofollow}
                  onChange={(e) => setLinkNofollow(e.target.checked)}
                />
                Thêm rel=&quot;nofollow&quot;
              </label>
              <button type="button" className="adm-btn" onClick={insertLink}>
                Chèn
              </button>
            </>
          ) : null}

          {panel === "image" ? (
            <>
              <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setPicking(true)}>
                {imageUrl ? "Đổi ảnh" : "Chọn ảnh…"}
              </button>
              {imageUrl ? <code className="adm-code">{imageUrl}</code> : null}
              <input
                className="adm-input"
                placeholder="Mô tả ảnh (alt) — bắt buộc"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
              />
              <button type="button" className="adm-btn" onClick={insertImage}>
                Chèn
              </button>
            </>
          ) : null}

          {panel === "video" ? (
            <>
              <input
                className="adm-input"
                placeholder="Dán địa chỉ YouTube"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
              <button type="button" className="adm-btn" onClick={insertVideo}>
                Nhúng
              </button>
            </>
          ) : null}

          <button type="button" className="adm-linkbtn" onClick={closePanel}>
            Đóng
          </button>
          {panelError ? <span className="adm-bad">{panelError}</span> : null}
        </div>
      ) : null}

      <div
        ref={ref}
        className="adm-rich__area adm-rich__area--tall"
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        onBlur={(e) => {
          const clean = sanitizeHtml((e.target as HTMLDivElement).innerHTML).html;
          (e.target as HTMLDivElement).innerHTML = clean;
          onChange(clean);
        }}
        onPaste={(e) => {
          // Dán là nguồn HTML bẩn số một: Word và Google Docs mang theo `style`, `class="Mso…"` và
          // cả cây `<span>` lồng nhau. Chặn hành vi mặc định rồi chèn bản đã lọc.
          e.preventDefault();
          const html = e.clipboardData.getData("text/html");
          const text = e.clipboardData.getData("text/plain");
          document.execCommand(
            "insertHTML",
            false,
            html ? sanitizeHtml(html).html : text.replace(/</g, "&lt;"),
          );
          if (ref.current) onChange(ref.current.innerHTML);
        }}
      />

      {picking ? (
        <MediaPickerDialog
          current={imageUrl}
          onPick={(url) => setImageUrl(url)}
          onClose={() => setPicking(false)}
        />
      ) : null}
    </div>
  );
}
