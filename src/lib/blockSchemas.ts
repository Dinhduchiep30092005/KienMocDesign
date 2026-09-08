/**
 * Schema cho 18 block component của trang.
 *
 * Đây là nguồn duy nhất mô tả "một block có những thuộc tính nào, kiểu gì, ràng buộc ra sao".
 * Trình sửa sinh form từ đây (`FieldRenderer`), và Task 05 sẽ dựng zod schema từ đúng những ràng
 * buộc này, nên mọi thay đổi phải sửa ở một chỗ.
 *
 * Bảng kiểm kê đầy đủ 18 block × field, kèm số lần từng field xuất hiện trong `categories.json`,
 * nằm ở `docs/design-page-admin/03-block-field-inventory.md`. Script
 * `scripts/check-block-schemas.mjs` đối chiếu file này với dữ liệu thật.
 *
 * Hai nguyên tắc chi phối toàn bộ file:
 *
 * 1. **Không có input tự do cho class name hay cấu trúc DOM.** Bản clone pixel-perfect: markup và
 *    class do component quyết định, người biên tập chỉ đổi nội dung.
 * 2. **Giữ nguyên kiểu dữ liệu CMS đang dùng.** `perPage` là chuỗi `"12"` ở ListProject nhưng là số
 *    `4` ở NewsList — `emit` ghi rõ điều đó để lưu lại không làm dữ liệu lệch khỏi bản gốc.
 *
 * File này không được import `node:` gì cả: cả server component lẫn client component đều dùng.
 */

export type SelectOption = { value: string; label: string };

type BaseField = {
  key: string;
  label: string;
  /** Dòng mô tả phụ hiện dưới nhãn. */
  hint?: string;
  required?: boolean;
};

export type FieldSchema =
  | (BaseField & { type: "text"; multiline?: boolean; placeholder?: string; maxLength?: number })
  | (BaseField & { type: "richtext"; placeholder?: string })
  | (BaseField & { type: "image" })
  | (BaseField & { type: "imageList"; itemKey: string; min?: number; max?: number })
  | (BaseField & { type: "itemPicker"; min?: number; max?: number })
  | (BaseField & {
      type: "number";
      /** Kiểu ghi xuống JSON — phải khớp với dữ liệu CMS gốc của đúng block đó. */
      emit: "string" | "number";
      min?: number;
      max?: number;
      unit?: string;
      placeholder?: string;
    })
  | (BaseField & { type: "switch" })
  | (BaseField & { type: "link"; placeholder?: string })
  | (BaseField & { type: "select"; options: SelectOption[] })
  | (BaseField & {
      type: "objectList";
      fields: FieldSchema[];
      /** Giá trị là một đối tượng (hoặc `null`) chứ không phải mảng — dùng cho `button`. */
      single?: boolean;
      min?: number;
      max?: number;
      /** Khoá lấy nhãn hiển thị cho từng mục trong danh sách. */
      itemLabelKey?: string;
      addLabel?: string;
    });

export type FieldType = FieldSchema["type"];

export type BlockSchema = {
  /** Tên tiếng Việt hiện trong trình sửa. */
  label: string;
  /** Một câu mô tả block làm gì, hiện ở bảng chọn block (Task 04). */
  description: string;
  fields: FieldSchema[];
  /**
   * Khoá CMS gửi xuống nhưng cố ý không có input. Ghi ra đây để `check-block-schemas.mjs` không báo
   * động, và để người đọc sau biết là bỏ sót có chủ đích.
   */
  passthrough?: string[];
};

/** Các lựa chọn căn lề dùng lại ở nhiều block. */
const ALIGN_OPTIONS: SelectOption[] = [
  { value: "left", label: "Trái" },
  { value: "center", label: "Giữa" },
  { value: "right", label: "Phải" },
];

/** `{name, slug}` — cấu trúc nút bấm mà ba block dùng chung. */
const BUTTON_FIELDS: FieldSchema[] = [
  { key: "name", label: "Chữ trên nút", type: "text", required: true },
  { key: "slug", label: "Liên kết", type: "link", required: true },
];

/**
 * `childName: {__key: "…"}` là dấu vết nội bộ của CMS gốc đi kèm mỗi ảnh trong `images`/`slides`.
 * Không hiển thị, nhưng phải còn nguyên khi ghi lại.
 */
const CHILD_NAME = "childName";

