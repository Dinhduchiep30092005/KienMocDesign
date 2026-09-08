import { getContent } from "@/lib/content-store";

import PostsTable, { type CategoryOption } from "./PostsTable";

/**
 * Posts are cards, not documents: the list blocks on the public pages read `name`, `slug` and
 * `backgroundImg` off them and nothing more, which is exactly what Quick Edit offers.
 *
 * There is no "last edited" column because the CMS payload carries no timestamp — the spec asks for
 * one only if it exists, and inventing one would mean adding a field to the snapshot.
 */
export default async function AdminPostsScreen() {
  const { posts, categories } = await getContent();

  // Only sections that actually hold posts become filter options; the other 15 categories would be
  // dead entries in the dropdown.
  const used = new Set(
    posts.map((p) => p.categoryId).filter((id): id is number => id !== undefined),
  );
  const options: CategoryOption[] = categories
    .filter((c) => used.has(c.id))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((c) => ({ id: c.id, name: c.name }));

  return (
    <>
      <h1 className="adm-page-title">Bài viết</h1>
      <p className="adm-page-sub">
        {posts.length} bài dự án và tin tức. Trang chi tiết của bài không nằm trong phạm vi bản
        clone, nên ở đây chỉ sửa phần thẻ hiển thị trong các khối danh sách.
      </p>

      <PostsTable
        posts={posts.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          backgroundImg: p.backgroundImg,
          categoryId: p.categoryId,
        }))}
        categories={options}
      />
    </>
  );
}
