import { BLOCK_SCHEMAS, type FieldSchema } from "./blockSchemas";
import type { BodyBlock } from "./types";

/**
 * Quét toàn bộ nội dung tìm **tham chiếu mồ côi**: những chỗ dữ liệu trỏ tới một thứ không còn tồn
 * tại nữa.
 *
 * Vì sao cần một phép quét riêng, khi đường ghi đã kiểm rồi: mọi hàng rào của Task 05 chỉ chạy lúc
 * **ghi**, còn dữ liệu hỏng đi vì những chuyện xảy ra ở chỗ khác. Xoá một ảnh bằng `?force=1`, xoá
 * một bài viết bằng tay trong `posts.json`, kéo về một bản `git` cũ hơn — không thao tác nào trong
 * số đó đi qua `parseBody`, và không thao tác nào báo cho ai biết là trang nào vừa gãy.
 *
 * Điều làm chuyện này nguy hiểm hơn mức nó đáng: **cả hai kiểu hỏng đều im lặng**. `resolveItems`
 * bỏ qua id lạ mà không kêu gì, nên thẻ dự án biến mất khỏi trang; `DynamicRenderer` trả `null` cho
 * tên khối lạ, nên cả một khối biến mất. Không có lỗi, không có log, trang vẫn 200 — chỉ là thiếu
 * mất một mảng nội dung mà không ai để ý cho tới khi khách hàng hỏi.
 *
 * File này **thuần**: không `node:`, không `server-only`, không đọc đĩa. Nơi gọi đưa vào ảnh nào có
 * thật và mục nào còn tồn tại (`orphan-check.ts` dựng từ đĩa, script kiểm thử dựng từ dữ liệu bịa
 * ra để thử chính phép quét). Cùng một lối tách như `block-zod.ts` / `body-validate.ts`.
 */

export type OrphanKind =
  /** `"post-79"` / `"cat-9"` trỏ tới nội dung đã bị xoá. */
  | "ref"
  /** Đường dẫn ảnh không còn tệp tương ứng. */
  | "image"
  /** Tên khối không có trong `DynamicRenderer` — khối sẽ không hiện gì cả. */
  | "block";

export type OrphanScope = "page" | "draft" | "post" | "buttons" | "blog";

export type OrphanIssue = {
  kind: OrphanKind;
  scope: OrphanScope;
  /** Nhãn đọc được, không cần tra ngược: `Trang "Dự án"`, `Bài viết #79`. */
  where: string;
  /** Slug của trang (rỗng với bài viết và nút nổi) — dùng để dựng liên kết tới trình sửa. */
  slug: string;
  /** Chỉ số khối trong `body[]`, hoặc `null` khi lỗi không nằm trong một khối. */
  block: number | null;
  blockName: string | null;
  /** Đường dẫn field trong `props`, đúng dạng `FieldRenderer` dùng: `slides.0.image`. */
  field: string;
  /** Giá trị đang trỏ hỏng. */
  value: string;
  message: string;
};

/**
 * Một chỗ đang trỏ tới một mục, bất kể mục đó còn tồn tại hay không.
 *
 * Phép quét mồ côi trả lời "chỗ nào đang trỏ vào hư không". Câu hỏi ngược lại — "nếu tôi xoá bài
 * viết này thì những đâu sẽ gãy" — cần đúng dữ liệu đó nhưng lọc theo chiều khác, và nó là câu hỏi
 * phải trả lời **trước** khi xoá chứ không phải sau. Ghi lại mọi tham chiếu trong cùng một lượt
 * duyệt rẻ hơn và an toàn hơn viết bộ duyệt thứ hai: hai bộ duyệt là hai bộ sẽ lệch nhau.
 */
export type ReferenceUse = {
  ref: string;
  scope: OrphanScope;
  where: string;
  slug: string;
  block: number;
  blockName: string;
  field: string;
};

export type OrphanCounts = {
  pages: number;
  drafts: number;
  blocks: number;
  posts: number;
  blogPosts: number;
  /** Số tham chiếu `post-…` / `cat-…` / `blog-…` đã đối chiếu. */
  references: number;
  /** Số đường dẫn ảnh đã đối chiếu. */
  images: number;
};

export type OrphanReport = {
  issues: OrphanIssue[];
  counts: OrphanCounts;
  /** Mọi tham chiếu `post-…` / `cat-…` gặp trên đường, kể cả những cái còn sống. */
  references: ReferenceUse[];
};

/** Chỉ những trường phép quét thật sự đọc — nơi gọi truyền thẳng dữ liệu thật vào được. */
type ScanCategory = {
  id: number;
  name: string;
  slug: string;
  backgroundImg?: string | null;
  body?: BodyBlock[] | null;
};