export const BLOCK_SCHEMAS: Record<string, BlockSchema> = {
  BannerImageBase: {
    label: "Ảnh banner kèm mô tả",
    description: "Một ảnh lớn căn giữa, có tiêu đề phía trên và đoạn mô tả phía dưới.",
    fields: [
      { key: "backgroundImg", label: "Ảnh", type: "image", required: true },
      { key: "title", label: "Tiêu đề", type: "text", hint: "Để trống thì không hiện tiêu đề." },
      {
        key: "descriptionImage",
        label: "Mô tả dưới ảnh",
        type: "richtext",
        hint: 'Đặt đúng giá trị "<br>" là cách bản gốc tắt hẳn khối mô tả.',
      },
      { key: "alignContent", label: "Căn lề mô tả", type: "select", options: ALIGN_OPTIONS },
      {
        key: "maxWidth",
        label: "Chiều rộng tối đa",
        type: "text",
        hint: "Giá trị CSS: 1200px, 100%, none…",
        placeholder: "100%",
      },
      {
        key: "maxHeight",
        label: "Chiều cao tối đa",
        type: "text",
        hint: "Giá trị CSS: 600px, 100%, none…",
        placeholder: "none",
      },
    ],
  },

  BannerOverlay: {
    label: "Banner chữ chồng ảnh",
    description: "Ảnh nền toàn màn hình, tiêu đề và mô tả nằm đè lên giữa ảnh.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "content", label: "Mô tả", type: "richtext" },
      { key: "image", label: "Ảnh nền", type: "image", required: true },
      {
        key: "height",
        label: "Chiều cao",
        type: "number",
        emit: "string",
        unit: "vh",
        min: 10,
        max: 100,
        hint: "Phần trăm chiều cao màn hình. Để trống là 100.",
      },
    ],
  },

  BaseCoverflowShowcase: {
    label: "Slider dự án nổi bật",
    description: "Slider hiệu ứng coverflow, mỗi slide là một dự án có ảnh và tên.",
    fields: [
      {
        key: "slides",
        label: "Các slide",
        type: "objectList",
        required: true,
        min: 3,
        itemLabelKey: "name",
        addLabel: "Thêm slide",
        hint: "Hiệu ứng coverflow cần tối thiểu 3 slide mới chạy đúng.",
        fields: [
          { key: "name", label: "Tên dự án", type: "text", required: true },
          { key: "backgroundImg", label: "Ảnh", type: "image", required: true },
          { key: "slug", label: "Liên kết", type: "link" },
          { key: "subtitle", label: "Dòng phụ", type: "text" },
        ],
      },
      {
        key: "buttons",
        label: "Nút dưới slider",
        type: "objectList",
        itemLabelKey: "name",
        addLabel: "Thêm nút",
        fields: BUTTON_FIELDS,
      },
    ],
    passthrough: [CHILD_NAME],
  },

  BaseImageSwiper: {
    label: "Băng ảnh chạy ngang",
    description: "Dải ảnh trượt liên tục, không có chữ.",
    fields: [
      {
        key: "images",
        label: "Ảnh trong băng",
        type: "imageList",
        itemKey: "backgroundImg",
        required: true,
        min: 1,
      },
    ],
    passthrough: [CHILD_NAME],
  },

  ContactMapSection: {
    label: "Form liên hệ + bản đồ",
    description: "Form đăng ký tư vấn đặt cạnh bản đồ Google.",
    fields: [
      {
        key: "titleForm",
        label: "Tiêu đề form",
        type: "text",
        required: true,
        hint: "Địa chỉ bản đồ lấy từ mục Cài đặt liên hệ, không sửa ở đây.",
      },
    ],
  },

  ContactSection: {
    label: "Dải kêu gọi liên hệ",
    description: "Một dòng tiêu đề lớn kèm form để lại thông tin.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "positionTitle", label: "Căn lề tiêu đề", type: "select", options: ALIGN_OPTIONS },
      { key: "dark", label: "Nền tối", type: "switch" },
      { key: "fullWidthButton", label: "Nút rộng hết dòng", type: "switch" },
    ],
  },

  ImageContentSection: {
    label: "Ảnh cạnh nội dung",
    description: "Ảnh một bên, tiêu đề và nội dung bên còn lại.",
    fields: [
      { key: "image", label: "Ảnh", type: "image", required: true },
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "content", label: "Nội dung", type: "richtext", required: true },
      {
        key: "imagePosition",
        label: "Vị trí ảnh",
        type: "select",
        options: [
          { value: "left", label: "Bên trái" },
          { value: "right", label: "Bên phải" },
        ],
      },
      {
        key: "reverse",
        label: "Đảo thứ tự khi xuống dòng",
        type: "switch",
        hint: "Trên màn hình hẹp, ảnh xuống dưới thay vì lên trên.",
      },
      {
        key: "contentCenter",
        label: "Chia đôi 50/50",
        type: "switch",
        hint: "Tắt thì ảnh chiếm 8 phần, nội dung 4 phần.",
      },
    ],
  },

  IntroSection: {
    label: "Khối giới thiệu",
    description: "Tiêu đề và đoạn nội dung căn giữa, có thể kèm một nút.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "content", label: "Nội dung", type: "richtext", required: true },
      {
        key: "maxWidth",
        label: "Chiều rộng nội dung",
        type: "number",
        emit: "number",
        unit: "px",
        min: 320,
        max: 1600,
        hint: "Mặc định 900px. Trên điện thoại luôn rộng hết màn hình.",
      },
      {
        key: "button",
        label: "Nút bấm",
        type: "objectList",
        single: true,
        addLabel: "Thêm nút",
        fields: BUTTON_FIELDS,
      },
      { key: "dark", label: "Nền tối", type: "switch" },
    ],
    // Bản gốc không khai báo prop này nên Vue đẩy nó vào `attrs` và không dùng đến. Giữ nguyên giá
    // trị CMS đang gửi thay vì xoá, để dữ liệu khớp bản gốc từng byte.
    passthrough: ["fontSizeTitle"],
  },

  ListProject: {
    label: "Lưới dự án",
    description: "Lưới thẻ dự án có phân trang, chọn thủ công từng dự án.",
    fields: [
      {
        key: "projects",
        label: "Dự án hiển thị",
        type: "itemPicker",
        required: true,
        min: 1,
        hint: "Thứ tự trong danh sách là thứ tự hiện trên trang.",
      },
      {
        key: "perPage",
        label: "Số thẻ mỗi trang",
        type: "number",
        emit: "string",
        required: true,
        min: 1,
        max: 48,
      },
    ],
  },

  MapSection: {
    label: "Bản đồ nhúng",
    description: "Khung bản đồ Google chiếm hết chiều ngang.",
    fields: [
      {
        key: "mapUrl",
        label: "Địa chỉ nhúng bản đồ",
        type: "text",
        hint: "Dán từ Google Maps → Chia sẻ → Nhúng bản đồ. Để trống thì dùng địa chỉ mặc định.",
        placeholder: "https://www.google.com/maps/embed?pb=…",
      },
      {
        key: "height",
        label: "Chiều cao",
        type: "number",
        emit: "string",
        unit: "vh",
        min: 10,
        max: 100,
      },
    ],
  },

  NewsList: {
    label: "Danh sách tin tức",
    description: "Danh sách bài viết dạng dọc, có phân trang.",
    fields: [
      { key: "items", label: "Bài viết hiển thị", type: "itemPicker", required: true, min: 1 },
      {
        key: "perPage",
        label: "Số bài mỗi trang",
        type: "number",
        // Khác ListProject: CMS gửi số nguyên, không phải chuỗi.
        emit: "number",
        required: true,
        min: 1,
        max: 48,
      },
    ],
  },

  ProjectFilter: {
    label: "Thanh lọc dự án",
    description: "Thanh chọn danh mục con của Dự án. Không có thuộc tính nào để sửa.",
    fields: [],
  },

  ProjectSearch: {
    label: "Banner tìm kiếm dự án",
    description: "Banner có ô tìm kiếm, bên dưới là lưới dự án có phân trang.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "content", label: "Mô tả", type: "richtext" },
      { key: "image", label: "Ảnh nền banner", type: "image", required: true },
      {
        key: "height",
        label: "Chiều cao banner",
        type: "number",
        emit: "string",
        unit: "vh",
        min: 10,
        max: 100,
      },
      { key: "projects", label: "Dự án hiển thị", type: "itemPicker", required: true, min: 1 },
      {
        key: "perPage",
        label: "Số thẻ mỗi trang",
        type: "number",
        emit: "string",
        required: true,
        min: 1,
        max: 48,
      },
    ],
  },

  SpaceSection: {
    label: "Khoảng trắng",
    description: "Khoảng trống giữa hai khối.",
    fields: [
      {
        key: "height",
        label: "Chiều cao",
        type: "number",
        emit: "number",
        unit: "px",
        min: 0,
        max: 400,
        hint: "Để trống là 90px.",
      },
    ],
  },

  StrengthsSection: {
    label: "Lưới thế mạnh",
    description: "Nền ảnh, bên trên là các ô biểu tượng + tiêu đề + mô tả ngắn.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text" },
      { key: "backgroundImg", label: "Ảnh nền", type: "image", required: true },
      {
        key: "minHeight",
        label: "Chiều cao tối thiểu",
        type: "number",
        emit: "number",
        unit: "px",
        min: 0,
        max: 1200,
        hint: "Bản gốc chỉ áp dụng khi là số; nhập chữ sẽ bị bỏ qua.",
      },
      {
        key: "items",
        label: "Các thế mạnh",
        type: "objectList",
        required: true,
        min: 1,
        max: 6,
        itemLabelKey: "title",
        addLabel: "Thêm thế mạnh",
        fields: [
          { key: "icon", label: "Biểu tượng", type: "image" },
          { key: "title", label: "Tiêu đề", type: "text", required: true },
          { key: "content", label: "Mô tả", type: "richtext", required: true },
          { key: "slug", label: "Liên kết", type: "link" },
        ],
      },
    ],
  },

  TeamArchitect: {
    label: "Đội ngũ kiến trúc sư",
    description: "Tiêu đề, đoạn giới thiệu và lưới chân dung thành viên.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "content", label: "Giới thiệu", type: "richtext" },
      {
        key: "teams",
        label: "Thành viên",
        type: "objectList",
        required: true,
        min: 1,
        itemLabelKey: "name",
        addLabel: "Thêm thành viên",
        fields: [
          { key: "name", label: "Họ tên", type: "text", required: true },
          { key: "subName", label: "Chức danh", type: "text" },
          { key: "backgroundImg", label: "Ảnh chân dung", type: "image" },
          { key: "slug", label: "Liên kết", type: "link", placeholder: "#" },
        ],
      },
    ],
  },

  VideoFeatureSlider: {
    label: "Slider video nổi bật",
    description: "Slider video YouTube, video ở giữa tự phát.",
    fields: [
      {
        key: "videoUrls",
        label: "Video",
        type: "objectList",
        required: true,
        min: 1,
        itemLabelKey: "url",
        addLabel: "Thêm video",
        fields: [
          {
            key: "url",
            label: "Địa chỉ nhúng",
            type: "text",
            required: true,
            hint: "Phải là dạng youtube.com/embed/… thì trình phát mới điều khiển được.",
            placeholder: "https://www.youtube.com/embed/…",
          },
        ],
      },
      {
        key: "button",
        label: "Nút bấm",
        type: "objectList",
        single: true,
        addLabel: "Thêm nút",
        fields: BUTTON_FIELDS,
      },
    ],
  },

  VideoList: {
    label: "Lưới video",
    description: "Lưới thẻ video YouTube kèm tên từng video.",
    fields: [
      {
        key: "videos",
        label: "Video",
        type: "objectList",
        required: true,
        min: 1,
        itemLabelKey: "name",
        addLabel: "Thêm video",
        fields: [
          { key: "name", label: "Tên video", type: "text", required: true },
          {
            key: "url",
            label: "Địa chỉ nhúng",
            type: "text",
            required: true,
            placeholder: "https://www.youtube.com/embed/…",
          },
        ],
      },
      {
        key: "button",
        label: "Nút bấm",
        type: "objectList",
        single: true,
        addLabel: "Thêm nút",
        fields: BUTTON_FIELDS,
      },
    ],
  },
};

