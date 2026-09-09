import type { CommitInfo, CommitResult, DraftRecord, HistoryVersion } from "@/lib/admin-types";
import type { BodyBlock } from "@/lib/types";

/**
 * Bốn lệnh ghi của trình sửa, gói lại thành hàm gọi được.
 *
 * Tách khỏi `BlockEditor` vì một lý do cụ thể: mọi lỗi phải quay về **một** hình dạng. Máy chủ trả
 * 401 khi phiên hết hạn, 404 khi trang không còn, 422 kèm danh sách lỗi từng field, và cũng có thể
 * không trả gì cả nếu mạng đứt giữa chừng. Nếu chỗ gọi phải tự phân biệt bốn trường hợp đó thì
 * trường hợp thứ tư sẽ bị quên, và người biên tập bấm Lưu rồi không thấy gì xảy ra.
 */

export type SaveResult =
  | {
      ok: true;
      /** Nội dung máy chủ đã ghi — trình sửa lấy làm mốc mới cho "có thay đổi chưa lưu". */
      body: BodyBlock[];
      draft: DraftRecord | null;
      summary: string;
      commit: CommitResult;
    }
  | { ok: false; error: string; messages: string[] };

type ErrorPayload = { error?: string; messages?: string[] };

async function send(url: string, init: RequestInit): Promise<SaveResult> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    // Mất mạng giữa chừng. Không nói "đã lưu" — yêu cầu có thể đã tới máy chủ, có thể chưa.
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

  return payload as SaveResult;
}

export function saveDraft(slug: string, body: BodyBlock[]): Promise<SaveResult> {
  return send(`/api/admin/pages/${encodeURIComponent(slug)}/draft`, {
    method: "PUT",
    body: JSON.stringify({ body }),
  });
}

export function discardDraft(slug: string): Promise<SaveResult> {
  return send(`/api/admin/pages/${encodeURIComponent(slug)}/draft`, { method: "DELETE" });
}

/** Xuất bản đúng nội dung đang mở, không phải bản nháp đã lưu — xem route `publish`. */
export function publish(slug: string, body: BodyBlock[]): Promise<SaveResult> {
  return send(`/api/admin/pages/${encodeURIComponent(slug)}/publish`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export function restoreVersion(slug: string, index: number): Promise<SaveResult> {
  return send(`/api/admin/pages/${encodeURIComponent(slug)}/history`, {
    method: "POST",
    body: JSON.stringify({ index }),
  });
}

export type HistoryPayload = { versions: HistoryVersion[]; commits: CommitInfo[] };

export async function fetchHistory(slug: string): Promise<HistoryPayload> {
  const response = await fetch(`/api/admin/pages/${encodeURIComponent(slug)}/history`);
  if (!response.ok) return { versions: [], commits: [] };
  return (await response.json()) as HistoryPayload;
}

/** Ngày giờ theo cách người Việt đọc, dùng chung cho mọi chỗ hiện mốc thời gian trong trình sửa. */
export function formatWhen(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString("vi-VN");
}

/**
 * Một câu về kết quả đồng bộ, hoặc `null` khi không có gì đáng nói thêm.
 *
 * Mọi kết quả `alert` đều mang sẵn `reason` viết cho người đọc, nên nhánh đó chỉ việc trả nguyên
 * câu đó ra — đừng gói lại thành lời lẽ nhẹ hơn.
 */
export function commitNote(commit: CommitResult): string | null {
  if (commit.reason) return commit.reason;
  const hash = commit.hash ? ` (${commit.hash})` : "";
  if (commit.committed && commit.pushed) return `Đã commit${hash} và đẩy lên remote.`;
  if (commit.committed) return `Đã commit${hash}.`;
  return null;
}
