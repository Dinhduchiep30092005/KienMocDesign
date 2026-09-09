import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import type { DraftRecord, HistoryEntry, PageStatus } from "./admin-types";
import type { BodyBlock } from "./types";

/**
 * Bản nháp và lịch sử của từng trang.
 *
 * **Vì sao là file riêng, không phải thêm khoá vào `categories.json`.** `categories.json` là bản
 * chụp nguyên vẹn của CMS gốc, và toàn bộ bản clone dựa vào việc nó không lẫn thứ gì của mình vào
 * đó: một khoá `draftBody` sẽ nhân đôi kích thước file, làm mọi diff của một lần sửa nhỏ trở nên
 * không đọc được, và khiến bất kỳ ai đối chiếu với dữ liệu gốc phải tự lọc ra thứ không thuộc về
 * nó. Nháp là khái niệm của admin nên nó sống ở file của admin.
 *
 * Hệ quả quan trọng nhất — và cũng là lý do chính chọn cách này: **trang công khai không đọc file
 * này**. `DynamicRenderer` đọc `category.body`, nên một bản nháp dù sai tới đâu cũng không thể lọt
 * ra trang thật. "Lưu nháp không đổi trang công khai" là điều đúng theo cấu trúc, không phải điều
 * phải nhớ kiểm tra.
 *
 * Hai file:
 *
 * - `src/data/drafts.json` — `{ [slug]: DraftRecord }`, trạng thái hiện tại của từng trang.
 * - `src/data/history/<slug>.json` — tối đa 5 bản đã xuất bản gần nhất, mới nhất trước. Đây là thứ
 *   nút "Khôi phục bản trước" đọc: `git log` cũng có, nhưng lấy `body` của một trang ra khỏi diff
 *   của một file 1200 dòng thì cần phân tích cả file ở mọi phiên bản, còn ở đây là đọc một mảng.
 */

/* ------------------------------------------------------------------ kiểu dữ liệu */

// Hình dạng của `DraftRecord` / `HistoryEntry` nằm ở `admin-types.ts`: trình sửa chạy trong trình
// duyệt cũng cần chúng, mà file này thì `server-only`.
export type { DraftRecord, HistoryEntry, PageStatus } from "./admin-types";

/** Giữ 5 bản: đủ để lùi lại sau một buổi sửa, không đủ để file phình thành kho lưu trữ. */
const HISTORY_LIMIT = 5;

/** Đường dẫn tương đối gốc repo, dùng dấu `/` — đây là thứ đưa cho `git add`. */
export const DRAFTS_FILE = "src/data/drafts.json";

export function historyFileOf(slug: string): string {
  return `src/data/history/${slug}.json`;
}

/**
 * Slug đi vào tên file, nên phải chặn trước khi ghép đường dẫn.
 *
 * Mọi slug đều tới từ `categories.json` và route handler đã đối chiếu trang có tồn tại hay không,
 * nên đây là lớp thứ hai. Lớp thứ hai vẫn đáng có: nó là thứ đứng giữa một lỗi lập trình ở lớp thứ
 * nhất và một lệnh ghi ra ngoài `src/data`.
 */
const SAFE_SLUG = /^[a-z0-9][a-z0-9-]*$/;

function assertSafeSlug(slug: string): void {
  if (!SAFE_SLUG.test(slug)) throw new Error(`Slug không hợp lệ: ${slug}`);
}

/* ------------------------------------------------------------------ ghi file an toàn */

/**
 * Ghi qua file tạm rồi `rename` đè lên, đúng như `writeContentFile`: `rename` là thao tác nguyên tử
 * trên cùng một hệ thống file, nên người đọc thấy hoặc toàn bộ bản cũ, hoặc toàn bộ bản mới.
 *
 * Một khoảng thụt như `categories.json` để hai file đọc giống nhau, kèm ký tự xuống dòng cuối —
 * đây là file của dự án chứ không phải bản chụp CMS, nên nó theo quy ước của git thay vì quy ước
 * của bản xuất.
 */
async function writeJsonAtomic(absolute: string, data: unknown): Promise<void> {
  const temp = absolute + ".tmp";
  await writeFile(temp, JSON.stringify(data, null, 1) + "\n", "utf8");
  await rename(temp, absolute);
}