export const BLOCK_NAMES = Object.keys(BLOCK_SCHEMAS);

export function getBlockSchema(name: string): BlockSchema | undefined {
  return BLOCK_SCHEMAS[name];
}

export function blockLabel(name: string): string {
  return BLOCK_SCHEMAS[name]?.label ?? name;
}

/* ------------------------------------------------------------------ giá trị rỗng & mặc định */

/** Giá trị "chưa nhập" của từng kiểu — cũng là thứ dùng khi thêm một mục mới vào danh sách. */
export function emptyValue(field: FieldSchema): unknown {
  switch (field.type) {
    case "switch":
      return false;
    case "imageList":
    case "itemPicker":
      return [];
    case "objectList":
      return field.single ? null : [];
    case "number":
      return "";
    default:
      return "";
  }
}

/** Một mục mới trong `objectList`: mọi field con ở giá trị rỗng. */
export function emptyObjectItem(fields: FieldSchema[]): Record<string, unknown> {
  const item: Record<string, unknown> = {};
  for (const field of fields) item[field.key] = emptyValue(field);
  return item;
}

/**
 * Props khởi tạo cho một block mới. Chỉ điền field bắt buộc và các field có giá trị rỗng có nghĩa;
 * field tuỳ chọn để trống để component tự dùng mặc định của nó, đúng như CMS gốc.
 */
