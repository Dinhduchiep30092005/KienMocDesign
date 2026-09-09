/**
 * Sao lưu toàn bộ nội dung có thể bị `/admin` ghi đè.
 *
 * Chạy: `npm run backup`. Không cần máy chủ, không sửa gì trong repo.
 *
 * Vì sao vẫn cần, khi mọi lần ghi đều đã commit và push: git bảo vệ được thứ nó *biết*. Nó không
 * bảo vệ được `public/files` khỏi một lần xoá ảnh có `?force=1` — ảnh bị xoá thật khỏi đĩa, và nếu
 * nó là ảnh do admin tải lên sau lần deploy gần nhất thì trong lịch sử git chưa từng có nó. Nó cũng
 * không giúp gì trong đúng tình huống mà bản sao lưu này sinh ra để phòng: một lỗi ở tầng ghi làm
 * hỏng dữ liệu, và commit "sửa" chính là commit chứa dữ liệu hỏng.
 *
 * **Mặc định ghi ra ngoài repo** (`../kienmoc-backups/`). Để bản sao lưu bên trong cây làm việc là
 * đặt nó vào đúng tầm của những lệnh mà nó sinh ra để chống: `git clean -xdf` xoá thư mục bị ignore,
 * `git checkout` ghi đè file được theo dõi. Đổi chỗ bằng biến `BACKUP_DIR`.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** `2026-09-09T10-42-05` — sắp xếp theo tên là sắp xếp theo thời gian. */
const stamp = new Date().toISOString().replace(/\..+$/, "").replace(/:/g, "-");

const destRoot = process.env.BACKUP_DIR
  ? path.resolve(process.env.BACKUP_DIR)
  : path.resolve(root, "..", "kienmoc-backups");
const dest = path.join(destRoot, stamp);

/** Những thứ `/admin` ghi được, và do đó những thứ đáng chụp lại. */
const TARGETS = [
  { from: "src/data", to: "src/data", label: "dữ liệu JSON, bản nháp, lịch sử, nhật ký" },
  { from: "public/files", to: "public/files", label: "thư viện ảnh" },
];

function sizeOf(target) {
  let bytes = 0;
  let files = 0;
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else {
        bytes += statSync(full).size;
        files += 1;
      }
    }
  };
  walk(target);
  return { bytes, files };
}

const formatSize = (bytes) =>
  bytes >= 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + " MB" : Math.round(bytes / 1024) + " KB";

console.log(`Sao lưu vào: ${dest}\n`);
mkdirSync(dest, { recursive: true });

let totalBytes = 0;
let totalFiles = 0;

for (const target of TARGETS) {
  const source = path.join(root, target.from);
  if (!existsSync(source)) {
    console.log(`  – bỏ qua ${target.from} (không có)`);
    continue;
  }

  const { bytes, files } = sizeOf(source);
  totalBytes += bytes;
  totalFiles += files;

  // `.tmp` là file dở dang của các bước ghi nguyên tử; chép chúng sang bản sao lưu chỉ tạo nhiễu.
  cpSync(source, path.join(dest, target.to), {
    recursive: true,
    filter: (entry) => !entry.endsWith(".tmp"),
  });
  console.log(`  ✓ ${target.from} — ${files} tệp, ${formatSize(bytes)} (${target.label})`);
}

/**
 * Một tệp ghi rõ bản sao lưu này chụp lúc nào và ở commit nào.
 *
 * Không có nó thì sáu tháng sau, đứng trước ba thư mục có tên là dấu thời gian, không ai nói được
 * cái nào ứng với trạng thái nào của mã nguồn — mà đó chính là câu hỏi đầu tiên khi phải khôi phục.
 */
const git = (args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "(không đọc được)";
  }
};

writeFileSync(
  path.join(dest, "README.txt"),
  [
    "Bản sao lưu nội dung KienMocDesign",
    "",
    `Chụp lúc:      ${new Date().toISOString()}`,
    `Commit lúc đó: ${git(["rev-parse", "HEAD"])}`,
    `Nhánh:         ${git(["rev-parse", "--abbrev-ref", "HEAD"])}`,
    `Tổng cộng:     ${totalFiles} tệp, ${formatSize(totalBytes)}`,
    "",
    "Khôi phục: dừng máy chủ, rồi chép đè hai thư mục về đúng chỗ cũ trong repo:",
    "",
    "    src/data     ->  <repo>/src/data",
    "    public/files ->  <repo>/public/files",
    "",
    "Sau đó chạy `npm run check:orphans` để chắc chắn hai thư mục khớp nhau",
    "(ảnh nào nội dung trỏ tới thì ảnh đó phải có mặt), rồi mới khởi động lại.",
  ].join("\n"),
  "utf8",
);

console.log(`\nXong: ${totalFiles} tệp, ${formatSize(totalBytes)}.`);
console.log(`Cách khôi phục ghi trong ${path.join(dest, "README.txt")}.`);
