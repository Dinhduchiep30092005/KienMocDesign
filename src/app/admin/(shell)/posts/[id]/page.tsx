import Link from "next/link";
import { notFound } from "next/navigation";

import { EditorAssetsProvider } from "@/app/admin/(shell)/pages/[slug]/editor-assets";
import { findBlogPost, readBlogCategories } from "@/lib/blog-store";
import { listMedia } from "@/lib/media";

import BlogEditor from "../BlogEditor";

/** Sửa một bài đã có. Id không phải số, hoặc không có bài nào mang id đó, đều là 404. */
export default async function EditBlogPostScreen({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const raw = (await params).id;
  const id = Number(raw);
  if (!Number.isInteger(id)) notFound();

  const [post, categories, media] = await Promise.all([
    findBlogPost(id),
    readBlogCategories(),
    listMedia(),
  ]);
  if (!post) notFound();

  return (
    <>
      <h1 className="adm-page-title">Sửa bài</h1>
      <p className="adm-page-sub">
        <Link href="/admin/posts">← Về danh sách bài</Link>
      </p>

      {/* Xem chú thích ở `posts/new/page.tsx` về việc vì sao provider này được bọc ở đây. */}
      <EditorAssetsProvider
        media={media.map((item) => ({ name: item.name, url: item.url }))}
        catalogue={[]}
        inheritedMapUrl=""
      >
        <BlogEditor post={post} categories={categories} isNew={false} />
      </EditorAssetsProvider>
    </>
  );
}
