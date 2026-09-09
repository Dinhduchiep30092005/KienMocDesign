import { MAPS_EMBED } from "./blockSchemas";
import { CONTACT_TYPE } from "./content";
import type { ContactInfo } from "./types";

/**
 * Mô tả và phép kiểm cho `contact.json` — nguồn của chân trang và khối bản đồ.
 *
 * File thuần, không `node:` gì cả: form trong `/admin/settings` và endpoint ghi dùng chung, nên
 * không có chuyện ô nhập báo xanh mà máy chủ lại từ chối.
 *
 * Mỗi mục là một `{id, type, name, detail, isDisplay}`. `type` quyết định ý nghĩa (xem
 * `CONTACT_TYPE`), `name` là nhãn hiện trước dấu hai chấm ở chân trang ("Hotline: 09…"), `detail`
 * là giá trị.
 */

/** Một dòng trong form Cài đặt. */
export type ContactFieldSpec = {
  type: number;
  /** Nhãn của cả dòng trong màn hình admin. */
  label: string;
  /** Nhãn mặc định ghi vào `name` khi mục này chưa tồn tại trong file. */
  defaultName: string;
  hint?: string;
  placeholder?: string;
  /** Ô `detail` nhiều dòng (địa chỉ, địa chỉ nhúng bản đồ). */
  multiline?: boolean;
  /**
   * Không được để trống. Chỉ bản đồ mang cờ này: nó là nguồn duy nhất cho cả 16 khối bản đồ, và
   * trước đây thiếu nó thì site lặng lẽ hiện một địa chỉ cứng trong mã trông như thật.
   */
  required?: boolean;
};

/**
 * Bốn mục Task 06 yêu cầu, theo thứ tự hiện trên màn hình.
 *
 * `website` (type 3) cố ý không có dòng nào: dữ liệu thật không có nó và không component nào đọc
 * nó. Mục nào trong file mang type không nằm ở đây vẫn được **giữ nguyên** khi ghi lại, chứ không
 * bị dọn đi — xem `mergeContactEntries`.
 */
export const CONTACT_FIELDS: ContactFieldSpec[] = [
  {
    type: CONTACT_TYPE.email,
    label: "Email",
    defaultName: "Email",
    placeholder: "vidu@tenmien.com",
  },
  {
    type: CONTACT_TYPE.phone,
    label: "Điện thoại",
    defaultName: "Hotline",
    hint: 'Nhiều số thì ngăn bằng dấu phẩy, dấu gạch chéo hoặc chữ "hoặc".',
    placeholder: "0971.126.621 hoặc 0779.131.555",
  },
  {
    type: CONTACT_TYPE.address,
    label: "Địa chỉ",
    defaultName: "Office",
    multiline: true,
  },
  {
    type: CONTACT_TYPE.mapUrl,
    label: "Bản đồ Google Maps",
    defaultName: "Bản đồ",
    hint: "Google Maps → Chia sẻ → Nhúng bản đồ, rồi lấy địa chỉ trong src của iframe. Đây là địa chỉ dùng cho mọi khối bản đồ trên site.",
    multiline: true,
    required: true,
  },
];

/* ------------------------------------------------------------------ phép kiểm từng kiểu */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Một số điện thoại: chữ số, có thể xen dấu ngăn, cho phép `+` ở đầu.
 *
 * Không áp thẳng lên cả ô. Dữ liệu đang chạy là `"0971.126.621 hoặc 0779.131.555"` — hai số nối
 * bằng một **từ tiếng Việt** — nên một luật "chỉ chữ số và dấu" sẽ từ chối đúng giá trị mà site
 * đang hiển thị. Cách làm ở dưới là tách ô theo các từ/dấu ngăn thường gặp rồi kiểm **từng phần**:
 * vừa chặn được chữ nghĩa lung tung, vừa không đuổi dữ liệu thật ra ngoài.
 */
const PHONE_PART = /^\+?[\d][\d.\-\s()]{5,}$/;
const PHONE_SEPARATORS = /\s+hoặc\s+|\s+hay\s+|\s+or\s+|[,/;]|\s-\s/i;

function checkPhone(detail: string): string | null {
  const parts = detail
    .split(PHONE_SEPARATORS)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return "Chưa nhập số nào";
  const bad = parts.filter((part) => !PHONE_PART.test(part));
  if (bad.length) return `Không phải số điện thoại hợp lệ: ${bad.slice(0, 2).join(", ")}`;
  return null;
}

function checkUrl(detail: string): string | null {
  try {
    const url = new URL(detail);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "Liên kết phải là http hoặc https";
    return null;
  } catch {
    return "Không phải một địa chỉ hợp lệ";
  }
}

/**
 * Lỗi của ô `detail` theo `type`, hoặc `null` nếu hợp lệ.
 *
 * Ô trống **không** phải lỗi với hầu hết các mục: một mục chưa điền thì đơn giản là chưa dùng, và
 * `mergeContactEntries` bỏ nó ra khỏi file thay vì ghi một dòng rỗng lên chân trang.
 *
 * Bản đồ là ngoại lệ, và phép kiểm phải nằm **trước** nhánh bỏ qua ô trống ở dưới. Nó là nguồn duy
 * nhất cho mọi khối bản đồ kể từ khi `DEFAULT_MAP_URL` bị bỏ, nên bỏ trống không còn nghĩa là "chưa
 * dùng" mà là *xoá bản đồ khỏi 16 trang*. Để lọt xuống `mergeContactEntries` thì mục này bị loại
 * khỏi file, và trang vẫn trả 200 với một khoảng trắng ở chỗ bản đồ — đúng kiểu hỏng lặng lẽ mà
 * repo này chặn ngay tại đường ghi.
 */
