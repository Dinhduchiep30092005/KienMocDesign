import "server-only";

import { revalidatePath } from "next/cache";

import { currentOperator, type AuditAction } from "./audit-log";
import { recordChange } from "./admin-sync";
import type { BodyIssue } from "./block-zod";
import { validateBodyForSave } from "./body-validate";
import { summarizeBodyChange } from "./body-diff";
import { getContent, writeContentFile } from "./content-store";
import type { CommitResult } from "./git-commit";
import {
  DRAFTS_FILE,
  clearDraft,
  getDraft,
  historyFileOf,
  pushHistory,
  readHistory,
  saveDraft,
  workingBody,
  type DraftRecord,
} from "./page-store";
import type { BodyBlock } from "./types";

/**
 * Bốn thao tác ghi của trình sửa khối, mỗi thao tác là một giao dịch trọn vẹn.
 *
 * Route handler không tự ghép các bước này: thứ tự của chúng là thứ quyết định dữ liệu có an toàn
 * hay không, và một endpoint mới quên mất một bước là cách hỏng dữ liệu êm ái nhất. Thứ tự đó là:
 *
 * 1. **Kiểm tra trước, luôn luôn.** Không có nhánh nào ghi file trước rồi kiểm tra sau.
 * 2. **Giữ lại thứ sắp bị ghi đè** (`pushHistory`) trước khi ghi.
 * 3. **Ghi file** — nguyên tử, qua `writeContentFile` / `page-store`.
 * 4. **Ghi nhật ký, rồi commit** cả dữ liệu lẫn nhật ký trong một commit.
 * 5. **`revalidatePath`** chỉ ở nhánh thật sự đổi trang công khai.
 *
 * Bước 4 và 5 không được phép làm hỏng bước 3: tới lúc đó file đã đúng và trang đã đúng, nên git
 * hỏng chỉ là mất lịch sử, không phải mất nội dung. `commitDataChange` vì thế không bao giờ ném lỗi
 * mà trả lý do, và lý do đó đi thẳng lên màn hình admin.
 */

export type ActionResult =
  | {
      ok: true;
      /** Nội dung sau thao tác — trình sửa lấy đây làm mốc "chưa có thay đổi". */
      body: BodyBlock[];
      draft: DraftRecord | undefined;
      summary: string;
      commit: CommitResult;
    }
  | { ok: false; status: number; error: string; issues?: BodyIssue[] };

const CATEGORIES_FILE = "src/data/categories.json";
const POSTS_FILE = "src/data/posts.json";

/**
 * Thứ mà bốn thao tác dưới đây ghi vào.
 *
 * Trang danh mục và trang chi tiết dự án là **cùng một loại việc**: một mảng khối được kiểm tra,
 * cất bản cũ đi, ghi xuống một file JSON, rồi commit. Chỉ ba thứ khác nhau — file nào, tìm bản ghi
 * ra sao, và khoá lưu nháp/lịch sử là gì. Gói đúng ba thứ đó lại thành một mô tả, thay vì chép bốn
 * thao tác ra lần thứ hai: một đường ghi thứ hai là một chỗ để quên mất `pushHistory`.
 */
export type ContentTarget = {
  /**
   * Khoá cho `drafts.json` và `src/data/history/<key>.json`.
   *
   * Với dự án đây là `post-<id>` chứ **không** phải slug, vì hai lý do: slug dự án chứa dấu `/`
   * (`du-an/thiet-ke/…`) nên không thành tên file được, và id thì không đổi khi ai đó sửa slug —
   * lịch sử của một trang không nên biến mất chỉ vì trang được đổi tên.
   */
  key: string;
  /** Định danh ghi vào nhật ký: thứ người đọc log nhận ra. */
  auditSlug: string;
  /** Danh từ dùng trong thông báo lỗi: "trang" hoặc "dự án". */
  noun: string;
  /** File nội dung bị ghi khi xuất bản, và đường dẫn của nó cho danh sách commit. */
  contentPath: string;
  /** Thân đang công khai. */
  published: BodyBlock[];
  /** Ghi thân mới xuống file nội dung. */
  write(body: BodyBlock[]): Promise<void>;
};

