/**
 * Đối chiếu `src/lib/blockSchemas.ts` với dữ liệu thật trong `src/data/categories.json` **và**
 * trong `src/data/posts.json`.
 *
 * Trang chi tiết dự án dùng đúng cơ chế khối như trang danh mục, nên bỏ `posts.json` ra ngoài phép
 * kiểm này sẽ để 77 trang có khối mà không ai đối chiếu — đúng khoảng trống mà script này sinh ra
 * để lấp.
 *
 * Chạy: `node scripts/check-block-schemas.mjs`
 *
 * Hai phép kiểm tra, và phép thứ hai mới là phép đáng giá:
 *
 * 1. **Phủ sóng** — mọi block trong dữ liệu phải có schema, và mọi prop phải có field tương ứng
 *    hoặc nằm trong `passthrough`. Thiếu một field nghĩa là biên tập viên sửa khối đó sẽ vô tình
 *    làm mất prop.
 * 2. **Ràng buộc** — chạy chính `validateBlock` lên toàn bộ nội dung đang chạy trên trang thật.
 *    Nội dung thật là bằng chứng sống rằng bản gốc chấp nhận nó, nên **một lỗi ở đây gần như luôn
 *    là ràng buộc trong schema sai, không phải nội dung sai**. Đây là cách bắt được kiểu ràng buộc
 *    đặt bằng cảm tính (vd "slider cần tối thiểu 3 slide" trong khi Swiper đòi 5).
 *
 * Script import thẳng file TypeScript nhờ khả năng bóc kiểu sẵn có của Node 24 — không có bước
 * biên dịch nào, nên không có bản sao schema thứ hai để lệch khỏi bản thật.
 */

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));

const { BLOCK_SCHEMAS, validateBlock } = await import(
  pathToFileURL(path.join(root, "src/lib/blockSchemas.ts")).href
);

const categories = read("src/data/categories.json");
const posts = read("src/data/posts.json");

/** Bối cảnh giống hệt cái trình sửa dựng: ảnh có thật, và các mục còn tồn tại. */
const images = new Set([
  ...readdirSync(path.join(root, "public/files")).map((name) => "/files/" + name),
  ...readdirSync(path.join(root, "public/assets")).map((name) => "/assets/" + name),
]);
let blogPosts = [];
try {
  blogPosts = read("src/data/blog-posts.json");
} catch {
  // Chưa có blog thì không có gì để thêm vào; phần còn lại của phép kiểm vẫn chạy.
}
const refs = new Set([
  ...posts.map((post) => "post-" + post.id),
  ...categories.map((category) => "cat-" + category.id),
  ...blogPosts.map((post) => "blog-" + post.id),
]);
const context = { images, refs };

/** Mọi khoá xuất hiện ở bất kỳ tầng nào của một giá trị prop. */
function collectKeys(value, into) {
  if (Array.isArray(value)) {
    for (const entry of value) collectKeys(entry, into);
  } else if (value && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) {
      into.add(key);
      collectKeys(inner, into);
    }
  }
}

/** Mọi khoá schema mô tả, kể cả khoá của field con trong danh sách. */
function schemaKeys(fields, into = new Set()) {
  for (const field of fields) {
    into.add(field.key);
    if (field.itemKey) into.add(field.itemKey);
    if (field.fields) schemaKeys(field.fields, into);
  }
  return into;
}

const missing = [];
const failures = [];
const advisories = [];
const seen = new Set();

/** Trang danh mục và trang chi tiết dự án đều là một mảng khối — kiểm cả hai bằng cùng một vòng. */
const pages = [...categories, ...posts];

for (const page of pages) {
  for (const [index, block] of (page.body ?? []).entries()) {
    seen.add(block.name);
    const schema = BLOCK_SCHEMAS[block.name];
    const where = `${page.slug} · khối ${index + 1} (${block.name})`;

    if (!schema) {
      missing.push(`${where}: chưa có schema`);
      continue;
    }

    const used = new Set();
    for (const [key, value] of Object.entries(block.props ?? {})) {
      used.add(key);
      collectKeys(value, used);
    }
    // `__key` là nội dung bên trong childName, không phải một prop cần schema.
    used.delete("__key");

    const known = schemaKeys(schema.fields);
    const allowed = new Set(schema.passthrough ?? []);
    for (const key of used) {
      if (!known.has(key) && !allowed.has(key)) {
        missing.push(`${where}: prop "${key}" không có trong schema`);
      }
    }

    const { errors, warnings } = validateBlock(block.name, block.props ?? {}, context);
    for (const [field, message] of Object.entries(errors)) {
      failures.push(`${where} · ${field}: ${message}`);
    }
    for (const [field, message] of Object.entries(warnings)) {
      advisories.push(`${where} · ${field}: ${message}`);
    }
  }
}

const unused = Object.keys(BLOCK_SCHEMAS).filter((name) => !seen.has(name));

console.log(
  `Đã kiểm tra ${Object.keys(BLOCK_SCHEMAS).length} schema trên ${pages.length} trang ` +
    `(${categories.length} danh mục + ${posts.length} dự án) ` +
    `(${images.size} ảnh, ${refs.size} mục nội dung).`,
);
if (unused.length) console.log(`Schema chưa dùng trong dữ liệu hiện tại: ${unused.join(", ")}`);

if (advisories.length) {
  console.log(`\n${advisories.length} cảnh báo (không chặn lưu):`);
  for (const line of advisories) console.log("  · " + line);
}

const problems = [...missing, ...failures];
if (problems.length) {
  console.error(`\n${problems.length} vấn đề:`);
  for (const line of [...new Set(problems)]) console.error("  - " + line);
  console.error(
    "\nNội dung thật đang chạy trên trang mà báo lỗi thì nhiều khả năng ràng buộc trong " +
      "blockSchemas.ts sai, không phải nội dung sai.",
  );
  process.exit(1);
}

console.log("\nKhông có prop nào thiếu schema, và toàn bộ nội dung thật vượt qua validate.");
