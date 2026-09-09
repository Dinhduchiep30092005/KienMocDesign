import "server-only";

import { parseBody, type BodyParseResult } from "./block-zod";
import type { ValidationContext } from "./blockSchemas";
import { getContent } from "./content-store";
import { listMedia, listOriginalAssetImages } from "./media";

/**
 * Bối cảnh kiểm tra dựng từ trạng thái thật của máy chủ, và điểm vào duy nhất của phía ghi dữ liệu.
 *
 * Trình sửa cũng dựng một `ValidationContext` (từ props mà trang admin truyền xuống), nhưng đó là
 * ảnh chụp lúc mở màn hình. Người biên tập mở tab cả buổi, trong lúc đó có thể một bài viết bị xoá
 * ở tab khác — nên bối cảnh dùng để **chặn** phải đọc lại từ đĩa ngay lúc lưu, không phải nhận từ
 * yêu cầu HTTP. Đó cũng là lý do hàm này ở đây chứ không nằm trong `block-zod.ts`: nó đọc file, còn
 * `block-zod.ts` phải giữ được tính thuần để script `scripts/` nạp thẳng.
 */
export async function validationContext(): Promise<ValidationContext> {
  const [media, assets, content] = await Promise.all([
    listMedia(),
    listOriginalAssetImages(),
    getContent(),
  ]);

  return {
    images: new Set([...media.map((item) => item.url), ...assets]),
    refs: new Set([
      ...content.posts.map((post) => `post-${post.id}`),
      ...content.categories.map((category) => `cat-${category.id}`),
    ]),
  };
}

/**
 * Kiểm tra `body[]` nhận từ trình sửa. Gọi hàm này **trước** mọi lần ghi file, không có ngoại lệ:
 * một `body[]` sai kiểu ghi được xuống `categories.json` là một trang công khai trắng.
 */
export async function validateBodyForSave(raw: unknown): Promise<BodyParseResult> {
  return parseBody(raw, await validationContext());
}
