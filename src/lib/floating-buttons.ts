import type { FloatingButton } from "./types";

/**
 * Nút liên hệ nổi ở cạnh phải màn hình: chỗ đứng, phép kiểm, và câu tóm tắt thay đổi.
 *
 * File thuần, không `node:` gì cả — component client render nút, form admin kiểm lúc gõ, endpoint
 * kiểm lúc ghi, cả ba dùng chung đúng một bản luật.
 *
 * ## Vì sao chỉ có ba chỗ "thật"
 *
 * Vị trí dọc của ba nút gốc **nằm trong `site.css` đã vendored**, mỗi nút một lớp riêng:
 * `.btn-phone{bottom:260px}`, `.btn-message{bottom:205px}`, `.btn-zalo{bottom:150px}`, và
 * `.btn-back-to-top{bottom:80px}` ngay bên dưới. Bản clone không được viết thêm CSS, nên không có
 * lớp thứ tư để cấp cho một nút mới — một nút không lớp sẽ mất `position:fixed` và rơi vào giữa
 * trang.
 *
 * Cách xử lý: nút thứ tư trở đi **mượn lớp `.btn-phone`** để lấy đúng bộ `right` theo breakpoint,
 * `z-index`, đổ bóng và hiệu ứng phóng to ảnh khi rê chuột — rồi chỉ đè lại đúng một thuộc tính
 * `bottom` bằng style nội tuyến. Không có luật CSS mới nào được viết ra, và ba nút gốc không mang
 * thêm một ký tự nào: với dữ liệu mặc định, HTML sinh ra giống hệt bản trước khi có màn hình này.
 *
 * Chồng lên **phía trên** chứ không xuống dưới, vì bên dưới `bottom:150px` là chỗ của nút "lên đầu
 * trang" ở `80px`.
 */

/** Ba chỗ có sẵn trong CSS gốc, kèm đúng độ trễ hiệu ứng mà bản gốc dùng. */
const SLOTS: { className: string; delay: string }[] = [
  { className: "btn-phone", delay: "0.2s" },
  { className: "btn-message", delay: "0.3s" },
  { className: "btn-zalo", delay: "0.5s" },
];

/** `bottom` của chỗ cao nhất, và khoảng cách giữa hai nút — đọc thẳng từ `site.css`. */
const TOP_SLOT_BOTTOM = 260;
const SLOT_GAP = 55;

/**
 * Trần số nút.
 *
 * Nút thứ tám nằm ở `bottom: 535px`; cao hơn nữa thì trên màn hình laptop ngắn, nút trên cùng bắt
 * đầu chạm mép trên và trôi ra ngoài tầm nhìn. Đây là giới hạn của chỗ trống trên màn hình, không
 * phải một con số chọn cho tròn.
 */
export const MAX_FLOATING_BUTTONS = 8;

export type ButtonPresentation = {
  className: string;
  /** Chỉ có từ nút thứ tư trở đi; ba nút đầu để `undefined` nên không sinh thuộc tính `style`. */
  style?: { bottom: string };
  delay: string;
};

export function presentationOf(index: number): ButtonPresentation {
  if (index < SLOTS.length) return SLOTS[index];

  const extra = index - SLOTS.length + 1;
  return {
    className: SLOTS[0].className,
    style: { bottom: `${TOP_SLOT_BOTTOM + SLOT_GAP * extra}px` },
    // Nối tiếp nhịp so le của bản gốc (0.2 → 0.3 → 0.5) thay vì cho tất cả hiện cùng lúc.
    delay: `${(0.5 + 0.1 * extra).toFixed(1)}s`,
  };
}

/**
 * `target` được **suy ra từ chính liên kết**, không phải một ô tick riêng.
 *
 * Bản gốc để `tel:` mở cùng tab và hai liên kết `https://` mở tab mới; luật này tái tạo đúng điều
 * đó, nên dữ liệu mặc định sinh ra HTML không sai một ký tự — và người biên tập bớt một ô phải
 * hiểu. Không thêm `rel`: bản gốc không có, và trình duyệt hiện đại tự ngầm định `noopener` cho
 * `target="_blank"`.
 */
export function targetOf(href: string): "_blank" | undefined {
  return /^https?:\/\//i.test(href.trim()) ? "_blank" : undefined;
}

/* ------------------------------------------------------------------ kiểm tra */

