import "server-only";

import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

import { CONTENT_FILES, type ContentFile, contentFilePath } from "./content-store";

/**
 * The media store is `public/files` — the same folder the cloned site already serves its 121 images
 * from, and the one CMS-authored HTML fragments point at with raw `/files/…` URLs. Uploads land
 * here so nothing has to be rewritten.
 *
 * Every path is assembled from a literal `<cwd>/public/files` prefix for the same reason the
 * content store is: Turbopack traces filesystem access statically and gives up on a path it cannot
 * resolve.
 */
export const MEDIA_URL_PREFIX = "/files/";

/** Extensions the library will accept and display. */
export const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"] as const;

/** 8 MB. Large enough for a full-bleed banner, small enough to keep the folder from ballooning. */
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export type MediaFile = {
  name: string;
  url: string;
  size: number;
  modified: number;
  width?: number;
  height?: number;
};

function mediaPath(name: string): string {
  return path.join(process.cwd(), "public", "files", name);
}

/**
 * Resolves a caller-supplied file name inside the media folder, or null if it escapes.
 *
 * A name arriving from a URL or a form is untrusted: `..%2F..%2Fsrc%2Fdata%2Fposts.json` would
 * otherwise let a delete reach outside `public/files`. Checking the *resolved* path rather than
 * pattern-matching the input is what makes this airtight.
 */
export function resolveMediaPath(name: string): string | null {
  if (!name || name.includes("\0")) return null;
  const base = path.join(process.cwd(), "public", "files");
  const resolved = path.resolve(base, name);
  const withSep = base.endsWith(path.sep) ? base : base + path.sep;
  if (!resolved.startsWith(withSep)) return null;
  // Only files sitting directly in the folder — no sub-directories to reason about.
  if (path.dirname(resolved) !== base) return null;
  return resolved;
}

export function extensionOf(name: string): string {
  return path.extname(name).slice(1).toLowerCase();
}

export function isAllowedExtension(name: string): boolean {
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(extensionOf(name));
}

/**
 * Turns an uploaded file name into one that is safe to put on disk and in a URL: ASCII letters,
 * digits, dot and dash only, with Vietnamese diacritics folded rather than dropped so the name
 * stays recognisable.
 */
export function sanitizeFileName(original: string): string {
  const ext = extensionOf(original);
  const stem = original.slice(0, original.length - (ext ? ext.length + 1 : 0));

  const cleaned = stem
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, (c) => (c === "đ" ? "d" : "D"))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

  return (cleaned || "image") + "." + (ext || "bin");
}

