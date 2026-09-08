import Link from "next/link";
import { notFound } from "next/navigation";

import { findCategory, getCategories, getPosts } from "@/lib/content-store";
import { categoryHref } from "@/lib/link";
import { listMedia, listOriginalAssetImages } from "@/lib/media";

import BlockEditor from "./BlockEditor";
import type { CatalogueItem } from "./editor-assets";

/**
 * Trình sửa khối của một trang.
 *
 * Thư viện ảnh và danh mục bài viết/chuyên mục được nạp ở đây, một lần, rồi truyền xuống trình sửa:
 * bộ chọn ảnh và bộ chọn nội dung là thứ người biên tập mở liên tục, gọi API mỗi lần mở sẽ chậm mà
 * không được gì — dữ liệu này chỉ đổi khi có người upload hoặc thêm bài viết.
 */
export default async function AdminPageDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await findCategory(slug);
  if (!page) notFound();

  const [media, assetImages, posts, categories] = await Promise.all([
    listMedia(),
    listOriginalAssetImages(),
    getPosts(),
    getCategories(),
  ]);

  // Đúng dạng chuỗi `resolveItems()` đọc: "post-79" / "cat-9".
  const catalogue: CatalogueItem[] = [
    ...posts.map((post) => ({
      ref: `post-${post.id}`,
      kind: "post" as const,
      name: post.name,
      slug: post.slug,
      backgroundImg: post.backgroundImg,
    })),
    ...categories.map((category) => ({
      ref: `cat-${category.id}`,
      kind: "cat" as const,
      name: category.name,
      slug: category.slug,
      backgroundImg: category.backgroundImg,
    })),
  ];

  return (
    <>
      <p className="adm-page-sub">
        <Link href="/admin/pages">← Quay lại danh sách trang</Link>
      </p>

      <BlockEditor
        slug={page.slug}
        pageName={page.name}
        pageHref={categoryHref(page.slug)}
        initialBody={page.body ?? []}
        media={media.map((item) => ({ name: item.name, url: item.url }))}
        assetImages={assetImages}
        catalogue={catalogue}
      />
    </>
  );
}
