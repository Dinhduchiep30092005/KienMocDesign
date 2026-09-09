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

/** Ràng buộc dạng biểu thức cho `text`/`link`, kèm câu báo lỗi viết cho người biên tập đọc. */
export type FieldPattern = { re: RegExp; message: string };

/**
 * "Nên là bội số của N" — **cảnh báo**, không phải lỗi.
 *
 * Bản gốc dựng các khối này trên lưới cố định (`repeat(3, 1fr)` cho thế mạnh, `repeat(2, 1fr)` cho
 * đội ngũ và video), nên số mục lẻ hàng chỉ làm hàng cuối hụt ô chứ không hỏng gì. Chặn cứng sẽ
 * cấm một thao tác hợp lệ; im lặng thì người biên tập không hiểu vì sao trang trông lệch.
 */
export type CountAdvice = { value: number; reason: string };

type BaseField = {
  key: string;
  label: string;
  /** Dòng mô tả phụ hiện dưới nhãn. */
  hint?: string;
  required?: boolean;
};

export type FieldSchema =
  | (BaseField & {
      type: "text";
      multiline?: boolean;
      placeholder?: string;
      maxLength?: number;
      pattern?: FieldPattern;
      /**
       * Để trống ô này thì giá trị được lấy theo màn hình Cài đặt.
       *
       * Cờ tường minh chứ không để trình sửa đoán theo tên khoá: `mapUrl` là tên đủ chung để một
       * khối khác sau này cũng đặt trùng, và lúc đó một ô không liên quan sẽ tự nhiên mọc ra dòng
       * "lấy theo Cài đặt chung" sai chỗ. Chỉ ảnh hưởng tới phần hiển thị của trình sửa — giá trị
       * kế thừa không bao giờ được ghi vào props.
       */
      inheritsFromSettings?: boolean;
    })
  | (BaseField & { type: "richtext"; placeholder?: string })
  | (BaseField & { type: "image" })
  | (BaseField & {
      type: "imageList";
      itemKey: string;
      min?: number;
      max?: number;
      multipleOf?: CountAdvice;
    })
  | (BaseField & { type: "itemPicker"; min?: number; max?: number; multipleOf?: CountAdvice })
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
  | (BaseField & { type: "link"; placeholder?: string; pattern?: FieldPattern })
  | (BaseField & { type: "select"; options: SelectOption[] })
  | (BaseField & {
      type: "objectList";
      fields: FieldSchema[];
      /** Giá trị là một đối tượng (hoặc `null`) chứ không phải mảng — dùng cho `button`. */
      single?: boolean;
      min?: number;
      max?: number;
      multipleOf?: CountAdvice;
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

/**
 * Địa chỉ nhúng YouTube.
 *
 * Không phải hình thức trang trí: `VideoFeatureSlider` gắn YouTube IFrame API vào từng iframe để
 * điều khiển phát/dừng theo slide, và API đó chỉ nhận dạng `/embed/`. Dán nhầm địa chỉ `watch?v=`
 * (thứ trình duyệt cho khi bấm nút chia sẻ) thì khung hiện ra vẫn có video nhưng slider mất quyền
 * điều khiển. Dữ liệu thật có một địa chỉ thừa dấu cách ở cuối, nên phần kiểm tra cắt trắng trước.
 */
const YOUTUBE_EMBED: FieldPattern = {
  re: /^https:\/\/(www\.)?youtube\.com\/embed\/[\w-]+(\?.*)?$/,
  message: "Phải là địa chỉ dạng https://www.youtube.com/embed/…",
};

/**
 * Địa chỉ nhúng Google Maps — `MapSection` đổ thẳng vào `src` của iframe.
 *
 * Xuất khẩu vì màn hình Cài đặt (Task 06) sửa đúng địa chỉ này ở `contact.json`, và nó phải là cùng
 * một luật: hai bản sao của cùng một biểu thức là hai bản sẽ lệch nhau sau lần sửa đầu tiên.
 */
export const MAPS_EMBED: FieldPattern = {
  re: /^https:\/\/(www\.)?google\.com\/maps\/embed\?.+/,
  message: "Phải là địa chỉ lấy từ Google Maps → Chia sẻ → Nhúng bản đồ",
};

/** Một giá trị kích thước CSS hợp lệ, vì hai field này đi thẳng vào `style`. */
const CSS_SIZE: FieldPattern = {
  re: /^(auto|none|inherit|initial|\d+(\.\d+)?(px|%|vh|vw|rem|em)?)$/,
  message: "Phải là kích thước CSS: 1200px, 100%, none…",
};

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
        pattern: CSS_SIZE,
      },
      {
        key: "maxHeight",
        label: "Chiều cao tối đa",
        type: "text",
        hint: "Giá trị CSS: 600px, 100%, none…",
        placeholder: "none",
        pattern: CSS_SIZE,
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
        // Swiper tắt chế độ chạy vòng khi số slide < slidesPerView + loopedSlides. Ở breakpoint
        // rộng nhất (slidesPerView 1.8, centeredSlides) con số đó là 5 — và bản gốc ship đúng 5.
        min: 5,
        itemLabelKey: "name",
        addLabel: "Thêm slide",
        hint: "Dưới 5 slide thì slider mất chế độ chạy vòng và dừng ở slide cuối.",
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
        // Cùng lý do với slider coverflow: ở dải 480–767px băng ảnh chạy 1.3 ảnh một khung, nên
        // Swiper đòi 5 ảnh mới giữ được chế độ chạy vòng. Bản gốc dùng 7.
        min: 5,
        hint: "Dưới 5 ảnh thì băng ảnh mất chế độ chạy vòng trên màn hình cỡ 480–767px.",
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

  GallerySlider: {
    label: "Lưới ảnh dự án",
    description: "Lưới ảnh kiểu mosaic; bấm vào một ảnh để mở xem toàn màn hình.",
    fields: [
      {
        key: "images",
        label: "Ảnh trong lưới",
        type: "imageList",
        itemKey: "backgroundImg",
        required: true,
        min: 1,
        hint: "Mỗi ô rộng hẹp khác nhau tuỳ tỉ lệ ảnh — ảnh ngang chiếm hai cột, ảnh dọc chiếm một.",
      },
      {
        key: "gap",
        label: "Khoảng cách giữa các ô",
        type: "number",
        // Khác `ListProject.perPage`: CMS gửi số nguyên ở khối này, không phải chuỗi.
        emit: "number",
        min: 0,
        max: 48,
        unit: "px",
      },
    ],
    // `rowHeight` nằm cùng nhóm với `fontSizeTitle`: CMS gửi nó (33 trang có `rowHeight: 100`)
    // nhưng component gốc khai báo `baseRow` và không hề đọc tới, nên bản gốc vẫn dựng lưới với
    // `baseRow = 10`. Cho nó một ô nhập sẽ là dựng ra một cái nút không nối vào đâu cả.
    passthrough: [CHILD_NAME, "rowHeight"],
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
        hint: "Để trống = lấy theo Cài đặt chung. Chỉ điền khi muốn riêng trang này dùng một địa chỉ khác.",
        placeholder: "https://www.google.com/maps/embed?pb=…",
        pattern: MAPS_EMBED,
        inheritsFromSettings: true,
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

  NewsFeature: {
    label: "Dự án khác",
    description: "Khối cuối trang chi tiết: vài thẻ dự án kèm nút xem thêm.",
    fields: [
      { key: "title", label: "Tiêu đề", type: "text", required: true },
      { key: "content", label: "Mô tả", type: "richtext" },
      {
        key: "items",
        label: "Dự án hiển thị",
        type: "itemPicker",
        required: true,
        min: 1,
        // Lưới là ba cột, nên bốn dự án sẽ để lại một thẻ lẻ ở hàng dưới.
        multipleOf: { value: 3, reason: "Lưới xếp ba thẻ một hàng." },
        hint: "Dòng mô tả dưới mỗi thẻ được lấy tự động từ nội dung của dự án được chọn.",
      },
      {
        key: "button",
        label: "Nút bấm",
        type: "objectList",
        single: true,
        addLabel: "Thêm nút",
        // Không dùng `BUTTON_FIELDS` được: ở khối này `slug` **không** bắt buộc. 26 trang chi tiết
        // đang chạy có nút "Xem thêm" mà không hề kèm khoá `slug`, và bản gốc vẫn dựng nút đó
        // (`normalizedLink(undefined)` trả về `"#"`). Bắt buộc trường này sẽ khoá 26 trang thật
        // lại không lưu được — đúng kiểu ràng buộc mà `check:blocks` sinh ra để bắt.
        fields: [
          { key: "name", label: "Chữ trên nút", type: "text", required: true },
          {
            key: "slug",
            label: "Liên kết",
            type: "link",
            hint: "Để trống thì nút vẫn hiện nhưng không dẫn đi đâu.",
          },
        ],
      },
    ],
  },

  NewsList: {
    label: "Danh sách tin tức",
    description: "Danh sách bài viết dạng dọc, có phân trang.",
    fields: [
      {
        key: "items",
        label: "Bài viết hiển thị",
        type: "itemPicker",
        // Cố ý **không** bắt buộc, khác mọi itemPicker khác. Để trống là "tự động lấy bài blog mới
        // nhất" — xem `NewsList.tsx`. Đây là cách khối tin tức tự cập nhật khi có bài mới, thay vì
        // bắt người viết quay lại sửa danh sách sau mỗi lần đăng; chọn tay vẫn dùng được khi cần
        // ghim đúng vài bài.
        hint: "Để trống thì tự động hiện các bài blog mới nhất. Chọn tay để ghim đúng những bài muốn hiện.",
      },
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

  ProjectDetailSection: {
    label: "Mô tả dự án",
    description: "Hai cột: phần chữ giới thiệu một bên, ảnh kèm chú thích bên kia.",
    fields: [
      {
        key: "title",
        label: "Tiêu đề",
        type: "text",
        required: true,
        hint: "Đây là tiêu đề chính (thẻ h1) của trang chi tiết.",
      },
      { key: "content", label: "Nội dung", type: "richtext" },
      { key: "image", label: "Ảnh", type: "image", required: true },
      { key: "descriptionImage", label: "Chú thích dưới ảnh", type: "richtext" },
      {
        key: "reverse",
        label: "Đảo bên ảnh và chữ",
        type: "switch",
        hint: "Bật thì ảnh sang trái, chữ sang phải.",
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
        // Dưới 600px khối này là một Swiper chạy vòng, cần tối thiểu 2 mục.
        min: 2,
        multipleOf: { value: 3, reason: "lưới thế mạnh có đúng 3 cột" },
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
        multipleOf: { value: 2, reason: "lưới chân dung xếp 2 cột" },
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
        // Dưới 1024px khối này là một Swiper chạy vòng, cần tối thiểu 2 slide.
        min: 2,
        multipleOf: { value: 3, reason: "hàng video trên máy tính xếp 3 cột" },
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
            pattern: YOUTUBE_EMBED,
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
        multipleOf: { value: 2, reason: "lưới video xếp 2 cột" },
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
            pattern: YOUTUBE_EMBED,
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


/**
 * Những gì chỉ biết được ở nơi gọi: ảnh nào còn trong thư viện, mục nào còn tồn tại.
 *
 * Không có context thì các phép kiểm tra phụ thuộc nó tự bỏ qua, nên `validateField` vẫn là hàm
 * thuần dùng được ở bất cứ đâu — kể cả trong zod schema phía máy chủ ở Task 05, nơi context được
 * dựng từ chính `content-store` thay vì từ props của React.
 */
export type ValidationContext = {
  /** Đường dẫn ảnh đang thật sự có trong `public/files` (và các ảnh `/assets/` của bản gốc). */
  images?: ReadonlySet<string>;
  /** Các chuỗi `"post-79"` / `"cat-9"` còn trỏ tới nội dung có thật. */
  refs?: ReadonlySet<string>;
};

const NO_CONTEXT: ValidationContext = {};

function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function countOf(value: unknown): number {
  return Array.isArray(value) ? value.length : 0;
}

/** Lỗi số lượng dùng chung cho `imageList`, `itemPicker` và `objectList`. */
function checkCount(
  value: unknown,
  limits: { min?: number; max?: number },
): string | null {
  const count = countOf(value);
  if (limits.min !== undefined && count < limits.min) return `Cần ít nhất ${limits.min} mục`;
  if (limits.max !== undefined && count > limits.max) return `Tối đa ${limits.max} mục`;
  return null;
}

/**
 * Thẻ và thuộc tính không bao giờ được phép có trong nội dung `richtext`.
 *
 * `sanitizeRichText` đã lọc lúc dán và lúc rời ô, nhưng nội dung còn có thể tới từ chỗ khác — dữ
 * liệu CMS cũ, hoặc một bản vá tay vào JSON. Đây là lớp kiểm tra đọc được cả ở máy chủ, nên Task 05
 * dùng lại đúng hàm này thay vì viết một danh sách thứ hai rồi để hai bên lệch nhau.
 */
const RICHTEXT_FORBIDDEN: { re: RegExp; message: string }[] = [
  { re: /<\s*(script|style|iframe|object|embed|form)\b/i, message: "Nội dung chứa thẻ không được phép" },
  { re: /\son[a-z]+\s*=/i, message: "Nội dung chứa thuộc tính sự kiện (onclick, onerror…)" },
  { re: /javascript:/i, message: "Nội dung chứa liên kết javascript:" },
];

/* ------------------------------------------------------------------ validator từng kiểu */

type FieldOfType<T extends FieldType> = Extract<FieldSchema, { type: T }>;
type Validator<T extends FieldType> = (
  field: FieldOfType<T>,
  value: unknown,
  context: ValidationContext,
) => string | null;

/**
 * Một validator cho mỗi kiểu field, đúng như Task 03 yêu cầu.
 *
 * Tách rời chứ không gộp vào một `switch` là để Task 05 dựng zod schema theo từng kiểu: mỗi entry ở
 * đây tương ứng một `z.…superRefine` bên đó, và khi sửa ràng buộc thì hai bên nhìn thấy nhau.
 * Phần "bắt buộc" không nằm trong bảng này — nó giống nhau ở mọi kiểu và được `validateField` xử lý
 * trước, nên mỗi validator dưới đây chỉ phải lo phần riêng của kiểu mình, với giá trị đã có.
 */
export const FIELD_VALIDATORS: { [T in FieldType]: Validator<T> } = {
  text: (field, value) => {
    if (typeof value !== "string") return null;
    if (field.maxLength && value.length > field.maxLength) return `Tối đa ${field.maxLength} ký tự`;
    // Dữ liệu thật có địa chỉ thừa dấu cách ở cuối; cắt trắng trước để nó không thành lỗi giả.
    if (field.pattern && value.trim() && !field.pattern.re.test(value.trim())) {
      return field.pattern.message;
    }
    return null;
  },

  richtext: (_field, value) => {
    if (typeof value !== "string" || !value) return null;
    for (const rule of RICHTEXT_FORBIDDEN) {
      if (rule.re.test(value)) return rule.message;
    }
    return null;
  },

  image: (_field, value, context) => {
    if (isBlank(value)) return null;
    if (typeof value !== "string") return "Đường dẫn ảnh không hợp lệ";
    if (!value.startsWith("/files/") && !value.startsWith("/assets/")) {
      return "Ảnh phải nằm trong thư viện (/files/…)";
    }
    // Thư viện có thể đã xoá ảnh này từ lần sửa trước; trang thật sẽ hiện ô vỡ chứ không báo gì.
    if (context.images && !context.images.has(value)) {
      return "Ảnh không còn trong thư viện";
    }
    return null;
  },

  imageList: (field, value, context) => {
    const countError = checkCount(value, field);
    if (countError) return countError;
    if (!Array.isArray(value)) return null;

    const missing = value.filter((item) => {
      const url = (item as Record<string, unknown>)?.[field.itemKey];
      return typeof url !== "string" || !url.trim();
    }).length;
    if (missing) return `${missing} mục chưa chọn ảnh`;

    if (context.images) {
      const gone = value.filter((item) => {
        const url = (item as Record<string, unknown>)?.[field.itemKey];
        return typeof url === "string" && !context.images!.has(url);
      }).length;
      if (gone) return `${gone} ảnh không còn trong thư viện`;
    }
    return null;
  },

  itemPicker: (field, value, context) => {
    const countError = checkCount(value, field);
    if (countError) return countError;
    if (!Array.isArray(value)) return null;

    // Xoá một bài viết ở màn hình Bài viết không dọn các trang đang trỏ tới nó: `resolveItems` bỏ
    // qua id lạ trong im lặng, nên thẻ đó biến mất khỏi trang mà không ai được báo.
    if (context.refs) {
      const dangling = value.filter((ref) => typeof ref === "string" && !context.refs!.has(ref));
      if (dangling.length) {
        return `${dangling.length} mục không còn tồn tại (${dangling.slice(0, 3).join(", ")}${
          dangling.length > 3 ? "…" : ""
        })`;
      }
    }
    return null;
  },

  number: (field, value) => {
    if (isBlank(value)) return null;
    const num = Number(value);
    if (!Number.isFinite(num)) return "Phải là một con số";
    if (field.min !== undefined && num < field.min) return `Nhỏ nhất là ${field.min}`;
    if (field.max !== undefined && num > field.max) return `Lớn nhất là ${field.max}`;
    return null;
  },

  switch: (_field, value) => {
    if (value === undefined || typeof value === "boolean") return null;
    return "Giá trị phải là bật hoặc tắt";
  },

  link: (field, value) => {
    if (isBlank(value)) return null;
    if (typeof value !== "string") return "Liên kết không hợp lệ";
    const text = value.trim();
    if (/\s/.test(text)) return "Liên kết không được chứa khoảng trắng";
    if (/^javascript:/i.test(text)) return "Liên kết không được dùng javascript:";
    if (field.pattern && !field.pattern.re.test(text)) return field.pattern.message;
    return null;
  },

  select: (field, value) => {
    if (isBlank(value)) return null;
    return field.options.some((option) => option.value === value)
      ? null
      : "Giá trị không nằm trong danh sách";
  },

  objectList: (field, value) => {
    // Dạng đối tượng đơn (`button`) không có số lượng để kiểm; lỗi của nó nằm ở các field con.
    if (field.single) return null;
    return checkCount(value, field);
  },
};

/* ------------------------------------------------------------------ kiểm tra một field */

/** Lỗi của riêng một field — không tính lỗi của các field con bên trong danh sách. */
export function validateField(
  field: FieldSchema,
  value: unknown,
  context: ValidationContext = NO_CONTEXT,
): string | null {
  if (field.required && isBlank(value)) return "Không được để trống";

  // Bảng validator được đánh chỉ mục theo `field.type`, thứ TypeScript không thu hẹp giúp khi kiểu
  // đó còn là biến. Ép một lần ở đây, ngay cạnh bảng, thay vì mỗi validator phải tự nhận `unknown`.
  const validator = FIELD_VALIDATORS[field.type] as Validator<FieldType>;
  return validator(field as FieldOfType<FieldType>, value, context);
}

/**
 * Cảnh báo của một field: đúng cú pháp, lưu được, nhưng trang sẽ trông không như bản gốc dự tính.
 * Tách khỏi lỗi vì đây không phải lý do để chặn người biên tập lưu bài.
 */
export function warnField(field: FieldSchema, value: unknown): string | null {
  if (field.type !== "imageList" && field.type !== "itemPicker" && field.type !== "objectList") {
    return null;
  }
  if (field.type === "objectList" && field.single) return null;

  const advice = field.multipleOf;
  if (!advice) return null;

  const count = countOf(value);
  if (count === 0 || count % advice.value === 0) return null;
  return `Nên để số mục chia hết cho ${advice.value} (${advice.reason}); đang có ${count}.`;
}

/* ------------------------------------------------------------------ kiểm tra cả block */

export type FieldIssues = {
  /** Khoá theo đường dẫn field: `title`, `slides.0.name`, `button.slug`. */
  errors: Record<string, string>;
  warnings: Record<string, string>;
};

/**
 * Toàn bộ lỗi và cảnh báo của một nhóm field, đi đệ quy vào các danh sách con.
 *
 * `FieldRenderer` tra theo đúng đường dẫn đó để hiện thông báo ngay dưới ô nhập tương ứng.
 */
export function validateFields(
  fields: FieldSchema[],
  values: Record<string, unknown>,
  context: ValidationContext = NO_CONTEXT,
  prefix = "",
): FieldIssues {
  const issues: FieldIssues = { errors: {}, warnings: {} };

  for (const field of fields) {
    const path = prefix ? `${prefix}.${field.key}` : field.key;
    const value = values?.[field.key];

    const error = validateField(field, value, context);
    if (error) issues.errors[path] = error;

    const warning = warnField(field, value);
    if (warning) issues.warnings[path] = warning;

    if (field.type !== "objectList") continue;

    const children: [string, Record<string, unknown>][] = field.single
      ? value && typeof value === "object" && !Array.isArray(value)
        ? [[path, value as Record<string, unknown>]]
        : []
      : Array.isArray(value)
        ? value.flatMap((item, index): [string, Record<string, unknown>][] =>
            item && typeof item === "object" ? [[`${path}.${index}`, item as Record<string, unknown>]] : [],
          )
        : [];

    for (const [childPath, childValues] of children) {
      const childIssues = validateFields(field.fields, childValues, context, childPath);
      Object.assign(issues.errors, childIssues.errors);
      Object.assign(issues.warnings, childIssues.warnings);
    }
  }

  return issues;
}

/** Lỗi và cảnh báo của cả một block; rỗng nếu block không có schema (không nên xảy ra). */
export function validateBlock(
  blockName: string,
  props: Record<string, unknown>,
  context: ValidationContext = NO_CONTEXT,
): FieldIssues {
  const schema = BLOCK_SCHEMAS[blockName];
  if (!schema) return { errors: {}, warnings: {} };
  return validateFields(schema.fields, props ?? {}, context);
}