type ScanPost = {
  id: number;
  name: string;
  slug?: string;
  backgroundImg?: string | null;
  /**
   * Thân trang chi tiết dự án.
   *
   * Bài viết từng chỉ là một tấm thẻ — một cái tên và một tấm ảnh — nên phép quét chỉ nhìn
   * `backgroundImg`. Từ khi `/du-an/<…>` có trang chi tiết, mỗi bài mang theo cả một mảng khối, và
   * đó mới là nơi **phần lớn** đường dẫn ảnh của cả kho nằm. Bỏ nó ra ngoài thì một ảnh bị xoá chỉ
   * còn được nhắc tới từ một trang dự án sẽ lọt qua đúng cái lưới dựng ra để bắt nó.
   */
  body?: BodyBlock[] | null;
};

type ScanDraft = { status?: string; body?: BodyBlock[] | null };

/** Chỉ những trường của một bài blog có thể trỏ tới một tệp ảnh. */
type ScanBlogPost = {
  id: number;
  title: string;
  slug: string;
  thumbnail?: string | null;
  content?: string | null;
  seo?: { ogImage?: string | null } | null;
};

type ScanButton = { id?: string; title?: string; icon?: string | null };

export type OrphanInput = {
  categories: ScanCategory[];
  posts: ScanPost[];
  /** `drafts.json`. Bản nháp chưa ra trang thật, nhưng nó là thứ sắp được xuất bản. */
  drafts?: Record<string, ScanDraft> | null;
  floatingButtons?: ScanButton[] | null;
  /** Bài blog — quét ảnh đại diện, ảnh chia sẻ và ảnh nhúng trong thân bài. */
  blogPosts?: ScanBlogPost[] | null;
  /** Đường dẫn ảnh thật sự có trên đĩa: `/files/…` và `/assets/…`. */
  images: ReadonlySet<string>;
  /** Các chuỗi `"post-79"` / `"cat-9"` còn trỏ tới nội dung có thật. */
  refs: ReadonlySet<string>;
};

/**
 * Đường dẫn ảnh nhúng thẳng trong chuỗi.
 *
 * Vài khối mang HTML do CMS soạn, với `<img src="/files/…">` nằm gọn bên trong một chuỗi richtext.
 * Đi theo schema thôi thì không bao giờ nhìn thấy chúng — đúng cái bẫy mà `findMediaReferences` đã
 * gặp và né bằng cách khớp trên văn bản thô. Ở đây cũng vậy: bắt bằng biểu thức trên nguyên chuỗi
 * nên không phụ thuộc vào việc đường dẫn nằm trong `src`, trong `href` hay trong `url(...)` của CSS.
 */
const EMBEDDED_IMAGE = /\/(?:files|assets)\/[A-Za-z0-9._\-/%]+\.(?:jpe?g|png|webp|gif|svg|ico|avif)/gi;

/**
 * Bỏ query và fragment trước khi đối chiếu với danh sách tệp.
 *
 * So khớp **phân biệt hoa thường**, và đó là chủ đích: máy chủ Render chạy Linux nên `/files/Anh.webp`
 * và `/files/anh.webp` là hai tệp khác nhau ở đó, dù trên máy Windows của người sửa thì cả hai đều
 * mở được. Báo lệch hoa thường ở đây chính là báo trước một ảnh vỡ trên trang thật.
 */
function normalizeImagePath(value: string): string {
  return value.trim().split("?")[0].split("#")[0];
}

/** Chỉ xét đường dẫn nội bộ; ảnh ngoài (http…) không thuộc phạm vi kiểm tra này. */
function isLocalImagePath(value: string): boolean {
  return value.startsWith("/files/") || value.startsWith("/assets/");
}

/**
 * Ba không gian id mà một `itemPicker` có thể trỏ tới, đúng bằng ba nhánh của `resolveItems`.
 *
 * Chúng **độc lập** với nhau: `posts.json`, `categories.json` và `blog-posts.json` đánh số riêng,
 * nên `post-1` và `blog-1` là hai thứ khác nhau. Danh sách này phải khớp với `resolveItems` — thêm
 * một nhánh ở đó mà quên ở đây thì phép quét sẽ coi tiền tố mới là văn bản thường và không bao giờ
 * báo khi nó trỏ hỏng.
 */
const REF_PREFIXES = ["post-", "cat-", "blog-"] as const;

const REF_LABELS: Record<(typeof REF_PREFIXES)[number], string> = {
  "post-": "Bài viết",
  "cat-": "Trang",
  "blog-": "Bài blog",
};

class Scanner {
  readonly issues: OrphanIssue[] = [];
  readonly references: ReferenceUse[] = [];
  readonly counts: OrphanCounts = {
    pages: 0,
    drafts: 0,
    blocks: 0,
    posts: 0,
    blogPosts: 0,
    references: 0,
    images: 0,
  };

