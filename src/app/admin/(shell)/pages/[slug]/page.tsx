import Link from "next/link";
import { notFound } from "next/navigation";

import { findCategory, getCategories, getContent, getPosts } from "@/lib/content-store";
import { CONTACT_TYPE } from "@/lib/content";
import { categoryHref } from "@/lib/link";
import { listMedia, listOriginalAssetImages } from "@/lib/media";
import { getDraft, workingBody } from "@/lib/page-store";
import { previewHref } from "@/lib/preview-protocol";

import BlockEditor from "./BlockEditor";
import type { CatalogueItem } from "./editor-assets";

/**
 * Trình sửa khối của một trang.
 *
 * Thư viện ảnh và danh mục bài viết/chuyên mục được nạp ở đây, một lần, rồi truyền xuống trình sửa:
 * bộ chọn ảnh và bộ chọn nội dung là thứ người biên tập mở liên tục, gọi API mỗi lần mở sẽ chậm mà
 * không được gì — dữ liệu này chỉ đổi khi có người upload hoặc thêm bài viết.
 *
 * Nội dung mở ra là **bản nháp nếu trang đang có nháp**, không phải bản đang công khai: đóng tab
 * giữa chừng rồi quay lại phải thấy đúng thứ đang làm dở. Trang công khai vẫn đọc `category.body`,
 * nên không có gì rò rỉ ra ngoài (`page-store.ts`).
 */
export default async function AdminPageDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await findCategory(slug);
  if (!page) notFound();

  const [media, assetImages, posts, categories, draft, content] = await Promise.all([
    listMedia(),
    listOriginalAssetImages(),
    getPosts(),
    getCategories(),
    getDraft(slug),
    getContent(),
  ]);

  // Địa chỉ bản đồ ở màn hình Cài đặt, để ô `mapUrl` của khối bản đồ hiện mờ đúng thứ nó sẽ kế
  // thừa nếu cứ để trống. Chỉ hiển thị, không đi vào props.
  const inheritedMapUrl =
    content.contactInfo.find((item) => item.type === CONTACT_TYPE.mapUrl)?.detail?.trim() ?? "";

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
        apiBase={`/api/admin/pages/${encodeURIComponent(page.slug)}`}
        previewPath={previewHref(page.slug)}
        pageName={page.name}
        pageHref={categoryHref(page.slug)}
        initialBody={workingBody(page.body ?? [], draft)}
        initialDraft={draft ?? null}
        media={media.map((item) => ({ name: item.name, url: item.url }))}
        assetImages={assetImages}
        catalogue={catalogue}
        inheritedMapUrl={inheritedMapUrl}
      />
    </>
  );
}
