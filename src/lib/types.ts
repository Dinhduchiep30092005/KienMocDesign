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

/** The whole CMS snapshot as read from disk at runtime. */
export type ContentSnapshot = {
  categories: Category[];
  posts: Post[];
  contactInfo: ContactInfo[];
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
};