type TargetOrError = ContentTarget | { error: ActionResult };

/** Trang danh mục. Slug tới từ URL nên đây cũng là chỗ chặn slug bịa. */
export async function pageTarget(slug: string): Promise<TargetOrError> {
  const { categories } = await getContent();
  const page = categories.find((category) => category.slug === slug);
  if (!page) {
    return { error: { ok: false, status: 404, error: `Không tìm thấy trang "${slug}"` } };
  }
  return {
    key: slug,
    auditSlug: slug,
    noun: "trang",
    contentPath: CATEGORIES_FILE,
    published: page.body ?? [],
    async write(body) {
      const { categories: current } = await getContent();
      await writeContentFile(
        "categories",
        current.map((category) => (category.slug === slug ? { ...category, body } : category)),
      );
    },
  };
}

/** Trang chi tiết một dự án. `id` tới từ URL, nên bản ghi phải có thật mới đi tiếp. */
export async function projectTarget(id: number): Promise<TargetOrError> {
  const { posts } = await getContent();
  const post = posts.find((item) => item.id === id);
  if (!post) {
    return { error: { ok: false, status: 404, error: `Không tìm thấy dự án #${id}` } };
  }
  return {
    key: `post-${id}`,
    auditSlug: post.slug,
    noun: "dự án",
    contentPath: POSTS_FILE,
    published: post.body ?? [],
    async write(body) {
      const { posts: current } = await getContent();
      await writeContentFile(
        "posts",
        current.map((item) => (item.id === id ? { ...item, body } : item)),
      );
    },
  };
}

/** Phân biệt một `ContentTarget` dựng được với một lỗi 404 của nó. */
export function isTargetError(value: TargetOrError): value is { error: ActionResult } {
  return "error" in value;
}

/**
 * Ghi nhật ký rồi commit + push — luôn đi cùng nhau, và luôn ở cuối.
 *
 * Phần thân nằm ở `admin-sync.ts` vì màn hình Menu và Cài đặt (Task 06) cần đúng bước này; giữ lại
 * cái tên ngắn ở đây để bốn thao tác bên dưới đọc không đổi.
 */
const record = (action: AuditAction, slug: string, summary: string, files: string[]) =>
  recordChange(action, slug, summary, files);

/* ------------------------------------------------------------------ lưu nháp */

/**
 * Lưu nháp: ghi vào `drafts.json`, không chạm `categories.json`.
 *
 * Bản nháp vẫn phải qua đủ hai tầng kiểm tra dù nó chưa ra trang công khai. Cho phép lưu nháp hỏng
 * nghe có vẻ tiện hơn, nhưng nó chỉ dời lỗi sang lúc bấm Xuất bản — lúc mà người biên tập đã quên
 * mất mình đã sửa gì, và lúc mà cái sai đã kịp nằm trong lịch sử.
 */
export async function saveDraftAction(target: ContentTarget, raw: unknown): Promise<ActionResult> {
  const parsed = await validateBodyForSave(raw);
  if (!parsed.ok) {
    return { ok: false, status: 422, error: "Nội dung chưa hợp lệ, chưa ghi gì xuống file", issues: parsed.issues };
  }

  const by = currentOperator();
  const summary = summarizeBodyChange(target.published, parsed.body);
  await saveDraft(target.key, parsed.body, by);

  const commit = await record("draft", target.auditSlug, summary, [DRAFTS_FILE]);

  // Không `revalidatePath`: trang công khai vẫn phải là bản đã xuất bản, đó là toàn bộ ý nghĩa của
  // "lưu nháp". Khung xem trước nhận nội dung qua `postMessage`, không qua cache của Next.
  return { ok: true, body: parsed.body, draft: await getDraft(target.key), summary, commit };
}

/* ------------------------------------------------------------------ xuất bản */

/**
 * Xuất bản: chép nội dung vào `categories.json` và đẩy ra trang công khai.
 *
 * `raw` là nội dung đang mở trong trình sửa. Bỏ trống thì xuất bản đúng bản nháp đang lưu — để
 * "Xuất bản" ở màn hình danh sách trang cũng dùng được cùng một đường đi.
 */
