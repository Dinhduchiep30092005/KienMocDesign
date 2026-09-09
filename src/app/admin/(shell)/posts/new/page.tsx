import { EditorAssetsProvider } from "@/app/admin/(shell)/pages/[slug]/editor-assets";
import { emptyBlogPost } from "@/lib/blog-schema";
import { nextBlogId, readBlogCategories, readBlogPosts } from "@/lib/blog-store";
import { listMedia } from "@/lib/media";

import BlogEditor from "../BlogEditor";

/**
 * Viết bài mới.
 *
 * Bài chưa tồn tại trên đĩa cho tới lần bấm Lưu đầu tiên — cố ý. Tạo sẵn một bản ghi rỗng ngay khi
 * mở màn hình sẽ để lại rác mỗi lần có người mở nhầm rồi đóng, và WordPress mất nhiều năm với đúng
 * vấn đề đó ("auto-draft"). Cái giá là tự lưu chưa chạy trước lần lưu đầu, và giao diện nói rõ điều
 * đó thay vì im lặng.
 *
 * Id được tính sẵn ở đây chỉ để trình sửa có một khoá ổn định cho React; máy chủ cấp lại id thật
 * lúc `POST`, nên hai tab mở cùng lúc không thể tạo ra hai bài trùng số.
 */
export default async function NewBlogPostScreen() {
  const [posts, categories, media] = await Promise.all([
    readBlogPosts(),
    readBlogCategories(),
    listMedia(),
  ]);

  return (
    <>
      <h1 className="adm-page-title">Viết bài mới</h1>
      <p className="adm-page-sub">
        Bài được lưu ở trạng thái nháp cho tới khi bấm Xuất bản. Tự lưu bắt đầu chạy sau lần lưu đầu
        tiên.
      </p>

      {/*
        Bọc `EditorAssetsProvider` để dùng lại `MediaPickerDialog` của trình sửa khối thay vì viết
        bộ chọn ảnh thứ hai. `catalogue` và `inheritedMapUrl` rỗng vì màn này không có `itemPicker`
        và không có khối bản đồ — provider là kênh dẫn thư viện ảnh, hai trường kia không liên quan.
      */}
      <EditorAssetsProvider
        media={media.map((item) => ({ name: item.name, url: item.url }))}
        catalogue={[]}
        inheritedMapUrl=""
      >
        <BlogEditor post={emptyBlogPost(nextBlogId(posts))} categories={categories} isNew />
      </EditorAssetsProvider>
    </>
  );
}