  // Khai báo rồi gán trong constructor, không viết gọn thành tham số có `private`: `scripts/` nạp
  // file này bằng khả năng bóc kiểu của Node, và bóc kiểu thuần không dựng được parameter property.
  private readonly input: OrphanInput;

  constructor(input: OrphanInput) {
    this.input = input;
  }

  private add(issue: OrphanIssue): void {
    this.issues.push(issue);
  }

  /** Một đường dẫn ảnh: đếm, rồi báo nếu tệp không còn. */
  private checkImage(
    value: unknown,
    at: Omit<OrphanIssue, "kind" | "value" | "message">,
    embedded = false,
  ): void {
    if (typeof value !== "string") return;
    const path = normalizeImagePath(value);
    if (!path || !isLocalImagePath(path)) return;

    this.counts.images += 1;
    if (this.input.images.has(path)) return;

    this.add({
      ...at,
      kind: "image",
      value: path,
      message: embedded
        ? "Ảnh nhúng trong nội dung không còn tệp tương ứng — trang thật sẽ hiện ảnh vỡ."
        : "Tệp ảnh không còn trong thư viện — trang thật sẽ hiện ảnh vỡ.",
    });
  }

  /** Ảnh nằm lẫn trong một chuỗi văn bản hoặc HTML. */
  private checkEmbedded(
    value: unknown,
    at: Omit<OrphanIssue, "kind" | "value" | "message">,
  ): void {
    if (typeof value !== "string" || !value) return;
    for (const match of value.matchAll(EMBEDDED_IMAGE)) {
      this.checkImage(match[0], at, true);
    }
  }

  private checkRef(
    value: unknown,
    at: Omit<OrphanIssue, "kind" | "value" | "message">,
  ): void {
    // `resolveItems` cho phép mảng đối tượng đi thẳng qua; chỉ chuỗi id mới có gì để tra.
    if (typeof value !== "string") return;
    if (!REF_PREFIXES.some((prefix) => value.startsWith(prefix))) return;

    this.counts.references += 1;
    // Ghi lại trước khi xét còn sống hay không: câu hỏi "ai đang trỏ tới bài này" không quan tâm.
    if (at.block !== null && at.blockName !== null) {
      this.references.push({
        ref: value,
        scope: at.scope,
        where: at.where,
        slug: at.slug,
        block: at.block,
        blockName: at.blockName,
        field: at.field,
      });
    }
    if (this.input.refs.has(value)) return;

    const what = REF_LABELS[REF_PREFIXES.find((prefix) => value.startsWith(prefix))!];
    this.add({
      ...at,
      kind: "ref",
      value,
      message: `${what} "${value}" không còn tồn tại — mục này sẽ biến mất khỏi trang mà không báo gì.`,
    });
  }

  /** Đi qua một nhóm field theo schema, đệ quy vào `objectList`. */
  private walkFields(
    fields: FieldSchema[],
    values: Record<string, unknown>,
    base: { scope: OrphanScope; where: string; slug: string; block: number; blockName: string },
    prefix = "",
  ): void {
    for (const field of fields) {
      const path = prefix ? `${prefix}.${field.key}` : field.key;
      const value = values?.[field.key];
      const at = { ...base, field: path };

      switch (field.type) {
        case "image":
          this.checkImage(value, at);
          break;

        case "text":
        case "richtext":
          // Cả `text` lẫn `richtext`: chi phí bằng không, và một đường dẫn ảnh lọt vào ô văn bản
          // vẫn là một ảnh sẽ vỡ.
          this.checkEmbedded(value, at);
          break;

        case "imageList":
          if (Array.isArray(value)) {
            value.forEach((item, index) => {
              const inner = (item as Record<string, unknown>)?.[field.itemKey];
              this.checkImage(inner, { ...base, field: `${path}.${index}.${field.itemKey}` });
            });
          }
          break;

        case "itemPicker":
          if (Array.isArray(value)) {
            value.forEach((entry, index) => {
              this.checkRef(entry, { ...base, field: `${path}.${index}` });
            });
          }
          break;

        case "objectList": {
          const children: [string, Record<string, unknown>][] = field.single
            ? value && typeof value === "object" && !Array.isArray(value)
              ? [[path, value as Record<string, unknown>]]
              : []
            : Array.isArray(value)
              ? value.flatMap((item, index): [string, Record<string, unknown>][] =>
                  item && typeof item === "object"
                    ? [[`${path}.${index}`, item as Record<string, unknown>]]
                    : [],
                )
              : [];
          for (const [childPath, childValues] of children) {
            this.walkFields(field.fields, childValues, base, childPath);
          }
          break;
        }

        default:
          break;
      }
    }
  }

