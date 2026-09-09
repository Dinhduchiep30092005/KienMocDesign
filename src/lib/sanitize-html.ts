/**
 * Làm sạch HTML thân bài blog — hàng rào thật, chạy trên máy chủ trước mỗi lần ghi.
 *
 * Khác hẳn `rich-text.ts` về vai trò, và sự khác đó là điểm chính: `rich-text.ts` chạy bằng DOM của
 * trình duyệt nên nó là **tiện lợi**, không phải an toàn — một client tự viết gọi thẳng
 * `PATCH /api/admin/blog/posts/<id>` không đi qua nó. Thân bài blog đi vào
 * `dangerouslySetInnerHTML` trên trang công khai, nên thứ quyết định cái gì được phép nằm ở đó phải
 * chạy ở phía máy chủ, và phải là **danh sách cho phép**, không phải danh sách cấm. Danh sách cấm
 * luôn thiếu một mục.
 *
 * Tự viết chứ không kéo thư viện vào, vì hai lý do cụ thể: mọi bộ làm sạch phổ biến (DOMPurify)
 * cần một DOM, mà máy chủ thì không có sẵn — kéo theo `jsdom` là thêm khoảng 10 MB vào một service
 * chạy ở mức RAM 512 MB. Đổi lại, phần dưới đây phải cẩn thận đúng ở những chỗ hay sai, nên mỗi chỗ
 * như vậy đều có chú thích, và `npm run check:blog` bắn vào nó một loạt payload thật.
 *
 * Nguyên tắc chi phối:
 *
 * 1. **Chỉ phát ra thứ nhận ra được.** Thẻ lạ bị gỡ nhưng giữ nội dung bên trong (dán nhầm định
 *    dạng thì mất định dạng, không mất chữ); thẻ chứa mã (`script`, `style`, `iframe` không phải
 *    YouTube…) bị gỡ **cả nội dung**.
 * 2. **Văn bản luôn được escape khi phát ra.** Nhờ đó `<scr<script>ipt>` — mẹo dựa vào việc bộ lọc
 *    thay thế bằng chuỗi rỗng rồi hai nửa dính lại thành thẻ mới — không thể tái tạo thành thẻ.
 * 3. **Không có `style`, không có `class`.** Đây là điều giữ cho bài viết không phá giao diện, và
 *    cũng là thứ dọn sạch rác dán từ Word (`<span style="mso-...">`, `class="MsoNormal"`).
 */

/* ------------------------------------------------------------------ danh sách cho phép */

/**
 * Thẻ được giữ lại. Lấy đúng theo Task 08 phần B2, cộng vài thẻ đi kèm không thể thiếu
 * (`thead`/`tbody`/`tr`/`th`/`td` thì `table` mới có nghĩa, `figcaption` đi với `figure`).
 *
 * **Không có `h1`**: `h1` dành cho tiêu đề bài, và hai `h1` trên một trang là lỗi SEO — nên đây là
 * chỗ chặn, chứ không phải một lời nhắc trong tài liệu mà người viết sẽ không đọc.
 */
const ALLOWED_TAGS = new Set([
  "h2", "h3", "h4",
  "p", "br", "hr",
  "strong", "b", "em", "i", "u", "s", "sub", "sup", "code", "pre",
  "ul", "ol", "li",
  "a", "img",
  "blockquote",
  "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "div", "span",
  "iframe",
]);

/** Thẻ rỗng — không có thẻ đóng, không đẩy vào ngăn xếp. */
const VOID_TAGS = new Set(["br", "hr", "img"]);

/**
 * Thẻ mà nội dung bên trong **không phải** HTML, nên phải bỏ cả ruột.
 *
 * Gỡ thẻ mà giữ ruột ở đây là lỗi kinh điển: `<script>alert(1)</script>` sẽ thành `alert(1)` hiện
 * ra như văn bản (vô hại nhưng bẩn), còn `<style>` thì nhả nguyên một đống CSS vào giữa bài.
 */
const RAW_TEXT_TAGS = new Set(["script", "style", "textarea", "title", "noscript", "template"]);

