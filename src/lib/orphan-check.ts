import "server-only";

import { getContent } from "./content-store";
import { listMedia, listOriginalAssetImages } from "./media";
import { scanOrphans, type OrphanInput, type OrphanReport } from "./orphan-scan";
import { readDrafts } from "./page-store";

/**
 * `scanOrphans` với dữ liệu thật của máy chủ.
 *
 * Cùng lối tách như `body-validate.ts` bọc `block-zod.ts`: phép quét ở `orphan-scan.ts` là hàm
 * thuần nên script kiểm thử nạp thẳng và cho nó dữ liệu bịa ra được, còn file này — thứ đọc đĩa —
 * là điểm vào duy nhất của phía máy chủ.
 *
 * Danh sách ảnh dựng đúng như `validationContext()` dựng: thư viện `/files` **cộng** ảnh `/assets`
 * của bản gốc. Thiếu vế thứ hai thì ba icon SVG của khối "Lưới thế mạnh" và hai icon của nút nổi
 * bị báo là mất, trong khi chúng đang hiển thị bình thường — đúng loại báo động giả làm người ta
 * bỏ qua cả bản báo cáo.
 */
export async function checkOrphans(): Promise<OrphanReport & { at: string }> {
  const [content, media, assets, drafts] = await Promise.all([
    getContent(),
    listMedia(),
    listOriginalAssetImages(),
    readDrafts(),
  ]);

  const input: OrphanInput = {
    categories: content.categories,
    posts: content.posts,
    drafts,
    floatingButtons: content.floatingButtons,
    blogPosts: content.blogPosts,
    images: new Set([...media.map((item) => item.url), ...assets]),
    refs: new Set([
      ...content.posts.map((post) => `post-${post.id}`),
      ...content.categories.map((category) => `cat-${category.id}`),
      // **Mọi** bài blog, kể cả nháp và thùng rác. Ghim một bài rồi chuyển nó về nháp là chuyện
      // hợp lệ — khối sẽ tạm không hiện nó (`getClientContent` lọc), nhưng tham chiếu vẫn trỏ tới
      // một bài có thật, nên báo "không còn tồn tại" ở đây là báo sai.
      ...content.blogPosts.map((post) => `blog-${post.id}`),
    ]),
  };

  return { ...scanOrphans(input), at: new Date().toISOString() };
}
