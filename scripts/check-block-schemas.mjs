/**
 * Đối chiếu `src/lib/blockSchemas.ts` với dữ liệu thật trong `src/data/categories.json`.
 *
 * Chạy: `node scripts/check-block-schemas.mjs`
 *
 * Báo lỗi khi:
 *  - một block trong dữ liệu không có schema (trình sửa sẽ không hiện được form cho nó);
 *  - một prop trong dữ liệu không có field tương ứng và cũng không nằm trong `passthrough`
 *    (biên tập viên sửa block đó sẽ vô tình làm mất prop);
 *  - một field con của `objectList`/`imageList` thiếu so với dữ liệu.
 *
 * Đây là cách kiểm chứng lại bảng kiểm kê ở `docs/design-page-admin/03-block-field-inventory.md`
 * mỗi khi nội dung CMS đổi, thay vì đọc bằng mắt 1200 dòng JSON.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Đọc schema từ TypeScript mà không cần trình biên dịch: chỉ cần các khoá `key:` và `type:`, nên
 * lấy bằng biểu thức chính quy trên đúng khối của từng block là đủ và không thêm phụ thuộc nào.
 */
function loadSchemas() {
  const source = readFileSync(path.join(root, "src/lib/blockSchemas.ts"), "utf8");

  const start = source.indexOf("export const BLOCK_SCHEMAS");
  const end = source.indexOf("export const BLOCK_NAMES");
  const body = source.slice(start, end);

  // Các field dùng chung được khai báo ngoài, phải gắn lại vào block nào tham chiếu tới chúng.
  const buttonKeys = ["name", "slug"];

  const blocks = {};
  const blockPattern = /^ {2}(\w+): \{$/gm;
  const marks = [...body.matchAll(blockPattern)];

  marks.forEach((mark, index) => {
    const name = mark[1];
    const chunk = body.slice(mark.index, index + 1 < marks.length ? marks[index + 1].index : body.length);

    const keys = [...chunk.matchAll(/key: "([^"]+)"/g)].map((m) => m[1]);
    const passthrough = [...chunk.matchAll(/passthrough: \[([^\]]*)\]/g)]
      .flatMap((m) => [...m[1].matchAll(/"([^"]+)"|(\w+)/g)])
      .map((m) => m[1] ?? m[2])
      .map((v) => (v === "CHILD_NAME" ? "childName" : v));

    if (/fields: BUTTON_FIELDS/.test(chunk)) keys.push(...buttonKeys);
    if (/itemKey: "([^"]+)"/.test(chunk)) keys.push(chunk.match(/itemKey: "([^"]+)"/)[1]);

    blocks[name] = { keys: new Set(keys), passthrough: new Set(passthrough) };
  });

  return blocks;
}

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

const schemas = loadSchemas();
const categories = JSON.parse(readFileSync(path.join(root, "src/data/categories.json"), "utf8"));

const problems = [];
const seen = new Set();

for (const category of categories) {
  for (const block of category.body ?? []) {
    seen.add(block.name);
    const schema = schemas[block.name];
    if (!schema) {
      problems.push(`${category.slug}: block "${block.name}" chưa có schema`);
      continue;
    }

    const used = new Set();
    for (const [key, value] of Object.entries(block.props ?? {})) {
      used.add(key);
      // `__key` là nội dung của childName, không phải một prop cần schema.
      collectKeys(value, used);
    }
    used.delete("__key");

    for (const key of used) {
      if (!schema.keys.has(key) && !schema.passthrough.has(key)) {
        problems.push(`${category.slug} · ${block.name}: prop "${key}" không có trong schema`);
      }
    }
  }
}

const unused = Object.keys(schemas).filter((name) => !seen.has(name));

console.log(`Đã kiểm tra ${Object.keys(schemas).length} schema trên ${categories.length} trang.`);
if (unused.length) {
  console.log(`Schema chưa dùng trong dữ liệu hiện tại: ${unused.join(", ")}`);
}

if (problems.length) {
  console.error(`\n${problems.length} vấn đề:`);
  for (const problem of [...new Set(problems)]) console.error("  - " + problem);
  process.exit(1);
}

console.log("Không có prop nào thiếu schema.");