/** Appends a short random suffix until the name is free, so an upload never overwrites. */
export async function uniqueFileName(candidate: string): Promise<string> {
  const ext = extensionOf(candidate);
  const stem = candidate.slice(0, candidate.length - (ext ? ext.length + 1 : 0));

  let name = candidate;
  for (let attempt = 0; attempt < 20; attempt++) {
    const target = resolveMediaPath(name);
    if (!target) throw new Error("Tên tệp không hợp lệ");
    try {
      await stat(target);
    } catch {
      return name; // stat threw => nothing there => the name is free.
    }
    name = `${stem}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  }
  throw new Error("Không tìm được tên tệp trống");
}

/* ------------------------------------------------------------------ dimensions */

/**
 * Reads pixel dimensions straight out of the file header, so the library can show them without
 * pulling in an image library. Only the first few KB of each file are needed.
 *
 * Returns undefined rather than throwing for anything it does not recognise — a missing size is a
 * blank cell in the table, not a broken page.
 */
export function readImageSize(head: Buffer): { width: number; height: number } | undefined {
  // PNG: an 8-byte signature, then the IHDR chunk with width and height as big-endian uint32.
  if (head.length >= 24 && head.toString("ascii", 1, 4) === "PNG") {
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  }

  // WebP: "RIFF" .... "WEBP" then a chunk whose type says how the size is encoded.
  if (
    head.length >= 30 &&
    head.toString("ascii", 0, 4) === "RIFF" &&
    head.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = head.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      return {
        width: 1 + head.readUIntLE(24, 3),
        height: 1 + head.readUIntLE(27, 3),
      };
    }
    if (chunk === "VP8 ") {
      return {
        width: head.readUInt16LE(26) & 0x3fff,
        height: head.readUInt16LE(28) & 0x3fff,
      };
    }
    if (chunk === "VP8L") {
      const bits = head.readUInt32LE(21);
      return {
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
      };
    }
  }

  // JPEG: walk the marker chain until a Start-Of-Frame, which carries the dimensions.
  if (head.length >= 4 && head[0] === 0xff && head[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < head.length) {
      if (head[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = head[offset + 1];
      // Standalone markers carry no length payload.
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const length = head.readUInt16BE(offset + 2);
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof) {
        return { height: head.readUInt16BE(offset + 5), width: head.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }

  return undefined;
}

/**
 * Identifies an image by its magic bytes.
 *
 * The extension and the browser-supplied content type are both attacker-controlled, so neither can
 * decide what gets written into a publicly served folder. The header is the only trustworthy
 * signal, and it also fixes the mundane case of a JPEG saved as `photo.png`.
 */
export function detectImageType(head: Buffer): "png" | "jpg" | "webp" | undefined {
  if (head.length >= 8 && head.toString("ascii", 1, 4) === "PNG") return "png";
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpg";
  if (
    head.length >= 12 &&
    head.toString("ascii", 0, 4) === "RIFF" &&
    head.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return undefined;
}

/** Content type for a stored file, used by the route that serves uploads. */
export function contentTypeOf(name: string): string {
  switch (extensionOf(name)) {
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    default:
      return "application/octet-stream";
  }
}

/**
 * Dimensions are cached against the file's mtime and size. Listing 121 images otherwise means 121
 * header reads on every render of the media screen, which is dynamic and re-runs on each visit.
 */
const sizeCache = new Map<string, { width: number; height: number } | null>();

async function dimensionsOf(name: string, modified: number, size: number) {
  const key = `${name}:${modified}:${size}`;
  const hit = sizeCache.get(key);
  if (hit !== undefined) return hit ?? undefined;

  let result: { width: number; height: number } | undefined;
  try {
    // 64 KB covers a JPEG whose SOF sits behind a large EXIF block.
    const handle = await readFile(mediaPath(name));
    result = readImageSize(handle.subarray(0, 65536));
  } catch {
    result = undefined;
  }
  sizeCache.set(key, result ?? null);
  return result;
}

/* ------------------------------------------------------------------ listing */

export async function listMedia(): Promise<MediaFile[]> {
  let entries: string[];
  try {
    const dir = await readdir(path.join(process.cwd(), "public", "files"), {
      withFileTypes: true,
    });
    entries = dir.filter((e) => e.isFile() && isAllowedExtension(e.name)).map((e) => e.name);
  } catch {
    return [];
  }

  const files = await Promise.all(
    entries.map(async (name) => {
      const info = await stat(mediaPath(name));
      const size = await dimensionsOf(name, info.mtimeMs, info.size);
      return {
        name,
        url: MEDIA_URL_PREFIX + name,
        size: info.size,
        modified: info.mtimeMs,
        width: size?.width,
        height: size?.height,
      } satisfies MediaFile;
    }),
  );

  // Newest first, the way a media library is actually used: you look for what you just uploaded.
  return files.sort((a, b) => b.modified - a.modified);
}

/**
 * Ảnh của **bản gốc** trong `public/assets` — không phải thư viện, không upload và không xoá được
 * qua admin, nhưng nội dung vẫn trỏ tới chúng: ba icon SVG của khối "Lưới thế mạnh" nằm ở đây.
 *
 * Tách hẳn khỏi `listMedia()` là có chủ ý. Bộ chọn ảnh chỉ được phép hiện thư viện `/files`, nếu
 * không người biên tập sẽ chọn phải một tệp font hay ảnh của bộ khung giao diện. Danh sách này chỉ
 * dùng cho một việc: nói với phần kiểm tra rằng những đường dẫn `/assets/…` kia là có thật, để
 * chúng không bị báo nhầm là "ảnh không còn trong thư viện".
 */
export async function listOriginalAssetImages(): Promise<string[]> {
  const extensions = new Set(["svg", "png", "jpg", "jpeg", "webp", "gif", "ico"]);
  try {
    // Đệ quy, vì thư mục này có thư mục con: hai icon của nút nổi nằm ở `assets/ui/`. Chỉ đọc tầng
    // ngoài cùng thì `/assets/ui/phone.svg` bị coi là không tồn tại, và phần kiểm sẽ từ chối đúng
    // cái icon mà site đang hiển thị. Chỉ có 23 tệp ở đây nên đệ quy không tốn gì.
    const dir = await readdir(path.join(process.cwd(), "public", "assets"), {
      withFileTypes: true,
      recursive: true,
    });
    return dir
      .filter((entry) => entry.isFile() && extensions.has(extensionOf(entry.name)))
      .map((entry) => {
        // `parentPath` là đường dẫn tuyệt đối của thư mục chứa; đổi về dạng URL gốc `/assets/…`.
        const rel = path
          .relative(path.join(process.cwd(), "public"), path.join(entry.parentPath, entry.name))
          .split(path.sep)
          .join("/");
        return "/" + rel;
      });
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ references */

export type MediaReference = { file: ContentFile; count: number };

/**
 * Where a `/files/…` URL still appears across the content snapshot.
 *
 * Matched against the raw JSON text rather than by walking the parsed structure, because image
 * paths do not only live in known fields — several blocks carry CMS-authored HTML fragments with
 * `<img src="/files/…">` inside a string. A structural walk would miss exactly those and report an
 * in-use image as safe to delete.
 */
export async function findMediaReferences(name: string): Promise<MediaReference[]> {
  const needle = MEDIA_URL_PREFIX + name;
  const files = Object.keys(CONTENT_FILES) as ContentFile[];

  const found = await Promise.all(
    files.map(async (file) => {
      let raw = "";
      try {
        raw = await readFile(contentFilePath(file), "utf8");
      } catch {
        return { file, count: 0 };
      }
      let count = 0;
      let index = raw.indexOf(needle);
      while (index !== -1) {
        count++;
        index = raw.indexOf(needle, index + needle.length);
      }
      return { file, count };
    }),
  );

  return found.filter((entry) => entry.count > 0);
}