export function defaultProps(blockName: string): Record<string, unknown> {
  const schema = BLOCK_SCHEMAS[blockName];
  if (!schema) return {};
  const props: Record<string, unknown> = {};
  for (const field of schema.fields) {
    if (field.required) props[field.key] = emptyValue(field);
  }
  return props;
}

/* ------------------------------------------------------------------ chuẩn hoá & kiểm tra */

/**
 * Đưa giá trị người dùng nhập về đúng kiểu sẽ ghi xuống JSON.
 *
 * Chỗ duy nhất quyết định `perPage` được lưu là `"12"` hay `12`; giữ ở đây để form không phải biết.
 */
export function normalizeValue(field: FieldSchema, raw: unknown): unknown {
  if (field.type === "number") {
    if (raw === "" || raw === null || raw === undefined) return "";
    const text = String(raw).trim();
    if (text === "") return "";
    return field.emit === "number" ? Number(text) : text;
  }
  if (field.type === "switch") return Boolean(raw);
  return raw;
}

function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** Lỗi của riêng một field (không tính lỗi của các field con trong danh sách). */
export function validateField(field: FieldSchema, value: unknown): string | null {
  if (field.required && isBlank(value)) {
    return "Không được để trống";
  }

  switch (field.type) {
    case "text":
      if (typeof value === "string" && field.maxLength && value.length > field.maxLength) {
        return `Tối đa ${field.maxLength} ký tự`;
      }
      return null;

    case "number": {
      if (isBlank(value)) return null;
      const num = Number(value);
      if (!Number.isFinite(num)) return "Phải là một con số";
      if (field.min !== undefined && num < field.min) return `Nhỏ nhất là ${field.min}`;
      if (field.max !== undefined && num > field.max) return `Lớn nhất là ${field.max}`;
      return null;
    }

    case "image":
      if (isBlank(value)) return null;
      if (typeof value !== "string") return "Đường dẫn ảnh không hợp lệ";
      if (!value.startsWith("/files/") && !value.startsWith("/assets/")) {
        return "Ảnh phải nằm trong thư viện (/files/…)";
      }
      return null;

    case "link":
      if (isBlank(value)) return null;
      if (typeof value !== "string") return "Liên kết không hợp lệ";
      if (/\s/.test(value.trim())) return "Liên kết không được chứa khoảng trắng";
      return null;

    case "select":
      if (isBlank(value)) return null;
      return field.options.some((o) => o.value === value) ? null : "Giá trị không nằm trong danh sách";

    case "imageList":
    case "itemPicker": {
      const list = Array.isArray(value) ? value : [];
      if (field.min !== undefined && list.length < field.min) {
        return `Cần ít nhất ${field.min} mục`;
      }
      if (field.max !== undefined && list.length > field.max) {
        return `Tối đa ${field.max} mục`;
      }
      return null;
    }

    case "objectList": {
      if (field.single) return null;
      const list = Array.isArray(value) ? value : [];
      if (field.min !== undefined && list.length < field.min) {
        return `Cần ít nhất ${field.min} mục`;
      }
      if (field.max !== undefined && list.length > field.max) {
        return `Tối đa ${field.max} mục`;
      }
      return null;
    }

    default:
      return null;
  }
}

