import "server-only";

import { readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";

import { isPublicPost, sortByNewest } from "./blog-schema";
import { bodyExcerpt } from "./content";
import { BLOG_BASE, type BlogCategory, type BlogPost } from "./blog-types";
import type {
  Category,
  ClientContent,
  ContactInfo,
  ContentSnapshot,
  FloatingButton,
  FooterContent,
  Post,
} from "./types";

/**
 * Runtime access to the CMS snapshot that used to be `import`ed straight from `src/data/*.json`.
 *
 * The static imports were inlined into the build, so an edit only showed up after `next build`.
 * These readers hit the filesystem on demand instead, which is what lets `/admin` write a JSON file
 * and have the change appear on the public site after a `revalidatePath` — no rebuild.
 *
 * Public routes stay statically prerendered: `fs` reads are not `fetch`, so Next still renders them
 * at build time and serves the cached HTML until something revalidates the path.
 *
 * Every path here is built from a literal `<cwd>/src/data` prefix, and deliberately so. Turbopack
 * traces filesystem access statically; hand it a path it cannot resolve — a helper's return value,
 * a directory from an env var — and it stops tracing and copies the whole project into the server
 * output, `public/files` and its 93 MB included. Relocating the store (a mounted volume that a
 * redeploy cannot clobber) is one of the options Task 05 weighs; whichever it picks has to keep
 * this prefix analysable, or opt the reads out of tracing on purpose.
 */

export const CONTENT_FILES = {
  categories: "categories.json",
  posts: "posts.json",
  contact: "contact.json",
  floatingButtons: "floating-buttons.json",
  blogPosts: "blog-posts.json",
  blogCategories: "blog-categories.json",
  footer: "footer.json",
} as const;

export type ContentFile = keyof typeof CONTENT_FILES;

/** Where a content file lives on disk. For writers (Task 05); the readers below inline this. */
export function contentFilePath(file: ContentFile): string {
  return path.join(process.cwd(), "src", "data", CONTENT_FILES[file]);
}

const FILES = Object.keys(CONTENT_FILES) as ContentFile[];

/**
 * In-memory cache keyed on every content file's mtime+size. A stale entry is dropped the moment any
 * file changes on disk, so an out-of-band edit (git pull, a hand-edited JSON, an admin write) is
 * picked up without a restart, while repeated reads inside one render cost one `stat` per file.
 */
let cached: { stamp: string; snapshot: ContentSnapshot } | null = null;
let inflight: Promise<ContentSnapshot> | null = null;

// These repeat the `path.join` instead of calling `contentFilePath`: the tracer only inspects the
// expression passed to the fs call itself, so the prefix has to be literal at the call site.
function statFile(file: ContentFile) {
  return stat(path.join(process.cwd(), "src", "data", CONTENT_FILES[file]));
}

function readFileText(file: ContentFile) {
  return readFile(path.join(process.cwd(), "src", "data", CONTENT_FILES[file]), "utf8");
}

async function currentStamp(): Promise<string> {
  const stats = await Promise.all(FILES.map(statFile));
  return stats.map((s) => `${s.mtimeMs}:${s.size}`).join("|");
}

async function readJson<T>(file: ContentFile): Promise<T> {
  return JSON.parse(await readFileText(file)) as T;
}

async function load(): Promise<ContentSnapshot> {
  const [categories, posts, contact, floatingButtons, blogPosts, blogCategories, footer] =
    await Promise.all([
      readJson<Category[]>("categories"),
      readJson<Post[]>("posts"),
      readJson<{ data: ContactInfo[] }>("contact"),
      readJson<FloatingButton[]>("floatingButtons"),
      readJson<BlogPost[]>("blogPosts"),
      readJson<BlogCategory[]>("blogCategories"),
      readJson<FooterContent>("footer"),
    ]);
  return {
    categories,
    posts,
    contactInfo: contact.data,
    floatingButtons,
    blogPosts,
    blogCategories,
    footer,
  };
}

export async function getContent(): Promise<ContentSnapshot> {
  const stamp = await currentStamp();
  if (cached && cached.stamp === stamp) return cached.snapshot;

  // Collapse concurrent misses so a cold cache reads each file once, not once per caller.
  if (!inflight) {
    inflight = load()
      .then((snapshot) => {
        cached = { stamp, snapshot };
        return snapshot;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Drop the cache explicitly — used right after an admin write, before `revalidatePath`. */
export function invalidateContentCache(): void {
  cached = null;
}

export async function getCategories(): Promise<Category[]> {
  return (await getContent()).categories;
}

export async function getPosts(): Promise<Post[]> {
  return (await getContent()).posts;
}

export async function getContactInfo(): Promise<ContactInfo[]> {
  return (await getContent()).contactInfo;
}

export async function getFloatingButtons(): Promise<FloatingButton[]> {
  return (await getContent()).floatingButtons;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  return (await getContent()).blogPosts;
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  return (await getContent()).blogCategories;
}

export async function getFooter(): Promise<FooterContent> {
  return (await getContent()).footer;
}

/**
 * Tìm một bài trong `posts.json` theo slug **đầy đủ** (`"du-an/vinhomes-dcapitale"`), đúng cái
 * `getPostBySlug` của bản gốc nhận.
 *
 * Trả về `undefined` chứ không ném lỗi: trang chi tiết trả 404 cho slug lạ, giống bản gốc render
 * `ErrorNotFound` khi API không trả về bài nào.
 */
export async function findPost(slug: string): Promise<Post | undefined> {
  const posts = await getPosts();
  return posts.find((post) => post.slug === slug);
}

export async function findCategory(slug: string): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.slug === slug);
}

/** Port of the old `getCategory`: an unknown slug is a build-time mistake, so it still throws. */
export async function getCategory(slug: string): Promise<Category> {
  const found = await findCategory(slug);
  if (!found) throw new Error("Unknown category slug: " + slug);
  return found;
}

/**
 * The trimmed snapshot handed to `ContentProvider`. Category `body` arrays are dropped: they are
 * page content that only ever renders on the server, and they are most of `categories.json`.
 */
export async function getClientContent(): Promise<ClientContent> {
  const { categories, posts, contactInfo, floatingButtons, blogPosts, footer } = await getContent();
  const now = Date.now();
  return {
    // Picked field by field rather than spread-minus-`body`, so a field added to the CMS payload
    // later cannot silently start shipping to the browser.
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      slug: c.slug,
      backgroundImg: c.backgroundImg,
      isDisplay: c.isDisplay,
      align: c.align,
      sortOrder: c.sortOrder,
      parentId: c.parentId,
      excerpt: bodyExcerpt(c.body),
    })),
    posts: posts.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      backgroundImg: p.backgroundImg,
      // Đoạn trích được tính **ở đây**, không phải ở trình duyệt như bản gốc: `NewsFeature` chỉ cần
      // ba dòng chữ, còn `body` của 77 dự án là hơn nửa megabyte sẽ đi kèm mọi trang nếu gửi thô.
      excerpt: bodyExcerpt(p.body),
    })),
    contactInfo,
    // Gửi nguyên, không lọc trường như hai danh sách trên: mỗi nút chỉ có bốn trường và
    // `FloatingButtons` là component client cần đủ cả bốn.
    floatingButtons,
    // Lọc `isPublicPost` **ở đây**, trước khi dữ liệu rời máy chủ. Bài nháp và bài hẹn giờ chưa tới
    // hạn không có mặt trong payload, nên không component nào có thể vô tình hiện chúng — kể cả một
    // component viết sau này bởi người không biết là có trạng thái nháp.
    blogPosts: sortByNewest(blogPosts.filter((post) => isPublicPost(post, now))).map((post) => ({
      id: post.id,
      name: post.title,
      // Kèm sẵn tiền tố, vì `NewsList` dựng liên kết bằng `"/" + item.slug` — nó nhận thẻ, không
      // cần biết blog là gì.
      slug: `${BLOG_BASE}/${post.slug}`,
      backgroundImg: post.thumbnail,
    })),
    footer,
  };
}

