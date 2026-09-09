import "server-only";

import {
  AUDIT_LOG_FILE,
  currentOperator,
  logAction,
  logSyncFailure,
  type AuditAction,
} from "./audit-log";
import { commitDataChange, type CommitResult } from "./git-commit";

/**
 * Bước cuối của **mọi** thao tác ghi trong `/admin`: ghi nhật ký, rồi commit và push.
 *
 * Tách ra khỏi `page-actions.ts` khi màn hình Menu và Cài đặt (Task 06) cần đúng bước này. Chép nó
 * sang chỗ mới sẽ cho hai đường đồng bộ song song, và cái thứ hai là cái sẽ quên mất một thứ — dòng
 * `sync-failed` chẳng hạn, thứ chỉ chạy khi có sự cố nên không ai phát hiện là nó thiếu.
 *
 * Thứ tự cố định: nhật ký trước, commit sau (xem `audit-log.ts` về việc vì sao bản ghi không mang
 * hash), rồi nếu bước đồng bộ trả `alert` thì ghi thêm một dòng nữa. Bước này không bao giờ ném lỗi:
 * tới đây thì file đã ghi xong và trang đã đúng.
 */

/** Từ dùng trong lời nhắn commit cho từng loại thao tác. */
const COMMIT_LABELS: Partial<Record<AuditAction, string>> = {
  draft: "nháp",
  publish: "xuất bản",
  discard: "bỏ nháp",
  restore: "khôi phục",
  menu: "menu",
  settings: "cài đặt",
  blog: "blog",
  "blog-category": "danh mục blog",
  footer: "chân trang",
};

/**
 * @param target Trang, hoặc tên vùng dữ liệu (`menu`, `contact`) — thứ đứng sau dấu hai chấm trong
 *   lời nhắn commit, để `git log --grep` tra được.
 * @param files Đường dẫn tương đối gốc repo, dùng dấu `/`. Nhật ký được thêm vào tự động.
 */
export async function recordChange(
  action: AuditAction,
  target: string,
  summary: string,
  files: string[],
): Promise<CommitResult> {
  await logAction(action, target, summary);

  const label = COMMIT_LABELS[action] ?? action;
  const commit = await commitDataChange(
    [...files, AUDIT_LOG_FILE],
    `admin(${label}): ${target} — ${summary}\n\nNgười thực hiện: ${currentOperator()}`,
  );

  if (commit.level === "alert") {
    await logSyncFailure(target, commit.reason ?? "Không rõ nguyên nhân");
  }

  return commit;
}