export function checkContactDetail(type: number, detail: string): string | null {
  const value = detail.trim();

  if (!value) {
    const spec = CONTACT_FIELDS.find((field) => field.type === type);
    return spec?.required ? `${spec.label}: chưa nhập, đây là mục bắt buộc` : null;
  }

  switch (type) {
    case CONTACT_TYPE.email:
      return EMAIL.test(value) ? null : "Email sai định dạng";
    case CONTACT_TYPE.phone:
      return checkPhone(value);
    case CONTACT_TYPE.address:
      return value.length > 300 ? "Địa chỉ quá dài (tối đa 300 ký tự)" : null;
    case CONTACT_TYPE.website:
      return checkUrl(value);
    case CONTACT_TYPE.mapUrl:
      // Cùng một luật với field bản đồ của block, lấy thẳng từ `blockSchemas` chứ không chép lại.
      return MAPS_EMBED.re.test(value) ? null : MAPS_EMBED.message;
    default:
      return null;
  }
}

/** Lỗi của ô nhãn. Nhãn hiện ngay trước giá trị ở chân trang nên không được để trống khi có giá trị. */
export function checkContactName(name: string, detail: string): string | null {
  if (!detail.trim()) return null;
  if (!name.trim()) return "Chưa có nhãn hiển thị";
  if (name.length > 60) return "Nhãn quá dài (tối đa 60 ký tự)";
  return null;
}

/** Giá trị người dùng đang nhập cho một dòng trong form. */
export type ContactDraft = { type: number; name: string; detail: string; isDisplay: boolean };

export type ContactIssues = Record<string, string>;

/** Toàn bộ lỗi của form, khoá theo `"<type>.name"` / `"<type>.detail"`. */
export function validateContactDrafts(drafts: ContactDraft[]): ContactIssues {
  const issues: ContactIssues = {};
  for (const draft of drafts) {
    const nameError = checkContactName(draft.name, draft.detail);
    if (nameError) issues[`${draft.type}.name`] = nameError;

    const detailError = checkContactDetail(draft.type, draft.detail);
    if (detailError) issues[`${draft.type}.detail`] = detailError;
  }
  return issues;
}

/* ------------------------------------------------------------------ ghép lại để ghi */

/**
 * Ghép giá trị từ form vào danh sách đang có trong file.
 *
 * Ba quy tắc, và cả ba đều để không làm mất dữ liệu:
 *
 * 1. **Mục có sẵn được cập nhật tại chỗ**, giữ nguyên `id`. `id` là thứ CMS gốc cấp; đánh lại số
 *    chỉ làm diff to ra mà không được gì.
 * 2. **Mục trong file mang type mà form không quản vẫn giữ nguyên.** Form chỉ phụ trách bốn type;
 *    dọn những type khác đi là lặng lẽ xoá dữ liệu mà màn hình còn không hiện ra.
 * 3. **Mục có giá trị rỗng bị bỏ khỏi file** thay vì ghi một dòng trống — chân trang render thẳng
 *    `name: detail`, nên một mục rỗng là một dòng "Bản đồ: " lơ lửng trên site thật.
 */
export function mergeContactEntries(
  existing: ContactInfo[],
  drafts: ContactDraft[],
): ContactInfo[] {
  const managed = new Set(CONTACT_FIELDS.map((field) => field.type));
  const byType = new Map(existing.map((entry) => [entry.type, entry]));

  // Id mới bắt đầu sau id lớn nhất đang có, để không đụng vào mục nào.
  let nextId = existing.reduce((max, entry) => Math.max(max, entry.id), 0) + 1;

  const result: ContactInfo[] = [];

  for (const entry of existing) {
    if (!managed.has(entry.type)) result.push(entry);
  }

  for (const draft of drafts) {
    const detail = draft.detail.trim();
    // Mục bắt buộc không bao giờ tới đây rỗng — `validateContactDrafts` đã chặn ở endpoint. Bỏ qua
    // nó ở đây chỉ là lớp thứ hai: loại một mục bắt buộc khỏi file là cách bản đồ biến mất khỏi 16
    // trang mà không có lấy một dòng lỗi.
    if (!detail) continue;

    const previous = byType.get(draft.type);
    result.push({
      id: previous?.id ?? nextId++,
      type: draft.type,
      name: draft.name.trim(),
      detail,
      isDisplay: draft.isDisplay,
    });
  }

  // Giữ thứ tự theo `type` như file gốc (email, hotline, office) để diff đọc được.
  return result.sort((a, b) => a.type - b.type);
}

/** Dựng giá trị ban đầu cho form từ nội dung file. */
export function draftsFrom(existing: ContactInfo[]): ContactDraft[] {
  return CONTACT_FIELDS.map((field) => {
    const entry = existing.find((item) => item.type === field.type);
    return {
      type: field.type,
      name: entry?.name ?? field.defaultName,
      detail: entry?.detail ?? "",
      isDisplay: entry?.isDisplay ?? true,
    };
  });
}

/** Câu mô tả thay đổi, cho nhật ký và lời nhắn commit. */
export function summarizeContactChange(
  before: ContactInfo[],
  after: ContactInfo[],
): string {
  const labelOf = (type: number) =>
    CONTACT_FIELDS.find((field) => field.type === type)?.label ?? `type ${type}`;

  const changed: string[] = [];
  const types = new Set([...before.map((e) => e.type), ...after.map((e) => e.type)]);

  for (const type of types) {
    const a = before.find((e) => e.type === type);
    const b = after.find((e) => e.type === type);
    if (JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)) changed.push(labelOf(type));
  }

  if (changed.length === 0) return "Không có thay đổi";
  return `Sửa ${changed.join(", ")}`;
}
