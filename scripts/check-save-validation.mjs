/**
 * Kiểm tra hàng rào ghi dữ liệu của Task 05 — `src/lib/block-zod.ts`.
 *
 * Chạy: `node scripts/check-save-validation.mjs` (hoặc `npm run check:save`)
 *
 * Ba nhóm kiểm tra, và nhóm đầu là nhóm quan trọng nhất:
 *
 * 1. **Nội dung đang chạy phải lưu lại được, không suy suyển một khoá nào.** Toàn bộ `body[]` của
 *    17 trang đi qua `parseBody`, và kết quả phải khớp **từng byte** với đầu vào sau khi
 *    `JSON.stringify`. Đây là phép bắt lỗi "schema nghiêm quá" (một ràng buộc đặt bằng cảm tính
 *    khoá luôn trang đang chạy) lẫn lỗi "schema bỏ khoá" (`fontSizeTitle`, `childName` biến mất
 *    ngay lần lưu đầu tiên) — cả hai đều chỉ lộ ra khi có người bấm Lưu trên trang thật.
 * 2. **Dữ liệu sai phải bị chặn**, đúng những trường hợp `05-save-validate-git-publish.md` nêu:
 *    thiếu field bắt buộc, `itemPicker` trỏ tới id đã xoá, sai kiểu, tên khối không tồn tại.
 * 3. **Ràng buộc phải quy đúng chỗ**: lỗi trả về phải nói được khối nào, field nào.
 *
 * Nạp thẳng file TypeScript như `check-block-schemas.mjs`, nên không có bản sao schema thứ hai.
 */

import { readFileSync, readdirSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));

// `block-zod.ts` import `./blockSchemas` không đuôi, như mọi file TypeScript khác trong dự án.
register(pathToFileURL(path.join(root, "scripts/ts-imports.mjs")));

const { parseBody, describeIssue } = await import(
  pathToFileURL(path.join(root, "src/lib/block-zod.ts")).href
);

const categories = read("src/data/categories.json");
const posts = read("src/data/posts.json");

/** Đúng bối cảnh mà `body-validate.ts` dựng ở máy chủ: ảnh có thật, mục còn tồn tại. */
const context = {
  images: new Set([
    ...readdirSync(path.join(root, "public/files")).map((name) => "/files/" + name),
    ...readdirSync(path.join(root, "public/assets")).map((name) => "/assets/" + name),
  ]),
  refs: new Set([
    ...posts.map((post) => "post-" + post.id),
    ...categories.map((category) => "cat-" + category.id),
  ]),
};

let failed = 0;

function fail(message) {
  failed += 1;
  console.error("✗ " + message);
}

function ok(message) {
  console.log("✓ " + message);
}

/* ---------------------------------------------------------------- 1. nội dung thật */

/**
 * Trang danh mục **và** trang chi tiết dự án — cả hai đều là một mảng khối đi qua cùng `parseBody`.
 *
 * Bỏ `posts.json` ra ngoài phép kiểm này từng để lọt đúng hai lỗi mà nó sinh ra để bắt: thân trang
 * dự án nhập về còn mang khoá `metaProps` của CMS (`categories.json` không có), và một trang có
 * `NewsFeature.items` chứa `null` mà tầng zod chưa nhận. Cả hai đều khiến một trang **đang chạy**
 * không lưu lại được từ trình sửa, và cả hai đều không cần máy chủ mới phát hiện ra.
 */
let pagesChecked = 0;
for (const category of [...categories, ...posts]) {
  const body = category.body ?? [];
  if (body.length === 0) continue;
  pagesChecked += 1;

  const result = parseBody(body, context);
  if (!result.ok) {
    fail(
      `Trang "${category.slug}" đang chạy nhưng không lưu lại được:\n    ` +
        result.issues.map(describeIssue).join("\n    "),
    );
    continue;
  }

  // Round-trip: mọi khoá phải còn nguyên, kể cả khoá không có field nào mô tả.
  if (JSON.stringify(result.body) !== JSON.stringify(body)) {
    fail(`Trang "${category.slug}": dữ liệu bị đổi khi đi qua schema (mất khoá hoặc đổi kiểu)`);
  }
}
if (pagesChecked > 0) {
  ok(`${pagesChecked} trang nội dung thật (${categories.length} danh mục + ${posts.length} dự án) đi qua schema và giữ nguyên từng khoá`);
}

/* ---------------------------------------------------------------- 2. dữ liệu sai */

/** Một khối thật để làm nền, lấy từ chính dữ liệu đang chạy. */
function sampleBlock(name) {
  for (const category of categories) {
    for (const block of category.body ?? []) {
      if (block.name === name) return structuredClone(block);
    }
  }
  throw new Error(`Không tìm thấy khối mẫu tên ${name} trong dữ liệu`);
}

