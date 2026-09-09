import "server-only";

import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Nhật ký thao tác của admin: ai sửa, lúc nào, sửa gì.
 *
 * `git log` đã là lịch sử đầy đủ, nhưng nó là lịch sử của **file**: để biết "hôm qua ai đổi gì ở
 * trang Dịch vụ" phải đọc diff của một file JSON 1200 dòng. File này trả lời đúng câu đó trong một
 * dòng; ai cần biết chính xác từng ký tự thì đi tiếp sang git.
 *
 * Định dạng JSONL — mỗi dòng một bản ghi JSON. Ghi thêm bằng một lệnh `appendFile`, nên không có
 * cửa sổ nào mà file dở dang, và không phải đọc rồi ghi lại cả file như JSON mảng. Nằm trong
 * `src/data` để được commit cùng lần ghi dữ liệu: một nhật ký biến mất sau mỗi lần deploy thì không
 * phải nhật ký.
 *
 * Bản ghi không mang hash commit, và không phải vì quên: dòng nhật ký được ghi **trước** khi commit
 * chạy, nên lúc đó chưa có hash nào tồn tại. Đổi lại, file này nằm trong đúng commit chứa thay đổi
 * mà nó mô tả — `git log -1 -- src/data/admin-log.jsonl` là commit của thao tác gần nhất, và lời
 * nhắn commit lặp lại chính câu `detail` ở đây, nên `git log --grep "<slug>"` tra ra ngay.
 */
export const AUDIT_LOG_FILE = "src/data/admin-log.jsonl";

export type AuditAction =
  | "draft"
  | "publish"
  | "discard"
  | "restore"
  | "menu"
  | "settings"
  | "sync-failed"
  | "login-blocked"
  | "blog"
  | "blog-category"
  | "footer";

export type AuditEntry = {
  /** ISO 8601, có múi giờ. */
  at: string;
  /** Tài khoản vận hành — chỉ có một, `ADMIN_USERNAME`. */
  by: string;
  action: AuditAction;
  slug: string;
  /** Một câu mô tả thay đổi, do `summarizeBodyChange` sinh. */
  detail: string;
};

/** Nhãn tiếng Việt của từng thao tác, dùng chung cho nhật ký và cho màn hình admin. */
export const ACTION_LABELS: Record<AuditAction, string> = {
  draft: "Lưu nháp",
  publish: "Xuất bản",
  discard: "Bỏ nháp",
  restore: "Khôi phục bản trước",
  menu: "Sửa menu",
  settings: "Sửa cài đặt",
  "sync-failed": "KHÔNG ĐỒNG BỘ ĐƯỢC",
  "login-blocked": "KHOÁ ĐĂNG NHẬP",
  blog: "Sửa bài blog",
  "blog-category": "Sửa danh mục blog",
  footer: "Sửa chân trang",
};

/**
 * Tên người thao tác.
 *
 * Chỉ có một tài khoản vận hành nên không có bảng người dùng để tra; `ADMIN_USERNAME` chính là
 * nhãn của tài khoản đó (xem `session.ts`). Ghi lại vẫn có ích: khi đổi tên tài khoản hoặc chuyển
 * người phụ trách, nhật ký cũ vẫn nói đúng ai đã làm.
 */
export function currentOperator(): string {
  return process.env.ADMIN_USERNAME?.trim() || "admin";
}

export async function appendAudit(entry: AuditEntry): Promise<void> {
  await appendFile(
    path.join(process.cwd(), "src", "data", "admin-log.jsonl"),
    JSON.stringify(entry) + "\n",
    "utf8",
  );
}

/** Ghi một dòng nhật ký cho thao tác vừa xong. Gọi trước bước commit, xem chú thích đầu file. */
export async function logAction(
  action: AuditAction,
  slug: string,
  detail: string,
): Promise<void> {
  await appendAudit({ at: new Date().toISOString(), by: currentOperator(), action, slug, detail });
}

/**
 * Dòng thứ hai, ghi khi thay đổi đã lưu xong nhưng **chưa lên được remote**.
 *
 * Đây là dòng đáng giá nhất trong cả file. Trên Render, một thay đổi chỉ nằm trên máy chủ sẽ biến
 * mất ở lần deploy tới mà không để lại dấu vết nào: file bị checkout đè, và cả dòng nhật ký của
 * thao tác đó cũng đi theo. Ghi riêng ra một dòng có nhãn dễ tìm để khi có người thắc mắc "bài viết
 * hôm qua đâu rồi", câu trả lời nằm sẵn ở đây thay vì phải đoán.
 *
 * Nó cũng chính là dòng có nguy cơ không sống sót cao nhất — nên thông báo đỏ trên màn hình admin
 * mới là lớp báo động thứ nhất, còn dòng này là lớp thứ hai.
 */
export async function logSyncFailure(slug: string, reason: string): Promise<void> {
  await appendAudit({
    at: new Date().toISOString(),
    by: currentOperator(),
    action: "sync-failed",
    slug,
    detail: reason,
  });
}

/**
 * Một IP vừa bị khoá vì gõ sai mật khẩu quá nhiều lần.
 *
 * Ghi **một dòng cho mỗi lần khoá**, không phải mỗi lần gõ sai: file này nằm trong `src/data` và
 * được commit cùng lần ghi dữ liệu kế tiếp, nên một dòng cho mỗi yêu cầu sẽ biến ô đăng nhập thành
 * cách để người lạ làm phình repo. Một dòng mỗi 15 phút mỗi IP thì vừa đủ để trả lời câu "có ai
 * đang dò mật khẩu không" mà không tự trở thành lỗ hổng.
 *
 * `by` là IP chứ không phải tên tài khoản — người gõ sai thì chưa phải ai cả, và IP mới là thứ duy
 * nhất tra được về sau.
 */
export async function logLoginBlocked(key: string): Promise<void> {
  await appendAudit({
    at: new Date().toISOString(),
    by: key,
    action: "login-blocked",
    slug: "",
    detail: "Khoá tạm thời sau nhiều lần đăng nhập sai liên tiếp.",
  });
}

/**
 * `limit` bản ghi gần nhất, mới nhất trước.
 *
 * Đọc cả file rồi cắt: nhật ký này tăng một dòng mỗi lần bấm lưu, nên còn rất lâu mới tới mức phải
 * đọc ngược từ cuối. Dòng hỏng (file bị sửa tay) bị bỏ qua chứ không làm cả màn hình lỗi.
 */
export async function readAudit(limit = 50, slug?: string): Promise<AuditEntry[]> {
  let text: string;
  try {
    text = await readFile(path.join(process.cwd(), "src", "data", "admin-log.jsonl"), "utf8");
  } catch {
    return [];
  }

  const entries: AuditEntry[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      const entry = JSON.parse(line) as AuditEntry;
      if (!slug || entry.slug === slug) entries.push(entry);
    } catch {
      continue;
    }
  }

  return entries.reverse().slice(0, limit);
}
