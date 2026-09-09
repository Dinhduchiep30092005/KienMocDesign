import "server-only";

import { revalidatePath } from "next/cache";

import {
  AUDIT_LOG_FILE,
  currentOperator,
  logAction,
  logSyncFailure,
  type AuditAction,
} from "./audit-log";
import type { BodyIssue } from "./block-zod";
import { validateBodyForSave } from "./body-validate";
import { summarizeBodyChange } from "./body-diff";
import { getContent, writeContentFile } from "./content-store";
import { commitDataChange, type CommitResult } from "./git-commit";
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
import type { BodyBlock, Category } from "./types";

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

/** Trang phải có thật; slug tới từ URL nên đây cũng là chỗ chặn slug bịa. */
async function loadPage(slug: string): Promise<Category | { error: ActionResult }> {
  const { categories } = await getContent();
  const page = categories.find((category) => category.slug === slug);
  if (!page) {
    return { error: { ok: false, status: 404, error: `Không tìm thấy trang "${slug}"` } };
  }
  return page;
}

function isError(value: unknown): value is { error: ActionResult } {
  return typeof value === "object" && value !== null && "error" in value;
}

const COMMIT_LABELS: Partial<Record<AuditAction, string>> = {
  draft: "nháp",
  publish: "xuất bản",
  discard: "bỏ nháp",
  restore: "khôi phục",
};

/**
 * Ghi nhật ký rồi commit + push — luôn đi cùng nhau, và luôn ở cuối.
 *
 * Khi bước đồng bộ trả về `alert`, một dòng nhật ký thứ hai được ghi thêm. Dòng đó nằm ngoài commit
 * vừa chạy (nó được ghi sau), nên nó không lên remote ở lần này — nhưng nó vẫn nằm trên đĩa máy chủ
 * cho tới lần lưu kế tiếp, và đó chính là lúc người ta cần đọc nó.
 */
async function record(
  action: AuditAction,
  slug: string,
  summary: string,
  files: string[],
): Promise<CommitResult> {
  await logAction(action, slug, summary);

  const label = COMMIT_LABELS[action] ?? action;
  const commit = await commitDataChange(
    [...files, AUDIT_LOG_FILE],
    `admin(${label}): ${slug} — ${summary}\n\nNgười thực hiện: ${currentOperator()}`,
  );

  if (commit.level === "alert") {
    await logSyncFailure(slug, commit.reason ?? "Không rõ nguyên nhân");
  }

  return commit;
}

/* ------------------------------------------------------------------ lưu nháp */

/**
 * Lưu nháp: ghi vào `drafts.json`, không chạm `categories.json`.
 *
 * Bản nháp vẫn phải qua đủ hai tầng kiểm tra dù nó chưa ra trang công khai. Cho phép lưu nháp hỏng
 * nghe có vẻ tiện hơn, nhưng nó chỉ dời lỗi sang lúc bấm Xuất bản — lúc mà người biên tập đã quên
 * mất mình đã sửa gì, và lúc mà cái sai đã kịp nằm trong lịch sử.
 */
export async function saveDraftAction(slug: string, raw: unknown): Promise<ActionResult> {
  const page = await loadPage(slug);
  if (isError(page)) return page.error;

  const parsed = await validateBodyForSave(raw);
  if (!parsed.ok) {
    return { ok: false, status: 422, error: "Nội dung chưa hợp lệ, chưa ghi gì xuống file", issues: parsed.issues };
  }

  const by = currentOperator();
  const summary = summarizeBodyChange(page.body ?? [], parsed.body);
  await saveDraft(slug, parsed.body, by);

  const commit = await record("draft", slug, summary, [DRAFTS_FILE]);

  // Không `revalidatePath`: trang công khai vẫn phải là bản đã xuất bản, đó là toàn bộ ý nghĩa của
  // "lưu nháp". Khung xem trước nhận nội dung qua `postMessage`, không qua cache của Next.
  return { ok: true, body: parsed.body, draft: await getDraft(slug), summary, commit };
}

/* ------------------------------------------------------------------ xuất bản */

/**
 * Xuất bản: chép nội dung vào `categories.json` và đẩy ra trang công khai.
 *
 * `raw` là nội dung đang mở trong trình sửa. Bỏ trống thì xuất bản đúng bản nháp đang lưu — để
 * "Xuất bản" ở màn hình danh sách trang cũng dùng được cùng một đường đi.
 */
export async function publishAction(slug: string, raw?: unknown): Promise<ActionResult> {
  const page = await loadPage(slug);
  if (isError(page)) return page.error;

  const draft = await getDraft(slug);
  const source = raw === undefined ? workingBody(page.body ?? [], draft) : raw;

  const parsed = await validateBodyForSave(source);
  if (!parsed.ok) {
    return { ok: false, status: 422, error: "Nội dung chưa hợp lệ, trang công khai giữ nguyên", issues: parsed.issues };
  }

  const by = currentOperator();
  const published = page.body ?? [];
  const summary = summarizeBodyChange(published, parsed.body);

  // Bản đang công khai được cất đi trước khi bị ghi đè — đây là thứ nút "Khôi phục" sẽ đọc.
  await pushHistory(slug, published, by, "Trước khi xuất bản");

  const { categories } = await getContent();
  await writeContentFile(
    "categories",
    categories.map((category) =>
      category.slug === slug ? { ...category, body: parsed.body } : category,
    ),
  );
  await clearDraft(slug, by, true);

  const commit = await record("publish", slug, summary, [
    CATEGORIES_FILE,
    DRAFTS_FILE,
    historyFileOf(slug),
  ]);

  // Cùng phạm vi mà các endpoint ghi khác dùng: menu trên header dựng từ mọi category, nên một
  // trang đổi vẫn có thể đổi mọi trang.
  revalidatePath("/", "layout");

  return { ok: true, body: parsed.body, draft: await getDraft(slug), summary, commit };
}

/* ------------------------------------------------------------------ bỏ nháp */

/** Bỏ bản nháp, quay về đúng nội dung đang công khai. Không đụng tới `categories.json`. */
export async function discardAction(slug: string): Promise<ActionResult> {
  const page = await loadPage(slug);
  if (isError(page)) return page.error;

  const draft = await getDraft(slug);
  if (draft?.status !== "draft") {
    return { ok: false, status: 400, error: "Trang này không có bản nháp nào để bỏ" };
  }

  const by = currentOperator();
  const summary = summarizeBodyChange(draft.body ?? [], page.body ?? []);
  await clearDraft(slug, by);

  const commit = await record("discard", slug, summary, [DRAFTS_FILE]);

  return { ok: true, body: page.body ?? [], draft: await getDraft(slug), summary, commit };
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
export async function restoreAction(slug: string, index: number): Promise<ActionResult> {
  const page = await loadPage(slug);
  if (isError(page)) return page.error;

  const history = await readHistory(slug);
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
    workingBody(page.body ?? [], await getDraft(slug)),
    parsed.body,
  ).toLowerCase()}`;

  await saveDraft(slug, parsed.body, by);
  const commit = await record("restore", slug, summary, [DRAFTS_FILE]);

  return { ok: true, body: parsed.body, draft: await getDraft(slug), summary, commit };
}