/**
 * How each file is serialised back to disk.
 *
 * These reproduce the exact formatting of the CMS export: `categories.json` and `posts.json` use a
 * one-space indent with no trailing newline, `contact.json` is minified with one. Round-tripping a
 * file through the wrong style rewrites all 1200 lines of it, which buries a one-field edit in an
 * unreviewable diff and makes the git history from Task 05 useless. `floating-buttons.json` is ours
 * rather than a CMS export, so it follows git conventions instead.
 */
const SERIALIZE: Record<ContentFile, (data: unknown) => string> = {
  categories: (data) => JSON.stringify(data, null, 1),
  posts: (data) => JSON.stringify(data, null, 1),
  // Hai file của blog là file của dự án, không phải bản xuất CMS — theo quy ước git như
  // `floating-buttons.json`: một khoảng thụt, có ký tự xuống dòng cuối.
  blogPosts: (data) => JSON.stringify(data, null, 1) + "\n",
  blogCategories: (data) => JSON.stringify(data, null, 1) + "\n",
  // Cùng quy ước với hai file trên: file của dự án, không phải bản xuất CMS.
  footer: (data) => JSON.stringify(data, null, 1) + "\n",
  contact: (data) => JSON.stringify(data) + "\n",
  // File của admin, không phải bản xuất CMS — nên theo quy ước của git: một khoảng thụt như hai file
  // kia, kèm ký tự xuống dòng cuối.
  floatingButtons: (data) => JSON.stringify(data, null, 1) + "\n",
};

/**
 * Replaces one content file.
 *
 * Written to a sibling temp file and renamed over the target, because `rename` is atomic on the
 * same filesystem: a reader either sees the whole old file or the whole new one, never a truncated
 * one. Without that, a request landing mid-write gets a JSON parse error and the page 500s.
 */
export async function writeContentFile(file: ContentFile, data: unknown): Promise<void> {
  const name = CONTENT_FILES[file];
  const temp = path.join(process.cwd(), "src", "data", name + ".tmp");
  const target = path.join(process.cwd(), "src", "data", name);

  await writeFile(temp, SERIALIZE[file](data), "utf8");
  await rename(temp, target);

  // The mtime stamp would catch this on the next read anyway; dropping it here closes the window.
  invalidateContentCache();
}
