import { writeFile } from "node:fs/promises";

import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import {
  ALLOWED_EXTENSIONS,
  MAX_UPLOAD_BYTES,
  MEDIA_URL_PREFIX,
  detectImageType,
  resolveMediaPath,
  sanitizeFileName,
  uniqueFileName,
} from "@/lib/media";

/** Anything wider than this is a photo nobody asked the browser to download at full size. */
const MAX_WIDTH = 2560;

export type UploadOutcome =
  | { name: string; ok: true; url: string; size: number; converted: boolean }
  | { name: string; ok: false; error: string };

/**
 * Runs the bytes through sharp when it is available: downscale past `MAX_WIDTH` and re-encode as
 * WebP, which is what keeps `public/files` from doubling every time somebody uploads a phone photo.
 *
 * sharp ships as an optional dependency of Next rather than one this project declares, so it is
 * imported dynamically and every failure falls back to storing the original bytes. Losing the
 * conversion costs disk space; refusing the upload because an optional native module is missing
 * would cost the operator their image.
 */
async function optimize(
  input: Buffer,
  detected: "png" | "jpg" | "webp",
): Promise<{ bytes: Buffer; extension: string; converted: boolean }> {
  try {
    const { default: sharp } = await import("sharp");
    const image = sharp(input, { failOn: "error" });
    const meta = await image.metadata();

    const pipeline = meta.width && meta.width > MAX_WIDTH ? image.resize({ width: MAX_WIDTH }) : image;
    const bytes = await pipeline.webp({ quality: 82 }).toBuffer();

    // Only keep the conversion when it actually helped; a small PNG of flat colour often does not.
    if (bytes.length < input.length) {
      return { bytes, extension: "webp", converted: true };
    }
  } catch {
    // sharp missing, or a file it refuses to decode — fall through to the original bytes.
  }
  return { bytes: input, extension: detected, converted: false };
}

async function handleOne(file: File): Promise<UploadOutcome> {
  const label = file.name || "(không tên)";

  if (file.size === 0) {
    return { name: label, ok: false, error: "Tệp rỗng" };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const mb = (MAX_UPLOAD_BYTES / 1024 / 1024).toFixed(0);
    const actual = (file.size / 1024 / 1024).toFixed(1);
    return { name: label, ok: false, error: `Tệp ${actual} MB, vượt giới hạn ${mb} MB` };
  }

  const original = Buffer.from(await file.arrayBuffer());

  // The declared type and the extension are both from the client; the header is not.
  const detected = detectImageType(original);
  if (!detected) {
    return {
      name: label,
      ok: false,
      error: `Không phải ảnh ${ALLOWED_EXTENSIONS.join("/")} hợp lệ`,
    };
  }

  const { bytes, extension, converted } = await optimize(original, detected);

  const base = sanitizeFileName(label);
  const stem = base.slice(0, base.lastIndexOf(".")) || "image";
  const name = await uniqueFileName(`${stem}.${extension}`);

  const target = resolveMediaPath(name);
  if (!target) {
    return { name: label, ok: false, error: "Tên tệp không hợp lệ" };
  }

  await writeFile(target, bytes);
  return { name: label, ok: true, url: MEDIA_URL_PREFIX + name, size: bytes.length, converted };
}

/**
 * Multi-file upload. Each file succeeds or fails on its own: rejecting the whole batch because one
 * photo was 9 MB would make the operator find and re-drag the other nine.
 */
export async function POST(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Không đọc được dữ liệu tải lên" }, { status: 400 });
  }

  const files = form.getAll("files").filter((entry): entry is File => entry instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "Không có tệp nào được gửi lên" }, { status: 400 });
  }

  const results: UploadOutcome[] = [];
  for (const file of files) {
    try {
      results.push(await handleOne(file));
    } catch {
      results.push({ name: file.name || "(không tên)", ok: false, error: "Lưu tệp thất bại" });
    }
  }

  return NextResponse.json({ ok: results.some((r) => r.ok), results });
}
