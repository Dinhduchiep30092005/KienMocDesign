/**
 * Quét tham chiếu mồ côi trên dữ liệu thật, ngoài trình duyệt.
 *
 * Chạy: `npm run check:orphans` — **không** cần máy chủ, không ghi gì cả, chỉ đọc `src/data` và
 * `public`. Trả mã lỗi khác 0 khi tìm thấy vấn đề, nên dùng được như một cửa chắn trước khi deploy.
 *
 * Cùng phép quét mà `/admin/health` chạy: cả hai gọi `scanOrphans` trong `src/lib/orphan-scan.ts`.
 * Đó là lý do phép quét được viết thành hàm thuần — có một bản luật thì không có bản nào lệch.
 *
 * Script làm thêm một việc mà màn hình admin không làm được: **tự kiểm tra chính nó**. Phần cuối
 * dựng một bản dữ liệu bịa ra — một trang trỏ tới bài viết đã xoá, một ảnh không tồn tại, một tên
 * khối lạ — rồi đòi phép quét phải tìm ra đúng ba thứ đó. Không có phần này thì một phép quét hỏng
 * và một dữ liệu sạch cho ra cùng một dòng "Không có vấn đề nào", và dòng đó là dòng đáng tin nhất
 * trong cả bản báo cáo.
 */

import { readFileSync, readdirSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));
const readOr = (file, fallback) => {
  try {
    return read(file);
  } catch {
    return fallback;
  }
};

// `orphan-scan.ts` import `./blockSchemas` không có đuôi, đúng luật TypeScript — hook này dịch lại
// cho ESM. Xem `scripts/ts-imports.mjs`.
register(pathToFileURL(path.join(root, "scripts/ts-imports.mjs")));

const { scanOrphans, describeOrphan } = await import(
  pathToFileURL(path.join(root, "src/lib/orphan-scan.ts")).href
);

/* ---------------------------------------------------------------- ảnh có thật trên đĩa */

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "svg", "ico", "avif"]);

/**
 * Mọi ảnh dưới một thư mục của `public`, trả về dưới dạng đường dẫn URL.
 *
 * Đọc **đệ quy**, y như `listOriginalAssetImages()` phía máy chủ: hai icon của nút liên hệ nổi nằm
 * ở `public/assets/ui/`, nên một phép liệt kê chỉ tầng ngoài sẽ báo mất đúng những icon mà site
 * đang hiển thị — báo động giả, loại làm người ta thôi đọc báo cáo.
 */
function imagesUnder(folder) {
  const base = path.join(root, "public", folder);
  let entries;
  try {
    entries = readdirSync(base, { withFileTypes: true, recursive: true });
  } catch {
    return [];
  }
  return entries
    .filter((entry) => entry.isFile())
    .filter((entry) => IMAGE_EXTENSIONS.has(path.extname(entry.name).slice(1).toLowerCase()))
    .map((entry) => {
      const rel = path.relative(
        path.join(root, "public"),
        path.join(entry.parentPath, entry.name),
      );
      return "/" + rel.split(path.sep).join("/");
    });
}

/* ---------------------------------------------------------------- quét dữ liệu thật */

const categories = read("src/data/categories.json");
const posts = read("src/data/posts.json");
const drafts = readOr("src/data/drafts.json", {});
const floatingButtons = readOr("src/data/floating-buttons.json", []);
const blogPosts = readOr("src/data/blog-posts.json", []);

const input = {
  categories,
  posts,
  drafts,
  floatingButtons,
  blogPosts,
  images: new Set([...imagesUnder("files"), ...imagesUnder("assets")]),
  refs: new Set([
    ...posts.map((post) => "post-" + post.id),
    ...categories.map((category) => "cat-" + category.id),
    ...blogPosts.map((post) => "blog-" + post.id),
  ]),
};

const { issues, counts } = scanOrphans(input);

console.log(
  `Đã quét: ${counts.pages} trang · ${counts.drafts} bản nháp · ${counts.blocks} khối · ` +
    `${counts.posts} bài viết · ${counts.blogPosts} bài blog · ${counts.references} tham chiếu · ` +
    `${counts.images} đường dẫn ảnh.`,
);

if (issues.length === 0) {
  console.log("✓ Không có tham chiếu mồ côi nào.");
} else {
  console.error(`\n✗ ${issues.length} tham chiếu mồ côi:\n`);
  for (const issue of issues) console.error("  · " + describeOrphan(issue));
}

/* ---------------------------------------------------------------- tự kiểm tra phép quét */

let selfTestFailed = 0;
const expect = (condition, message) => {
  if (condition) {
    console.log("  ✓ " + message);
  } else {
    selfTestFailed += 1;
    console.error("  ✗ " + message);
  }
};

console.log("\nTự kiểm tra phép quét trên dữ liệu bịa ra:");
{
  const probe = scanOrphans({
    categories: [
      {
        id: 1,
        name: "Trang thử",
        slug: "trang-thu",
        backgroundImg: "/files/co-that.webp",
        body: [
          // Đúng cảnh mà tiêu chí nghiệm thu của Task 07 mô tả: một bài viết bị xoá trong khi
          // itemPicker của một trang vẫn trỏ tới nó.
          { name: "ListProject", props: { projects: ["post-1", "post-404"] } },
          { name: "BannerImageBase", props: { backgroundImg: "/files/da-bi-xoa.webp" } },
          { name: "KhoiKhongTonTai", props: {} },
        ],
      },
    ],
    posts: [{ id: 1, name: "Bài còn sống", backgroundImg: "/files/co-that.webp" }],
    drafts: {},
    floatingButtons: [],
    images: new Set(["/files/co-that.webp"]),
    refs: new Set(["post-1", "cat-1"]),
  });

  const kinds = probe.issues.map((issue) => `${issue.kind}:${issue.value}`);
  expect(probe.issues.length === 3, `tìm đúng 3 vấn đề, thấy ${probe.issues.length}: ${kinds.join(", ")}`);
  expect(kinds.includes("ref:post-404"), "bắt được bài viết đã xoá mà itemPicker còn trỏ tới");
  expect(kinds.includes("image:/files/da-bi-xoa.webp"), "bắt được ảnh không còn trên đĩa");
  expect(kinds.includes("block:KhoiKhongTonTai"), "bắt được tên khối không có thật");
  expect(
    !kinds.some((kind) => kind.includes("co-that.webp") || kind.includes("post-1")),
    "không báo nhầm ảnh và bài viết đang còn (không có false positive)",
  );
}

console.log("\nẢnh nhúng trong HTML do CMS soạn:");
{
  const probe = scanOrphans({
    categories: [
      {
        id: 1,
        name: "Trang thử",
        slug: "trang-thu",
        body: [
          {
            name: "ProjectSearch",
            props: { content: '<p>xem <img src="/files/nhung-mat.webp"> ở đây</p>' },
          },
        ],
      },
    ],
    posts: [],
    drafts: {},
    floatingButtons: [],
    images: new Set(),
    refs: new Set(),
  });
  expect(
    probe.issues.some((issue) => issue.value === "/files/nhung-mat.webp"),
    "bắt được ảnh nằm trong chuỗi HTML, thứ mà đi theo schema thôi sẽ không nhìn thấy",
  );
}

process.exit(issues.length === 0 && selfTestFailed === 0 ? 0 : 1);
