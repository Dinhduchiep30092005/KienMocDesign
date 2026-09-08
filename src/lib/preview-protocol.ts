import type { BodyBlock } from "./types";

/**
 * Giao thức `postMessage` giữa trình sửa và khung xem trước.
 *
 * Hai đầu nằm ở hai `window` khác nhau nên không dùng chung state được; thứ dùng chung được là
 * file này. Mọi hình dạng thông điệp và **mọi phép kiểm tra** đều ở đây, để không có đầu nào tự
 * đoán lấy cấu trúc của đầu kia.
 *
 * Ba quy tắc an toàn, và cả ba đều bắt buộc vì `message` là kênh mà bất kỳ trang nào cũng gửi vào
 * được:
 *
 * 1. **Kiểm `event.origin` ở cả hai đầu.** Chỉ chấp nhận đúng origin của chính site mình.
 * 2. **Kiểm hình dạng trước khi dùng.** `parseEditorMessage` dựng lại một `BodyBlock[]` sạch từ dữ
 *    liệu nhận được thay vì tin vào thứ gửi tới; sai hình dạng thì trả `null`.
 * 3. **Không `eval`, không đổ HTML thẳng từ thông điệp.** Nội dung chỉ đi vào React như dữ liệu,
 *    qua đúng các component đã có.
 */

/** Nhãn nguồn, để bỏ qua thông điệp của React DevTools, extension và mọi thứ khác dùng chung kênh. */
export const EDITOR_SOURCE = "kmd-editor";
export const PREVIEW_SOURCE = "kmd-preview";

/** Trình sửa → khung xem trước. */
export type EditorMessage =
  | { source: typeof EDITOR_SOURCE; type: "body"; body: BodyBlock[]; selected: number | null }
  | { source: typeof EDITOR_SOURCE; type: "scroll-to"; blockId: number };

/** Khung xem trước → trình sửa. */
export type PreviewMessage =
  | { source: typeof PREVIEW_SOURCE; type: "ready" }
  | {
      source: typeof PREVIEW_SOURCE;
      type: "select-field";
      blockId: number;
      /** Đường dẫn field đúng như `FieldRenderer` dùng: `title`, `slides.0.name`. `null` = chỉ chọn khối. */
      fieldPath: string | null;
      /** Đúng khi field được bấm là một ảnh — trình sửa mở thẳng thư viện. */
      isImage: boolean;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Dựng lại `BodyBlock[]` từ dữ liệu thô.
 *
 * Chỉ giữ đúng ba khoá `name` / `props` / `hidden`, và bỏ hẳn phần tử nào không đúng hình dạng.
 * `props` được giữ nguyên nội dung bên trong — nó là dữ liệu tự do theo thiết kế của CMS — nhưng
 * bản thân nó phải là một object, vì mọi component đều trải nó ra thành props.
 */
function parseBody(value: unknown): BodyBlock[] | null {
  if (!Array.isArray(value)) return null;

  const body: BodyBlock[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (typeof entry.name !== "string" || !entry.name) return null;
    if (entry.props !== undefined && !isRecord(entry.props)) return null;

    body.push({
      name: entry.name,
      props: isRecord(entry.props) ? entry.props : {},
      ...(entry.hidden === true ? { hidden: true } : {}),
    });
  }
  return body;
}

/** Thông điệp hợp lệ từ trình sửa, hoặc `null` nếu không phải của mình / sai hình dạng. */
export function parseEditorMessage(data: unknown): EditorMessage | null {
  if (!isRecord(data) || data.source !== EDITOR_SOURCE) return null;

  if (data.type === "body") {
    const body = parseBody(data.body);
    if (!body) return null;
    const selected = typeof data.selected === "number" ? data.selected : null;
    return { source: EDITOR_SOURCE, type: "body", body, selected };
  }

  if (data.type === "scroll-to" && typeof data.blockId === "number") {
    return { source: EDITOR_SOURCE, type: "scroll-to", blockId: data.blockId };
  }

  return null;
}

/** Thông điệp hợp lệ từ khung xem trước, hoặc `null`. */
export function parsePreviewMessage(data: unknown): PreviewMessage | null {
  if (!isRecord(data) || data.source !== PREVIEW_SOURCE) return null;

  if (data.type === "ready") return { source: PREVIEW_SOURCE, type: "ready" };

  if (data.type === "select-field" && typeof data.blockId === "number") {
    return {
      source: PREVIEW_SOURCE,
      type: "select-field",
      blockId: data.blockId,
      fieldPath: typeof data.fieldPath === "string" ? data.fieldPath : null,
      isImage: data.isImage === true,
    };
  }

  return null;
}

/** Đường dẫn tới trang xem trước của một trang nội dung. */
export function previewHref(slug: string): string {
  return `/preview/${encodeURIComponent(slug)}`;
}
