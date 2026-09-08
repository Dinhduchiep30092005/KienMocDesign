import { readFile, stat } from "node:fs/promises";

import { contentTypeOf, isAllowedExtension, resolveMediaPath } from "@/lib/media";

/**
 * Serves an image out of `public/files` that the build does not know about.
 *
 * `next start` only serves the `public/` files that existed when the bundle was built — anything
 * uploaded afterwards 404s until the next build, which would make every freshly uploaded image
 * broken on the live site. Static files still win: Next checks `public/` before the router, so the
 * 121 original images never reach this handler and keep their fast path. Only uploads land here,
 * and after the next build they move to the static path too, byte for byte the same file.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;

  // The media folder is flat, so anything nested is not ours to serve.
  if (!segments || segments.length !== 1) {
    return new Response("Not found", { status: 404 });
  }

  const name = segments[0];
  if (!isAllowedExtension(name)) {
    return new Response("Not found", { status: 404 });
  }

  const target = resolveMediaPath(name);
  if (!target) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const info = await stat(target);
    if (!info.isFile()) return new Response("Not found", { status: 404 });

    const bytes = await readFile(target);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "content-type": contentTypeOf(name),
        "content-length": String(info.size),
        // An hour rather than `immutable`: upload names are unique, but deleting one frees the name
        // again, and a year-long cache of a since-replaced image is not worth the saved requests.
        "cache-control": "public, max-age=3600, must-revalidate",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