/** Thuộc tính cho phép, theo từng thẻ. `*` áp dụng cho mọi thẻ. */
const ALLOWED_ATTRS: Record<string, Set<string>> = {
  "*": new Set(["title"]),
  a: new Set(["href", "target", "rel"]),
  img: new Set(["src", "alt", "width", "height", "loading"]),
  iframe: new Set(["src", "width", "height", "allow", "allowfullscreen", "title"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan", "scope"]),
  ol: new Set(["start"]),
};

/** Giao thức chấp nhận được trong `href`. Không có `data:` và dĩ nhiên không có `javascript:`. */
const SAFE_SCHEMES = new Set(["http:", "https:", "mailto:", "tel:"]);

/**
 * `iframe` chỉ được nhúng video, và chỉ từ hai máy chủ này.
 *
 * `iframe` là thẻ nguy hiểm nhất trong cả danh sách — một `iframe` tuỳ ý là một trang bất kỳ chạy
 * trong khung của mình. Nó có mặt ở đây chỉ vì Task 08 yêu cầu nhúng YouTube, nên nó bị bó đúng vào
 * việc đó: sai máy chủ thì gỡ cả thẻ.
 */
const IFRAME_HOSTS = new Set(["www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"]);

/* ------------------------------------------------------------------ tiện ích */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'",
};

/**
 * Giải mã thực thể HTML **trước** khi xét một URL.
 *
 * Không có bước này thì `href="&#106;avascript:alert(1)"` đi lọt: chuỗi thô không bắt đầu bằng
 * `javascript:`, nhưng trình duyệt giải mã trước khi điều hướng nên nó vẫn chạy. Chỉ dùng để
 * **kiểm tra**; giá trị phát ra vẫn là giá trị đã escape lại.
 */
function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);?/gi, (whole, body: string) => {
    const key = body.toLowerCase();
    if (NAMED_ENTITIES[key] !== undefined) return NAMED_ENTITIES[key];
    if (key.startsWith("#x")) {
      const code = Number.parseInt(key.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    if (key.startsWith("#")) {
      const code = Number.parseInt(key.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return whole;
  });
}

/** Escape khi phát ra. Nguyên tắc 2: văn bản không bao giờ được phát nguyên văn. */
function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

/**
 * URL có an toàn để đặt vào `href`/`src` không.
 *
 * Bỏ khoảng trắng và ký tự điều khiển trước khi xét, vì trình duyệt cũng bỏ: `java\nscript:alert(1)`
 * là một URL chạy được, và một phép kiểm tra `startsWith("javascript:")` trên chuỗi thô sẽ cho nó
 * đi qua.
 */
function safeUrl(raw: string): string | null {
  const cleaned = decodeEntities(raw).replace(/[\u0000-\u0020]/g, "").trim();
  if (!cleaned) return null;

  // Đường dẫn tương đối và neo trong trang: không có giao thức nên không có gì để lạm dụng.
  if (cleaned.startsWith("/") || cleaned.startsWith("#") || cleaned.startsWith("?")) return raw.trim();

  const colon = cleaned.indexOf(":");
  const slash = cleaned.indexOf("/");
  // Không có dấu hai chấm trước dấu gạch đầu tiên nghĩa là không có giao thức: `anh/bai-viet`.
  if (colon === -1 || (slash !== -1 && slash < colon)) return raw.trim();

  return SAFE_SCHEMES.has(cleaned.slice(0, colon + 1).toLowerCase()) ? raw.trim() : null;
}

function iframeAllowed(src: string): boolean {
  const url = safeUrl(src);
  if (!url) return false;
  try {
    return IFRAME_HOSTS.has(new URL(decodeEntities(url).trim()).hostname);
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ bóc thuộc tính */

/**
 * Đọc các thuộc tính trong phần thân của một thẻ mở.
 *
 * Chấp nhận cả ba cách viết giá trị (nháy kép, nháy đơn, không nháy) vì HTML thật có cả ba, và một
 * bộ đọc chỉ hiểu nháy kép sẽ đọc sai `<img src=x onerror=alert(1)>` thành một thẻ không có thuộc
 * tính nào — tức là bỏ lọt đúng payload kinh điển.
 */
const ATTR_PATTERN = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttributes(body: string): Map<string, string> {
  const attrs = new Map<string, string>();
  for (const match of body.matchAll(ATTR_PATTERN)) {
    const name = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    if (!attrs.has(name)) attrs.set(name, value);
  }
  return attrs;
}

/** Chuỗi thuộc tính đã lọc của một thẻ, hoặc `null` khi cả thẻ phải bị gỡ. */
function cleanAttributes(tag: string, body: string): string | null {
  const attrs = parseAttributes(body);
  const allowed = ALLOWED_ATTRS[tag];
  const out: string[] = [];

  if (tag === "iframe" && !iframeAllowed(attrs.get("src") ?? "")) return null;
  // Ảnh không có `src` dùng được thì không còn là ảnh; giữ lại chỉ tạo một ô vỡ trên trang.
  if (tag === "img" && !safeUrl(attrs.get("src") ?? "")) return null;

  for (const [name, value] of attrs) {
    // `on*` không cần liệt kê riêng — danh sách cho phép đã loại chúng. Nhưng nói rõ ở đây để
    // người đọc sau không tưởng là quên: mọi trình xử lý sự kiện rơi vào nhánh này.
    const ok = ALLOWED_ATTRS["*"].has(name) || allowed?.has(name) === true;
    if (!ok) continue;

    if (name === "href" || name === "src") {
      const url = safeUrl(value);
      if (!url) continue;
      out.push(`${name}="${escapeAttr(url)}"`);
      continue;
    }
    if (name === "target") {
      // Chỉ `_blank` có nghĩa ở đây; `_parent`/`_top` là cách thoát ra khỏi khung chứa.
      if (value !== "_blank") continue;
      out.push('target="_blank"');
      continue;
    }
    if (name === "allowfullscreen") {
      out.push("allowfullscreen");
      continue;
    }
    out.push(`${name}="${escapeAttr(value)}"`);
  }

  // Mở tab mới mà không có `rel` là để trang đích chạm được vào `window.opener`.
  if (tag === "a" && out.some((attr) => attr.startsWith("target="))) {
    const rel = attrs.get("rel");
    const parts = new Set((rel ?? "").split(/\s+/).filter(Boolean));
    parts.add("noopener");
    parts.add("noreferrer");
    const index = out.findIndex((attr) => attr.startsWith("rel="));
    const emitted = `rel="${escapeAttr([...parts].join(" "))}"`;
    if (index >= 0) out[index] = emitted;
    else out.push(emitted);
  }

  if (tag === "img" && !attrs.has("alt")) out.push('alt=""');

  return out.join(" ");
}

/* ------------------------------------------------------------------ bộ tách và phát lại */

const TAG_PATTERN = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;

export type SanitizeResult = {
  html: string;
  /** Tên thẻ đã bị gỡ, không trùng lặp — để báo cho người viết biết cái gì vừa mất. */
  removed: string[];
};

/**
 * Trả về HTML chỉ còn thẻ và thuộc tính nằm trong danh sách cho phép.
 *
 * Có ngăn xếp thẻ đang mở, không phải để làm đẹp: thẻ mở không đóng sẽ được đóng ở cuối, và thẻ
 * đóng lạc lõng bị bỏ. Không có nó thì một `<div>` thiếu thẻ đóng trong bài viết sẽ "nuốt" phần
 * còn lại của trang khi trình duyệt tự vá cây DOM.
 */
export function sanitizeHtml(input: string): SanitizeResult {
  if (typeof input !== "string" || input === "") return { html: "", removed: [] };

  const out: string[] = [];
  const stack: string[] = [];
  const removed = new Set<string>();

  let cursor = 0;
  /** Khi đang ở trong `<script>`… thì mọi thứ tới thẻ đóng tương ứng đều bị bỏ. */
  let skipUntil: string | null = null;

  const text = (chunk: string) => {
    if (skipUntil || !chunk) return;
    out.push(escapeText(chunk));
  };

  // Bỏ chú thích, khai báo và chỉ thị xử lý trước, vì chúng không theo cú pháp thẻ.
  const source = input
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<![\s\S]*?>/g, "")
    .replace(/<\?[\s\S]*?\?>/g, "");

  for (const match of source.matchAll(TAG_PATTERN)) {
    const [whole, closing, rawName, body = ""] = match;
    const index = match.index ?? 0;
    const tag = rawName.toLowerCase();

    text(source.slice(cursor, index));
    cursor = index + whole.length;

    if (skipUntil) {
      if (closing && tag === skipUntil) skipUntil = null;
      continue;
    }

    if (RAW_TEXT_TAGS.has(tag)) {
      removed.add(tag);
      if (!closing) skipUntil = tag;
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      // Gỡ thẻ, giữ ruột: người viết dán nhầm định dạng thì mất định dạng, không mất chữ.
      removed.add(tag);
      continue;
    }

    if (closing) {
      if (VOID_TAGS.has(tag)) continue;
      const at = stack.lastIndexOf(tag);
      // Thẻ đóng không có thẻ mở tương ứng: bỏ, đừng phát ra một thẻ đóng mồ côi.
      if (at === -1) continue;
      // Đóng luôn mọi thẻ mở sau nó — `<b><i></b>` không được để lại `<i>` treo lơ lửng.
      while (stack.length > at) out.push(`</${stack.pop()}>`);
      continue;
    }

    const attrs = cleanAttributes(tag, body);
    if (attrs === null) {
      removed.add(tag);
      // Thẻ bị từ chối vì thuộc tính (iframe lạ, img không có src): bỏ cả ruột của nó.
      if (!VOID_TAGS.has(tag)) skipUntil = tag;
      continue;
    }

    const open = attrs ? `<${tag} ${attrs}>` : `<${tag}>`;
    // Thẻ tự đóng dạng XHTML (`<br />`) đã khớp `body` kết thúc bằng `/`; cả hai đều là thẻ rỗng.
    if (VOID_TAGS.has(tag)) {
      out.push(open);
      continue;
    }
    out.push(open);
    stack.push(tag);
  }

  text(source.slice(cursor));
  while (stack.length) out.push(`</${stack.pop()}>`);

  return { html: out.join(""), removed: [...removed].sort() };
}

/** Bản chỉ còn chữ — dùng để tự sinh mô tả ngắn và để đếm ký tự. */
export function htmlToText(html: string): string {
  if (typeof html !== "string") return "";
  return decodeEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}
