import { getCategories } from "@/lib/content-store";
import { flattenMenu } from "@/lib/menu-tree";

import MenuEditor from "./MenuEditor";

/**
 * Màn hình Menu.
 *
 * Danh sách phẳng được dựng ở đây bằng `flattenMenu`, chứ không phải trong trình sửa: đó là cùng
 * một hàm mà endpoint ghi dùng để hiểu dữ liệu, nên thứ hiện ra và thứ được kiểm không thể lệch
 * nhau. Trình sửa chỉ nhận một mảng đã sẵn sàng và lo phần kéo-thả.
 *
 * `body` của từng category không được truyền xuống — màn hình này chỉ động tới `parentId`,
 * `sortOrder` và `align`, còn `body` là toàn bộ nội dung trang và sẽ là phần nặng nhất của payload
 * mà không ai đọc.
 */
export default async function AdminMenuScreen() {
  const categories = await getCategories();

  const info = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    backgroundImg: category.backgroundImg,
    isDisplay: category.isDisplay,
  }));

  const alignById = new Map(categories.map((category) => [category.id, category.align]));
  const initialRows = flattenMenu(categories).map((node) => ({
    ...node,
    align: alignById.get(node.id),
  }));

  return <MenuEditor categories={info} initialRows={initialRows} />;
}