async function readJsonOr<T>(absolute: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(absolute, "utf8")) as T;
  } catch {
    // Chưa có file (chưa ai lưu nháp lần nào) hoặc file hỏng — cả hai đều là "chưa có gì".
    return fallback;
  }
}

/* ------------------------------------------------------------------ bản nháp */

type DraftMap = Record<string, DraftRecord>;

function draftsPath(): string {
  return path.join(process.cwd(), "src", "data", "drafts.json");
}

export async function readDrafts(): Promise<DraftMap> {
  return readJsonOr<DraftMap>(draftsPath(), {});
}

export async function getDraft(slug: string): Promise<DraftRecord | undefined> {
  return (await readDrafts())[slug];
}

/** Trạng thái để hiện trên bảng danh sách trang. */
export function statusOf(record: DraftRecord | undefined): PageStatus {
  return record?.status === "draft" ? "draft" : "published";
}

/**
 * Nội dung đang được sửa: bản nháp nếu có, không thì bản đã xuất bản.
 *
 * Trình sửa và khung xem trước đều mở từ đây, nên đóng tab rồi mở lại vẫn thấy đúng thứ đang làm dở
 * — và trang công khai vẫn là bản đã xuất bản.
 */
export function workingBody(published: BodyBlock[], record: DraftRecord | undefined): BodyBlock[] {
  return record?.status === "draft" && record.body ? record.body : published;
}

export async function saveDraft(slug: string, body: BodyBlock[], by: string): Promise<void> {
  assertSafeSlug(slug);
  const drafts = await readDrafts();
  drafts[slug] = {
    ...drafts[slug],
    status: "draft",
    body,
    updatedAt: new Date().toISOString(),
    updatedBy: by,
  };
  await writeJsonAtomic(draftsPath(), drafts);
}

/**
 * Bỏ bản nháp: trang quay về đúng nội dung đang công khai.
 *
 * Bản ghi không bị xoá khỏi file mà chuyển sang `published`, để `updatedAt` / `publishedAt` của
 * trang vẫn còn — mất chúng thì bảng danh sách trang không nói được lần sửa gần nhất là khi nào.
 */
export async function clearDraft(slug: string, by: string, published = false): Promise<void> {
  assertSafeSlug(slug);
  const drafts = await readDrafts();
  const now = new Date().toISOString();
  const previous = drafts[slug];

  drafts[slug] = {
    status: "published",
    updatedAt: now,
    updatedBy: by,
    publishedAt: published ? now : previous?.publishedAt,
  };
  delete drafts[slug].body;
  await writeJsonAtomic(draftsPath(), drafts);
}

/* ------------------------------------------------------------------ lịch sử */

function historyPath(slug: string): string {
  return path.join(process.cwd(), "src", "data", "history", slug + ".json");
}

export async function readHistory(slug: string): Promise<HistoryEntry[]> {
  assertSafeSlug(slug);
  return readJsonOr<HistoryEntry[]>(historyPath(slug), []);
}

/**
 * Lưu lại nội dung **đang công khai** trước khi ghi đè lên nó.
 *
 * Gọi trước mỗi lần ghi `categories.json`, không phải sau: cái cần giữ là thứ sắp mất. Bản rỗng thì
 * bỏ qua — một trang chưa có khối nào không phải phiên bản đáng khôi phục.
 */
export async function pushHistory(
  slug: string,
  body: BodyBlock[],
  by: string,
  note: string,
): Promise<void> {
  assertSafeSlug(slug);
  if (body.length === 0) return;

  const history = await readHistory(slug);
  // Lưu hai lần liên tiếp cùng một nội dung không tạo thêm phiên bản nào cả.
  if (history[0] && JSON.stringify(history[0].body) === JSON.stringify(body)) return;

  const next: HistoryEntry[] = [
    { savedAt: new Date().toISOString(), by, note, body },
    ...history,
  ].slice(0, HISTORY_LIMIT);

  await mkdir(path.join(process.cwd(), "src", "data", "history"), { recursive: true });
  await writeJsonAtomic(historyPath(slug), next);
}
