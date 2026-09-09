import type { BlogCard, BlogCategory, BlogPost } from "./blog-types";

export type BodyBlock = {
  name: string;
  props: Record<string, unknown>;
  /**
   * Khối bị ẩn: vẫn nằm trong file, không render ra trang.
   *
   * Khoá này **không** có trong CMS gốc — nó là thứ admin thêm vào, để "Ẩn" một khối không phải là
   * xoá rồi dựng lại từ đầu. Không khối nào trong dữ liệu hiện tại mang nó, nên HTML của 17 trang
   * đang chạy không đổi một byte; chỉ khối do người biên tập chủ động ẩn mới vắng mặt.
   */
  hidden?: boolean;
};

export type Category = {
  id: number;
  name: string;
  description?: string;
  slug: string;
  backgroundImg?: string;
  body: BodyBlock[];
  isDisplay?: boolean;
  align?: number;
  sortOrder?: number;
  parentId?: number;
};

export type Post = {
  id: number;
  name: string;
  description?: string;
  slug: string;
  backgroundImg?: string;
  categoryId?: number;
  subCategoryIds?: number[];
  /**
   * Thân trang chi tiết dự án — cùng dạng `BodyBlock[]` như `Category.body`, vì bản gốc dựng
   * `/du-an/<slug>` bằng đúng `DynamicPage` đã dựng các trang danh mục.
   *
   * CMS trả trường này về dưới dạng **chuỗi** JSON; ảnh chụp trong repo lưu nó đã parse, giống hệt
   * cách `categories.json` lưu `body`, để hai loại trang dùng chung được cả trình sửa lẫn trình
   * kiểm tra.
   *
   * Trường này ở lại phía máy chủ. `getClientContent` không gửi nó đi — 77 thân trang là hơn nửa
   * megabyte JSON, và thứ duy nhất phía trình duyệt cần từ nó là đoạn trích ba dòng của
   * `NewsFeature`, đã tính sẵn thành `excerpt`.
   */
  body?: BodyBlock[];
};

export type ContactInfo = {
  id: number;
  /** 0 email · 1 phone · 2 address · 3 website · 4 map url */
  type: number;
  name: string;
  detail: string;
  isDisplay: boolean;
};

/** A card as rendered by ProjectSearch / ListProject / NewsList. */
export type ListItem = {
  id: number;
  name: string;
  slug: string;
  backgroundImg?: string;
  /**
   * Đoạn mô tả ngắn của thẻ; chỉ `NewsFeature` đọc tới.
   *
   * Bản gốc rút nó ở trình duyệt từ `item.body` của bài được trỏ tới. Bản port tính sẵn ở máy chủ
   * bằng `bodyExcerpt()` rồi mới gửi xuống, vì gửi cả `body` thì mỗi trang phải cõng thêm hơn nửa
   * megabyte JSON để lấy ra ba dòng chữ. HTML render ra không khác một ký tự.
   */
  excerpt?: string;
};

/**
 * Một nút liên hệ nổi ở cạnh phải màn hình (điện thoại, Messenger, Zalo…).
 *
 * Khác ba kiểu trên: đây **không** phải dữ liệu CMS gốc. Bản gốc ghi cứng ba nút này trong
 * component, và `src/data/floating-buttons.json` là file của admin, dựng ra để sửa được chúng mà
 * không phải đụng vào mã nguồn. Nội dung mặc định của file là đúng ba nút đó, từng chữ một.
 */
export type FloatingButton = {
  /** Khoá bền, để React và trình sửa bám vào khi đổi thứ tự. */
  id: string;
  /** Vừa là nhãn trong admin, vừa là `alt` của ảnh icon. */
  title: string;
  href: string;
  /** Đường dẫn ảnh: `/files/…` (thư viện) hoặc `/assets/…` (ảnh của bản gốc). */
  icon: string;
};

/** Một liên kết ở chân trang: nhãn hiện ra và đường dẫn. */
export type FooterLink = { label: string; href: string };

/**
 * Một biểu tượng mạng xã hội.
 *
 * `icon` là **tên lớp Font Awesome**, và đó là lý do nó không phải ô nhập tự do trong admin mà là
 * một danh sách chọn (`SOCIAL_ICONS` trong `footer.ts`). Lớp CSS là hợp đồng giữa markup và bộ
 * stylesheet gốc, không phải nội dung — cho gõ tay ở đây là mở đúng cánh cửa mà cả bản clone
 * pixel-perfect dựa vào việc nó đóng.
 */
export type FooterSocial = { id: string; href: string; icon: string };

