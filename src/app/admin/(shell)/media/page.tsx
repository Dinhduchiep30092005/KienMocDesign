import { ALLOWED_EXTENSIONS, MAX_UPLOAD_BYTES, listMedia } from "@/lib/media";

import MediaLibrary from "./MediaLibrary";

/**
 * `public/files` is both the CMS media store and the folder the cloned site serves its images from,
 * so the library reads it directly rather than keeping an index of its own — there is no second
 * source of truth to fall out of step.
 */
export default async function AdminMediaScreen() {
  const items = await listMedia();

  return (
    <>
      <h1 className="adm-page-title">Thư viện</h1>
      <p className="adm-page-sub">
        Ảnh trong <code className="adm-code">/public/files</code>. Sao chép đường dẫn ở đây rồi dán
        vào ô ảnh bìa ở màn hình Bài viết.
      </p>

      <MediaLibrary
        items={items}
        maxBytes={MAX_UPLOAD_BYTES}
        accept={[...ALLOWED_EXTENSIONS]}
      />
    </>
  );
}
