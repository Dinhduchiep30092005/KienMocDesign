import Link from "next/link";
import { notFound } from "next/navigation";

import { CONTACT_TYPE } from "@/lib/content";
import { getCategories, getContent, getPosts } from "@/lib/content-store";
import { listMedia, listOriginalAssetImages } from "@/lib/media";
import { getDraft, workingBody } from "@/lib/page-store";

import BlockEditor from "../../pages/[slug]/BlockEditor";
import type { CatalogueItem } from "../../pages/[slug]/editor-assets";

/**
 * Trình sửa khối của một **trang chi tiết dự án**.
 *
 * Nó là bản sinh đôi của `/admin/pages/<slug>` và cố ý dùng lại đúng `BlockEditor` đó: trang chi
 * tiết dự án là cùng một mảng khối, đi qua cùng `parseBody`, cùng bốn thao tác ghi ở
 * `block-routes.ts`. Thứ duy nhất phải nói khác đi là ghi vào đâu (`apiBase`) và xem trước ở đâu
 * (`previewPath`) — nên ở đây không có bản sao nào của trình sửa, chỉ có hai chuỗi.
 *
 * Nháp và lịch sử khoá theo `post-<id>` chứ không theo slug: slug dự án chứa dấu `/` nên không làm
 * tên file được, và id không đổi khi ai đó sửa slug. Xem `ContentTarget` trong `page-actions.ts`.
 */
export default async function AdminProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const posts = await getPosts();
  const project = posts.find((post) => post.id === id);
  if (!project) notFound();

  const key = `post-${project.id}`;
  const [media, assetImages, categories, draft, content] = await Promise.all([
    listMedia(),
    listOriginalAssetImages(),
    getCategories(),
    getDraft(key),
    getContent(),
  ]);

  const inheritedMapUrl =
    content.contactInfo.find((item) => item.type === CONTACT_TYPE.mapUrl)?.detail?.trim() ?? "";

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
        <Link href="/admin/projects">&larr; Quay lại danh sách dự án</Link>
      </p>

      <BlockEditor
        slug={project.slug}
        apiBase={`/api/admin/projects/${project.id}`}
        previewPath={`/preview/${project.slug}`}
        pageName={project.name}
        pageHref={`/${project.slug}`}
        initialBody={workingBody(project.body ?? [], draft)}
        initialDraft={draft ?? null}
        media={media.map((item) => ({ name: item.name, url: item.url }))}
        assetImages={assetImages}
        catalogue={catalogue}
        inheritedMapUrl={inheritedMapUrl}
      />
    </>
  );
}