/**
 * Nội dung chân trang — dùng chung cho **mọi** trang.
 *
 * Giống `floating-buttons.json`: đây **không** phải dữ liệu CMS gốc. Bản gốc ghi cứng toàn bộ mấy
 * chuỗi này trong `Footer.tsx`, và file `src/data/footer.json` được dựng ra để sửa được chúng mà
 * không phải đụng vào mã nguồn. Giá trị mặc định của file là đúng những chuỗi đang ghi cứng, từng
 * ký tự một, nên HTML sinh ra không đổi một byte nào so với trước khi có màn hình này.
 *
 * Chỉ **nội dung** nằm ở đây: chữ, đường dẫn, thứ tự. Cấu trúc bốn cột, tên lớp và biểu mẫu đặt
 * lịch vẫn thuộc về component — người biên tập đổi được nội dung, không đổi được markup.
 */
export type FooterContent = {
  /** Tiêu đề cột 1. */
  brandHeading: string;
  /** Dòng giờ mở cửa dưới danh sách liên hệ. */
  openingHours: string;
  mapLabel: string;
  mapHref: string;

  /** Tiêu đề cột 2. */
  socialHeading: string;
  socials: FooterSocial[];

  /** Tiêu đề cột 3. */
  supportHeading: string;
  supportLinks: FooterLink[];

  /** Tiêu đề cột 4. */
  bookingHeading: string;
  bookingIntro: string;
  /** Dòng có biểu tượng, **có** liên kết. */
  teamLink: FooterLink;
  /** Dòng có biểu tượng, **không** liên kết — bản gốc để nó là `span`, không phải `a`. */
  directorLine: string;

  /** Dải cuối chân trang. */
  copyright: string;
};

/** The whole CMS snapshot as read from disk at runtime. */
export type ContentSnapshot = {
  categories: Category[];
  posts: Post[];
  contactInfo: ContactInfo[];
  floatingButtons: FloatingButton[];
  /**
   * Bài blog và danh mục blog — của dự án, không phải bản xuất CMS.
   *
   * Đọc chung một chỗ với bốn file kia là có lý do cụ thể chứ không phải cho gọn: `getContent()`
   * đã có sẵn bộ nhớ đệm theo mtime và `writeContentFile` đã có ghi nguyên tử, còn
   * `findMediaReferences` thì quét **mọi** file trong `CONTENT_FILES` — nên ảnh dùng trong một bài
   * blog tự động được tính vào phần kiểm tra trước khi xoá ảnh, không phải nhớ nối thêm.
   */
  blogPosts: BlogPost[];
  blogCategories: BlogCategory[];
  /** Nội dung chân trang, dùng chung mọi trang. */
  footer: FooterContent;
};

/**
 * What the client bundle actually needs. `body` is stripped: it is the page content, rendered on
 * the server, and it is by far the biggest part of `categories.json`. The client only ever reads
 * category *card* fields (menu tree, project filter), so shipping bodies would be dead weight.
 */
export type ClientCategory = Omit<Category, "body"> & {
  /** Xem `ListItem.excerpt`: đoạn trích tính sẵn từ `body`, thay cho việc gửi cả `body`. */
  excerpt?: string;
};

/**
 * Likewise for posts: `resolveItems` is the only thing client code does with them, and it reads
 * these four fields. `description`, `categoryId` and `subCategoryIds` would otherwise ride along in
 * every page's payload without a single reader.
 */
export type ClientPost = Pick<Post, "id" | "name" | "slug" | "backgroundImg"> & {
  /**
   * Đoạn trích tính sẵn từ `body` (xem `ListItem.excerpt`). Trường thứ năm này là cái giá rẻ hơn
   * hẳn phương án gửi `body`: `NewsFeature` cần ba dòng chữ của bài được trỏ tới, còn `body` của
   * 77 dự án là hơn nửa megabyte JSON trên **mỗi** trang.
   */
  excerpt?: string;
};

export type ClientContent = {
  categories: ClientCategory[];
  posts: ClientPost[];
  contactInfo: ContactInfo[];
  /** Ít và nhỏ, và `FloatingButtons` là component client — gửi nguyên xuống. */
  floatingButtons: FloatingButton[];
  /**
   * Bài blog **đã công khai**, ở dạng thẻ.
   *
   * Chỉ bốn trường của một thẻ, và chỉ những bài công khai: thân bài không bao giờ ra khỏi máy chủ
   * qua đường này, và bài nháp thì không được lọt xuống trình duyệt dưới bất kỳ hình thức nào —
   * lọc ở đây nghĩa là "nháp không rò rỉ" là điều đúng theo cấu trúc chứ không phải điều phải nhớ
   * kiểm ở mỗi component.
   */
  blogPosts: BlogCard[];
  /**
   * Nội dung chân trang.
   *
   * Gửi nguyên xuống, không lọc trường như hai danh sách trên: `Footer` là component client và cần
   * đủ mọi trường của nó. Toàn bộ chỉ là vài chuỗi và một mảng bốn phần tử.
   */
  footer: FooterContent;
};
