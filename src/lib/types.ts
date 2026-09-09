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
};

/**
 * What the client bundle actually needs. `body` is stripped: it is the page content, rendered on
 * the server, and it is by far the biggest part of `categories.json`. The client only ever reads
 * category *card* fields (menu tree, project filter), so shipping bodies would be dead weight.
 */
export type ClientCategory = Omit<Category, "body">;

/**
 * Likewise for posts: `resolveItems` is the only thing client code does with them, and it reads
 * these four fields. `description`, `categoryId` and `subCategoryIds` would otherwise ride along in
 * every page's payload without a single reader.
 */
export type ClientPost = Pick<Post, "id" | "name" | "slug" | "backgroundImg">;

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
};
