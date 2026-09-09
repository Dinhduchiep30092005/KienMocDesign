/**
 * Hook `resolve` cho phép các script trong thư mục này nạp thẳng file TypeScript của dự án.
 *
 * Node 24 bóc kiểu được, nhưng vẫn theo đúng luật của ESM: `import "./blockSchemas"` không có đuôi
 * là một đường dẫn không tồn tại. Mã nguồn dự án thì viết theo luật của TypeScript, nơi đuôi bị bỏ
 * đi — và không thể đổi cách viết đó chỉ vì mấy script này: thêm `.ts` vào import sẽ làm chính
 * `tsc` báo lỗi (`allowImportingTsExtensions`).
 *
 * Nên chỗ nhượng bộ đặt ở đây: thử đúng như ESM trước, và chỉ khi không tìm thấy thì thử lại với
 * `.ts`. Không có bước biên dịch, không có bản sao mã nguồn nào để lệch khỏi bản thật.
 *
 * Hook cũng dịch alias `@/…` thành `<gốc repo>/src/…`, đúng như `paths` trong `tsconfig.json`.
 * Không có nó thì mọi file import theo alias — `menu.ts` của header chẳng hạn — không nạp được, và
 * script sẽ phải viết lại logic thay vì kiểm chính thứ site đang chạy.
 *
 * Dùng: `register(pathToFileURL(".../scripts/ts-imports.mjs"))` trước khi `await import(...)`.
 */
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const target = pathToFileURL(path.join(SRC, specifier.slice(2))).href;
    try {
      return await next(target, context);
    } catch {
      return next(target + ".ts", context);
    }
  }

  try {
    return await next(specifier, context);
  } catch (error) {
    if (specifier.startsWith(".") && !specifier.endsWith(".ts")) {
      return next(specifier + ".ts", context);
    }
    throw error;
  }
}