/**
 * Toàn bộ lỗi của một block, khoá theo đường dẫn field: `title`, `slides.0.name`, `button.slug`.
 * `FieldRenderer` tra đúng khoá đó để hiện lỗi ngay dưới ô nhập.
 */
export function validateFields(
  fields: FieldSchema[],
  values: Record<string, unknown>,
  prefix = "",
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const path = prefix ? `${prefix}.${field.key}` : field.key;
    const value = values?.[field.key];

    const error = validateField(field, value);
    if (error) errors[path] = error;

    if (field.type === "objectList") {
      if (field.single) {
        if (value && typeof value === "object") {
          Object.assign(
            errors,
            validateFields(field.fields, value as Record<string, unknown>, path),
          );
        }
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (item && typeof item === "object") {
            Object.assign(
              errors,
              validateFields(field.fields, item as Record<string, unknown>, `${path}.${index}`),
            );
          }
        });
      }
    }
  }

  return errors;
}

/** Lỗi của cả một block, hoặc `{}` nếu block không có schema (không nên xảy ra). */
export function validateBlock(
  blockName: string,
  props: Record<string, unknown>,
): Record<string, string> {
  const schema = BLOCK_SCHEMAS[blockName];
  if (!schema) return {};
  return validateFields(schema.fields, props ?? {});
}
