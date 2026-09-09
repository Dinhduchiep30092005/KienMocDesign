import type { CommitResult } from "@/lib/admin-types";

/**
 * Gọi một endpoint ghi của `/admin` và quy mọi kết cục về **một** hình dạng.
 *
 * Cùng lý do như `save-actions.ts` của trình sửa khối, nay dùng chung cho cả Menu và Cài đặt: máy
 * chủ trả 401 khi phiên hết hạn, 400 khi sai hình dạng, 422 kèm danh sách lỗi, và có thể không trả
 * gì nếu mạng đứt. Chỗ gọi mà phải tự phân biệt bốn ca thì ca thứ tư sẽ bị quên, và người dùng bấm
 * Lưu rồi không thấy gì xảy ra.
 */

export type WriteResult<T> =
  | ({ ok: true } & T)
  | { ok: false; error: string; messages: string[] };

type ErrorPayload = { error?: string; messages?: string[] };

export async function sendJson<T>(
  url: string,
  method: string,
  body?: unknown,
): Promise<WriteResult<T>> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: "Không gọi được máy chủ. Kiểm tra kết nối rồi thử lại.", messages: [] };
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Máy chủ trả HTML (thường là trang đăng nhập) thay vì JSON.
  }

  if (!response.ok) {
    const data = (payload ?? {}) as ErrorPayload;
    return {
      ok: false,
      error: data.error ?? `Máy chủ trả lỗi ${response.status}`,
      messages: data.messages ?? [],
    };
  }

  return payload as WriteResult<T>;
}

/** Ngày giờ theo cách người Việt đọc, dùng chung cho mọi màn hình admin. */
export function formatWhen(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString("vi-VN");
}

/**
 * Một câu về kết quả đồng bộ, hoặc `null` khi không có gì đáng nói thêm.
 *
 * Mọi kết quả `alert` đều mang sẵn `reason` viết cho người đọc, nên nhánh đó trả nguyên câu đó ra —
 * đừng gói lại thành lời lẽ nhẹ hơn.
 */
export function commitNote(commit: CommitResult): string | null {
  if (commit.reason) return commit.reason;
  const hash = commit.hash ? ` (${commit.hash})` : "";
  if (commit.committed && commit.pushed) return `Đã commit${hash} và đẩy lên remote.`;
  if (commit.committed) return `Đã commit${hash}.`;
  return null;
}
