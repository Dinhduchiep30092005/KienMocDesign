/**
 * Làm sạch HTML cho ô soạn thảo `richtext`.
 *
 * Nội dung của các field này đi thẳng vào `dangerouslySetInnerHTML` trên trang thật, nên thứ dán
 * vào ô soạn thảo (thường là copy từ Word hoặc từ một trang khác) phải được lọc trước khi vào state
 * — nếu không, một lần dán có thể mang theo `<script>`, `onerror=`, hoặc cả một cây `<table>` với
 * class lạ làm vỡ bố cục pixel-perfect.
 *
 * Danh sách thẻ cho phép được chọn từ những gì nội dung thật đang dùng (`b`, `br`, `div`, `p` với
 * thuộc tính `style`), nới thêm các thẻ định dạng cơ bản mà người biên tập sẽ cần. `class` **không**
 * nằm trong danh sách: class là hợp đồng giữa markup và bộ CSS gốc, không phải nội dung.
 *
 * Hàm chạy bằng DOM của trình duyệt. Task 05 sẽ kiểm tra lại ở phía máy chủ trước khi ghi file —
 * lọc ở trình duyệt là tiện lợi, không phải hàng rào an toàn.
 */

const ALLOWED_TAGS = new Set([
  "P",
  "DIV",
  "BR",
  "SPAN",
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "A",
  "UL",
  "OL",
  "LI",
  "IMG",
]);

/** Thuộc tính cho phép, theo từng thẻ. `*` là áp dụng cho mọi thẻ. */
const ALLOWED_ATTRS: Record<string, Set<string>> = {
  "*": new Set(["style", "title"]),
  A: new Set(["href", "target", "rel"]),
  IMG: new Set(["src", "alt", "width", "height"]),
};

/** Giá trị `style` chứa những thứ này thì bỏ cả thuộc tính. */
const STYLE_BLOCKLIST = /(expression|javascript:|url\s*\()/i;

function isSafeUrl(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.startsWith("javascript:") || trimmed.startsWith("data:")) return false;
  return true;
}

function cleanElement(el: Element) {
  for (const attr of [...el.attributes]) {
    const name = attr.name.toLowerCase();
    const allowed =
      ALLOWED_ATTRS["*"].has(name) || ALLOWED_ATTRS[el.tagName]?.has(name) === true;

    if (!allowed) {
      el.removeAttribute(attr.name);
      continue;
    }
    if (name === "style" && STYLE_BLOCKLIST.test(attr.value)) {
      el.removeAttribute(attr.name);
      continue;
    }
    if ((name === "href" || name === "src") && !isSafeUrl(attr.value)) {
      el.removeAttribute(attr.name);
    }
  }

  // Liên kết mở tab mới luôn kèm rel, đúng như phần còn lại của trang.
  if (el.tagName === "A" && el.getAttribute("target") === "_blank") {
    el.setAttribute("rel", "noreferrer");
  }
}

/**
 * Trả về HTML chỉ còn thẻ và thuộc tính hợp lệ. Thẻ không hợp lệ bị gỡ nhưng **giữ lại nội dung bên
 * trong** — người biên tập dán nhầm định dạng thì mất định dạng, không mất chữ.
 */
export function sanitizeRichText(html: string): string {
  if (typeof document === "undefined") return html;

  const holder = document.createElement("div");
  holder.innerHTML = html;

  // Duyệt ngược để việc thay một node bằng con của nó không làm hỏng vòng lặp.
  const all = [...holder.querySelectorAll("*")].reverse();
  for (const el of all) {
    if (el.tagName === "SCRIPT" || el.tagName === "STYLE") {
      el.remove();
      continue;
    }
    if (!ALLOWED_TAGS.has(el.tagName)) {
      el.replaceWith(...el.childNodes);
      continue;
    }
    cleanElement(el);
  }

  return holder.innerHTML;
}

/** Bản rút gọn chỉ còn chữ, dùng làm nhãn tóm tắt trong danh sách khối. */
export function richTextToPlain(html: string): string {
  if (typeof html !== "string") return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
