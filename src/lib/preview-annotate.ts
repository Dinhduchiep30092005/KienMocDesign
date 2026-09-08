import { getBlockSchema, type FieldSchema } from "./blockSchemas";
import type { BodyBlock } from "./types";

/**
 * Gắn nhãn "phần tử này ứng với field nào" lên DOM đã render của trang xem trước.
 *
 * Cách làm: **đối chiếu theo giá trị**, không theo selector. Với mỗi field trong schema, tìm trong
 * phần tử gốc của khối cái phần tử đang hiển thị đúng giá trị đó — `img` có `src` bằng đường dẫn
 * ảnh, phần tử có `innerHTML` bằng đoạn richtext, phần tử lá có chữ bằng giá trị text.
 *
 * Vì sao không dùng bảng selector cho từng khối: 18 component với hàng chục lớp CSS là 18 chỗ nữa
 * phải sửa mỗi khi markup đổi, và markup ở đây là hợp đồng pixel-perfect với bộ CSS gốc. Đối chiếu
 * theo giá trị thì tự đúng theo dữ liệu, không cần biết component dựng DOM thế nào.
 *
 * Quan trọng nhất: hàm này **chỉ đặt thuộc tính lên phần tử có sẵn**, không chèn thêm node nào, nên
 * không có một pixel nào xê dịch. Và nó chỉ tồn tại trên đường đi của route xem trước.
 */

export const BLOCK_ATTR = "data-block-id";
export const FIELD_ATTR = "data-field-key";
export const LABEL_ATTR = "data-field-label";
export const KIND_ATTR = "data-field-kind";

/** So chữ bỏ qua khác biệt khoảng trắng, thứ mà JSX và HTML rải khắp nơi. */
function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

type Found = { el: Element; kind: "image" | "text" | "richtext" };

function findImage(scope: Element, url: string, used: Set<Element>): Found | null {
  for (const img of scope.querySelectorAll("img")) {
    if (used.has(img)) continue;
    // `getAttribute` chứ không phải `img.src`: thuộc tính giữ nguyên đường dẫn tương đối như trong
    // dữ liệu, còn thuộc tính DOM đã được trình duyệt nở thành URL tuyệt đối.
    if (img.getAttribute("src") === url) return { el: img, kind: "image" };
  }
  // Vài khối đặt ảnh làm nền thay vì thẻ img.
  for (const el of scope.querySelectorAll<HTMLElement>("[style*='url(']")) {
    if (used.has(el)) continue;
    if (el.style.backgroundImage.includes(url)) return { el, kind: "image" };
  }
  return null;
}

function findHtml(scope: Element, html: string, used: Set<Element>): Found | null {
  const target = normalize(html);
  if (!target) return null;

  for (const el of scope.querySelectorAll("*")) {
    if (used.has(el)) continue;
    if (normalize(el.innerHTML) === target) return { el, kind: "richtext" };
  }
  return null;
}

/**
 * Phần tử **sâu nhất** có đúng đoạn chữ đó.
 *
 * Phải là sâu nhất: `textContent` của khối cha cũng bằng chữ của tiêu đề khi tiêu đề là nội dung
 * duy nhất, và gắn nhãn vào cha thì hover sẽ viền quanh cả nửa trang.
 */
function findText(scope: Element, text: string, used: Set<Element>): Found | null {
  const target = normalize(text);
  if (!target) return null;

  let best: Element | null = null;
  let bestDepth = -1;

  for (const el of scope.querySelectorAll("*")) {
    if (used.has(el)) continue;
    if (normalize(el.textContent ?? "") !== target) continue;

    let depth = 0;
    for (let node: Element | null = el; node && node !== scope; node = node.parentElement) depth++;
    if (depth > bestDepth) {
      best = el;
      bestDepth = depth;
    }
  }

  return best ? { el: best, kind: "text" } : null;
}

function mark(found: Found, path: string, label: string, used: Set<Element>) {
  found.el.setAttribute(FIELD_ATTR, path);
  found.el.setAttribute(LABEL_ATTR, label);
  found.el.setAttribute(KIND_ATTR, found.kind);
  used.add(found.el);
}

function annotateFields(
  scope: Element,
  fields: FieldSchema[],
  props: Record<string, unknown>,
  prefix: string,
  used: Set<Element>,
) {
  for (const field of fields) {
    const value = props?.[field.key];
    const path = prefix ? `${prefix}.${field.key}` : field.key;

    switch (field.type) {
      case "image": {
        if (typeof value !== "string" || !value) break;
        const found = findImage(scope, value, used);
        if (found) mark(found, path, field.label, used);
        break;
      }

      case "richtext": {
        if (typeof value !== "string" || !value) break;
        const found = findHtml(scope, value, used) ?? findText(scope, stripTags(value), used);
        if (found) mark(found, path, field.label, used);
        break;
      }

      case "text":
      case "link": {
        if (typeof value !== "string" || !value) break;
        const found = findText(scope, value, used);
        if (found) mark(found, path, field.label, used);
        break;
      }

      case "imageList": {
        if (!Array.isArray(value)) break;
        value.forEach((item, index) => {
          const url = (item as Record<string, unknown>)?.[field.itemKey];
          if (typeof url !== "string" || !url) return;
          const found = findImage(scope, url, used);
          if (found) mark(found, `${path}.${index}`, `${field.label} ${index + 1}`, used);
        });
        break;
      }

      case "objectList": {
        if (field.single) {
          if (value && typeof value === "object" && !Array.isArray(value)) {
            annotateFields(scope, field.fields, value as Record<string, unknown>, path, used);
          }
          break;
        }
        if (!Array.isArray(value)) break;
        value.forEach((item, index) => {
          if (item && typeof item === "object") {
            annotateFields(
              scope,
              field.fields,
              item as Record<string, unknown>,
              `${path}.${index}`,
              used,
            );
          }
        });
        break;
      }

      // `number`, `switch`, `select`, `itemPicker` không có một phần tử nào đại diện cho chúng:
      // chúng đổi bố cục hoặc sinh ra cả một danh sách thẻ. Bấm vào đó vẫn chọn được khối.
      default:
        break;
    }
  }
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, " ");
}

/**
 * Gắn nhãn cho toàn bộ trang. Gọi lại sau mỗi lần render vì dữ liệu và cả thứ tự khối đều đổi được.
 *
 * Trả về số khối gắn được, để nơi gọi biết ánh xạ có khớp không.
 */
export function annotatePreview(root: Element | null, body: BodyBlock[]): number {
  if (!root) return 0;

  for (const el of root.querySelectorAll(`[${BLOCK_ATTR}], [${FIELD_ATTR}]`)) {
    el.removeAttribute(BLOCK_ATTR);
    el.removeAttribute(FIELD_ATTR);
    el.removeAttribute(LABEL_ATTR);
    el.removeAttribute(KIND_ATTR);
  }

  // Khối bị ẩn không render, nên phần tử con thứ k của `.content-page` ứng với khối hiện thứ k —
  // không cần bọc thêm gì để biết đâu là đâu.
  const visible = body.map((_, index) => index).filter((index) => !body[index].hidden);
  const children = [...root.children];
  if (children.length !== visible.length) return 0;

  const used = new Set<Element>();
  children.forEach((el, position) => {
    const blockIndex = visible[position];
    const block = body[blockIndex];
    el.setAttribute(BLOCK_ATTR, String(blockIndex));

    const schema = getBlockSchema(block.name);
    if (schema) annotateFields(el, schema.fields, block.props ?? {}, "", used);
  });

  return children.length;
}