  scanBody(
    body: BodyBlock[] | null | undefined,
    scope: OrphanScope,
    where: string,
    slug: string,
  ): void {
    if (!Array.isArray(body)) return;

    body.forEach((block, index) => {
      this.counts.blocks += 1;
      const schema = BLOCK_SCHEMAS[block?.name];

      if (!schema) {
        // `DynamicRenderer` trả `null` cho tên lạ: cả khối biến mất, không lỗi, không log.
        this.add({
          kind: "block",
          scope,
          where,
          slug,
          block: index,
          blockName: block?.name ?? null,
          field: "name",
          value: String(block?.name ?? ""),
          message: `Không có khối nào tên "${block?.name}" — khối này sẽ không hiện gì trên trang.`,
        });
        return;
      }

      this.walkFields(schema.fields, (block.props ?? {}) as Record<string, unknown>, {
        scope,
        where,
        slug,
        block: index,
        blockName: block.name,
      });
    });
  }

  run(): OrphanReport {
    const { categories, posts, drafts, floatingButtons } = this.input;

    for (const category of categories) {
      this.counts.pages += 1;
      const where = `Trang "${category.name}"`;

      this.checkImage(category.backgroundImg, {
        scope: "page",
        where,
        slug: category.slug,
        block: null,
        blockName: null,
        field: "backgroundImg",
      });

      this.scanBody(category.body, "page", where, category.slug);
    }

    // Bản nháp: chưa ra trang thật, nhưng nó là thứ sắp được bấm "Xuất bản". Bắt ở đây thì người
    // biên tập sửa trước khi xuất bản, thay vì bị 422 chặn lại giữa chừng mà không hiểu vì sao.
    for (const [slug, record] of Object.entries(drafts ?? {})) {
      if (record?.status !== "draft" || !Array.isArray(record.body)) continue;
      this.counts.drafts += 1;
      const name = categories.find((c) => c.slug === slug)?.name ?? slug;
      this.scanBody(record.body, "draft", `Nháp của trang "${name}"`, slug);
    }

    for (const post of posts) {
      this.counts.posts += 1;
      const where = `Bài viết "${post.name}" (#${post.id})`;
      this.checkImage(post.backgroundImg, {
        scope: "post",
        where,
        slug: "",
        block: null,
        blockName: null,
        field: "backgroundImg",
      });
      // Trang chi tiết dự án là một mảng khối y như trang danh mục, nên quét bằng đúng một hàm.
      if (Array.isArray(post.body)) this.scanBody(post.body, "post", where, post.slug ?? "");
    }

    for (const post of this.input.blogPosts ?? []) {
      this.counts.blogPosts += 1;
      const where = `Bài blog "${post.title || post.slug}"`;
      const at = {
        scope: "blog" as const,
        where,
        slug: post.slug,
        block: null,
        blockName: null,
        field: "thumbnail",
      };
      this.checkImage(post.thumbnail, at);
      this.checkImage(post.seo?.ogImage, { ...at, field: "seo.ogImage" });
      // Thân bài là HTML: ảnh nằm trong `<img src>` giữa chuỗi, không có field nào để đi theo.
      this.checkEmbedded(post.content, { ...at, field: "content" });
    }

    for (const button of floatingButtons ?? []) {
      this.checkImage(button.icon, {
        scope: "buttons",
        where: `Nút liên hệ nổi "${button.title ?? button.id ?? ""}"`,
        slug: "",
        block: null,
        blockName: null,
        field: "icon",
      });
    }

    return { issues: this.issues, counts: this.counts, references: this.references };
  }
}

export function scanOrphans(input: OrphanInput): OrphanReport {
  return new Scanner(input).run();
}

/**
 * Những chỗ đang trỏ tới một mục cụ thể — câu hỏi phải hỏi **trước** khi xoá nó.
 *
 * `resolveItems` bỏ qua id lạ trong im lặng, nên xoá một bài viết đang được trỏ tới không sinh lỗi
 * nào cả: thẻ đó chỉ đơn giản biến mất khỏi trang. Đây là hàm biến chuyện đó thành một câu cảnh
 * báo đọc được trước khi thao tác, thay vì một phát hiện sau này.
 */
export function referencesTo(report: OrphanReport, ref: string): ReferenceUse[] {
  return report.references.filter((use) => use.ref === ref);
}

/** Một dòng đọc được, cho log và cho báo cáo trên dòng lệnh. */
export function describeOrphan(issue: OrphanIssue): string {
  const at =
    issue.block === null
      ? `${issue.where} · ${issue.field}`
      : `${issue.where} · khối ${issue.block + 1} (${issue.blockName}) · ${issue.field}`;
  return `${at}: ${issue.message}`;
}