/** Kỳ vọng bị chặn, và câu báo lỗi phải nhắc tới `field` mong đợi. */
function expectRejected(label, body, expectedField) {
  const result = parseBody(body, context);
  if (result.ok) {
    fail(`${label}: lẽ ra phải bị chặn nhưng lại lọt qua`);
    return;
  }
  if (expectedField && !result.issues.some((issue) => issue.field === expectedField)) {
    fail(
      `${label}: bị chặn nhưng không quy về field "${expectedField}" — ` +
        result.issues.map(describeIssue).join(" | "),
    );
    return;
  }
  ok(`${label} → ${result.issues.map(describeIssue).join(" | ")}`);
}

function expectAccepted(label, body) {
  const result = parseBody(body, context);
  if (result.ok) ok(label);
  else fail(`${label}: lẽ ra phải được chấp nhận — ${result.issues.map(describeIssue).join(" | ")}`);
}

// Thiếu field bắt buộc.
{
  const block = sampleBlock("BannerOverlay");
  delete block.props.title;
  expectRejected("Thiếu field bắt buộc (BannerOverlay.title)", [block], "title");
}

// `itemPicker` trỏ tới bài viết đã bị xoá — đúng phép thử mà tài liệu Task 05 yêu cầu.
{
  const block = sampleBlock("ListProject");
  block.props.projects = [...(block.props.projects ?? []), "post-999999"];
  expectRejected("itemPicker trỏ tới id không tồn tại", [block], "projects");
}

// Ảnh không còn trong thư viện.
{
  const block = sampleBlock("BannerOverlay");
  block.props.image = "/files/khong-ton-tai-9f8e7d.webp";
  expectRejected("Ảnh không còn trong thư viện", [block], "image");
}

// Sai kiểu: `perPage` của ListProject là chuỗi trong dữ liệu gốc, không phải số.
{
  const block = sampleBlock("ListProject");
  block.props.perPage = 12;
  expectRejected("Sai kiểu emit (ListProject.perPage phải là chuỗi)", [block], "perPage");
}

// Tên khối không có schema — không có component nào render được nó.
expectRejected("Tên khối không tồn tại", [{ name: "KhoiKhongCoThat", props: {} }], "name");

// Khoá lạ ở tầng vỏ khối (không phải trong `props`).
expectRejected("Khoá lạ trên vỏ khối", [{ name: "MapSection", props: {}, script: "x" }], null);

// Khoá lạ trong `props` — đây là phép thử của lỗ hổng mà `looseObject` từng để mở: một client tự
// viết ghi thẳng `className` xuống file thì bản clone pixel-perfect mất ràng buộc quan trọng nhất.
{
  const block = sampleBlock("IntroSection");
  block.props.className = "text-red-500";
  expectRejected("Client gửi khoá lạ trong props (className)", [block], null);
}

// Khoá đóng băng chỉ được phép ở đúng block khai báo nó, không phải ở mọi block.
{
  const block = sampleBlock("MapSection");
  block.props.fontSizeTitle = "32px";
  expectRejected("Khoá đóng băng của block khác", [block], null);
}

// Cùng luật đó áp dụng cho từng mục trong danh sách, không chỉ tầng ngoài cùng.
{
  const block = sampleBlock("TeamArchitect");
  block.props.teams[0].style = "color:red";
  expectRejected("Khoá lạ bên trong một mục của objectList", [block], null);
}

// Nội dung richtext mang thẻ script.
{
  const block = sampleBlock("BannerImageBase");
  block.props.descriptionImage = '<p>xin chào<script>alert(1)</script></p>';
  expectRejected("Richtext chứa thẻ script", [block], "descriptionImage");
}

// Không phải mảng.
expectRejected("body không phải mảng", { name: "MapSection" }, null);

/* ---------------------------------------------------------------- 3. thứ phải được chấp nhận */

// Khoá CMS không có field mô tả phải sống sót, không bị coi là lỗi.
{
  const block = sampleBlock("IntroSection");
  block.props.fontSizeTitle = "32px";
  const result = parseBody([block], context);
  if (!result.ok) {
    fail("Khoá không có field (fontSizeTitle) bị chặn oan");
  } else if (result.body[0].props.fontSizeTitle !== "32px") {
    fail("Khoá không có field (fontSizeTitle) bị xoá khi đi qua schema");
  } else {
    ok("Khoá CMS không có field mô tả được giữ nguyên");
  }
}

// Khối bị ẩn vẫn hợp lệ.
{
  const block = sampleBlock("MapSection");
  expectAccepted("Khối bị ẩn (hidden: true)", [{ ...block, hidden: true }]);
}

// Trang rỗng là hợp lệ: một trang mới chưa có khối nào.
expectAccepted("body rỗng", []);

/* ---------------------------------------------------------------- kết luận */

if (failed > 0) {
  console.error(`\n${failed} phép kiểm tra thất bại.`);
  process.exit(1);
}
console.log("\nHàng rào ghi dữ liệu hoạt động đúng.");