/**
 * Giao thức được phép cho liên kết của nút.
 *
 * `tel:` và `mailto:` là hai thứ một nút liên hệ hay dùng nhất; `http(s)` cho mạng xã hội; đường
 * dẫn nội bộ bắt đầu bằng `/`. Mọi thứ khác bị từ chối — `javascript:` là lý do có danh sách này
 * thay vì chỉ kiểm "có phải URL không".
 */
const ALLOWED_HREF = /^(tel:|mailto:|https?:\/\/|\/)/i;

export type ButtonIssues = Record<string, string>;

/**
 * Lỗi của cả danh sách, khoá theo `"<chỉ số>.<tên trường>"`.
 *
 * `images` là tập đường dẫn ảnh có thật; không truyền thì bỏ qua phép kiểm đó, đúng như
 * `ValidationContext` của `blockSchemas`. Chỉ phía máy chủ mới biết chắc, còn form thì nhận danh
 * sách sẵn có từ trang.
 */
export function validateFloatingButtons(
  buttons: FloatingButton[],
  images?: ReadonlySet<string>,
): ButtonIssues {
  const issues: ButtonIssues = {};

  if (buttons.length > MAX_FLOATING_BUTTONS) {
    issues.all = `Tối đa ${MAX_FLOATING_BUTTONS} nút; đang có ${buttons.length}.`;
  }

  const seen = new Set<string>();

  buttons.forEach((button, index) => {
    const at = (field: string) => `${index}.${field}`;

    if (!button.id?.trim()) issues[at("id")] = "Thiếu mã nút";
    else if (seen.has(button.id)) issues[at("id")] = `Mã nút bị trùng: ${button.id}`;
    seen.add(button.id);

    const title = button.title?.trim() ?? "";
    if (!title) issues[at("title")] = "Chưa có tiêu đề";
    else if (title.length > 60) issues[at("title")] = "Tiêu đề quá dài (tối đa 60 ký tự)";

    const href = button.href?.trim() ?? "";
    if (!href) issues[at("href")] = "Chưa có liên kết";
    else if (/\s/.test(href)) issues[at("href")] = "Liên kết không được chứa khoảng trắng";
    else if (!ALLOWED_HREF.test(href)) {
      issues[at("href")] = "Liên kết phải bắt đầu bằng tel:, mailto:, http://, https:// hoặc /";
    }

    const icon = button.icon?.trim() ?? "";
    if (!icon) issues[at("icon")] = "Chưa chọn ảnh icon";
    else if (!icon.startsWith("/files/") && !icon.startsWith("/assets/")) {
      issues[at("icon")] = "Ảnh phải nằm trong thư viện (/files/…) hoặc ảnh gốc (/assets/…)";
    } else if (images && !images.has(icon)) {
      issues[at("icon")] = "Ảnh không còn tồn tại";
    }
  });

  return issues;
}

/** Mã nút mới, không trùng với mã nào đang có. */
export function nextButtonId(buttons: FloatingButton[]): string {
  const taken = new Set(buttons.map((button) => button.id));
  let n = buttons.length + 1;
  while (taken.has(`icon-${n}`)) n += 1;
  return `icon-${n}`;
}

/** Câu mô tả thay đổi, cho nhật ký và lời nhắn commit. */
export function summarizeButtonsChange(
  before: FloatingButton[],
  after: FloatingButton[],
): string {
  const previous = new Map(before.map((button) => [button.id, button]));
  const current = new Map(after.map((button) => [button.id, button]));

  const added = after.filter((button) => !previous.has(button.id)).map((b) => b.title);
  const removed = before.filter((button) => !current.has(button.id)).map((b) => b.title);
  const changed = after
    .filter((button) => {
      const old = previous.get(button.id);
      return old && JSON.stringify(old) !== JSON.stringify(button);
    })
    .map((b) => b.title);

  const reordered =
    added.length === 0 &&
    removed.length === 0 &&
    before.map((b) => b.id).join("|") !== after.map((b) => b.id).join("|");

  const list = (names: string[]) => names.slice(0, 3).join(", ") + (names.length > 3 ? "…" : "");
  const parts: string[] = [];
  if (added.length) parts.push(`thêm ${added.length} icon (${list(added)})`);
  if (removed.length) parts.push(`xoá ${removed.length} icon (${list(removed)})`);
  if (changed.length) parts.push(`sửa ${changed.length} icon (${list(changed)})`);
  if (reordered) parts.push("đổi thứ tự");

  if (parts.length === 0) return "Không có thay đổi";
  const sentence = parts.join(", ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
