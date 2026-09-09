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
 * Dùng: `register(pathToFileURL(".../scripts/ts-imports.mjs"))` trước khi `await import(...)`.
 */
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (error) {
    if (specifier.startsWith(".") && !specifier.endsWith(".ts")) {
      return next(specifier + ".ts", context);
    }
    throw error;
  }
}