export async function publishAction(target: ContentTarget, raw?: unknown): Promise<ActionResult> {
  const draft = await getDraft(target.key);
  const source = raw === undefined ? workingBody(target.published, draft) : raw;

  const parsed = await validateBodyForSave(source);
  if (!parsed.ok) {
    return { ok: false, status: 422, error: "Nội dung chưa hợp lệ, trang công khai giữ nguyên", issues: parsed.issues };
  }

  const by = currentOperator();
  const published = target.published;
  const summary = summarizeBodyChange(published, parsed.body);

  // Bản đang công khai được cất đi trước khi bị ghi đè — đây là thứ nút "Khôi phục" sẽ đọc.
  await pushHistory(target.key, published, by, "Trước khi xuất bản");

  await target.write(parsed.body);
  await clearDraft(target.key, by, true);

  const commit = await record("publish", target.auditSlug, summary, [
    target.contentPath,
    DRAFTS_FILE,
    historyFileOf(target.key),
  ]);

  // Cùng phạm vi mà các endpoint ghi khác dùng: menu trên header dựng từ mọi category, nên một
  // trang đổi vẫn có thể đổi mọi trang.
  revalidatePath("/", "layout");

  return { ok: true, body: parsed.body, draft: await getDraft(target.key), summary, commit };
}

/* ------------------------------------------------------------------ bỏ nháp */

/** Bỏ bản nháp, quay về đúng nội dung đang công khai. Không đụng tới `categories.json`. */
export async function discardAction(target: ContentTarget): Promise<ActionResult> {
  const draft = await getDraft(target.key);
  if (draft?.status !== "draft") {
    return { ok: false, status: 400, error: `${target.noun === "trang" ? "Trang" : "Dự án"} này không có bản nháp nào để bỏ` };
  }

  const by = currentOperator();
  const summary = summarizeBodyChange(draft.body ?? [], target.published);
  await clearDraft(target.key, by);

  const commit = await record("discard", target.auditSlug, summary, [DRAFTS_FILE]);

  return { ok: true, body: target.published, draft: await getDraft(target.key), summary, commit };
}

/* ------------------------------------------------------------------ khôi phục */

/**
 * Khôi phục một phiên bản cũ — **vào bản nháp**, không thẳng ra trang công khai.
 *
 * Có chủ ý: một bản lưu từ tuần trước có thể trỏ tới ảnh đã bị xoá khỏi thư viện từ đó tới nay, và
 * đẩy thẳng nó ra trang thật là thay một trang đúng bằng một trang hỏng chỉ bằng một cú bấm. Đi
 * qua bản nháp cho người biên tập nhìn thấy nó trong khung xem trước trước khi quyết định — và
 * chính vì thế nội dung cũ vẫn phải qua đủ hai tầng kiểm tra ở đây, chứ không được miễn vì "nó
 * từng hợp lệ".
 */
export async function restoreAction(target: ContentTarget, index: number): Promise<ActionResult> {
  const history = await readHistory(target.key);
  const entry = history[index];
  if (!entry) {
    return { ok: false, status: 404, error: "Không còn phiên bản này để khôi phục" };
  }

  const parsed = await validateBodyForSave(entry.body);
  if (!parsed.ok) {
    return {
      ok: false,
      status: 422,
      error: "Phiên bản này không còn hợp lệ (ảnh hoặc bài viết trong đó đã bị xoá)",
      issues: parsed.issues,
    };
  }

  const by = currentOperator();
  const when = new Date(entry.savedAt).toLocaleString("vi-VN");
  const summary = `Khôi phục bản lưu lúc ${when} — ${summarizeBodyChange(
    workingBody(target.published, await getDraft(target.key)),
    parsed.body,
  ).toLowerCase()}`;

  await saveDraft(target.key, parsed.body, by);
  const commit = await record("restore", target.auditSlug, summary, [DRAFTS_FILE]);

  return { ok: true, body: parsed.body, draft: await getDraft(target.key), summary, commit };
}
