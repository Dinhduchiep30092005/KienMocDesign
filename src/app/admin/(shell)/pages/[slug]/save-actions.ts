import { commitNote, formatWhen } from "@/app/admin/admin-fetch";
import type { CommitInfo, CommitResult, DraftRecord, HistoryVersion } from "@/lib/admin-types";
import type { BodyBlock } from "@/lib/types";

// Hai hàm này dùng chung với màn hình Menu và Cài đặt; `BlockEditor` vẫn import từ đây như cũ.
export { commitNote, formatWhen };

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

/**
 * `base` là tiền tố endpoint của thứ đang được sửa: `/api/admin/pages/<slug>` cho trang danh mục,
 * `/api/admin/projects/<id>` cho trang chi tiết dự án. Hai bên có **cùng** bốn endpoint và cùng
 * hình dạng trả lời (xem `block-routes.ts`), nên chỗ khác nhau duy nhất đáng để tham số hoá là
 * tiền tố này — chép cả tệp ra lần thứ hai sẽ là hai bản xử lý lỗi để lệch nhau.
 */
export function saveDraft(base: string, body: BodyBlock[]): Promise<SaveResult> {
  return send(`${base}/draft`, { method: "PUT", body: JSON.stringify({ body }) });
}

export function discardDraft(base: string): Promise<SaveResult> {
  return send(`${base}/draft`, { method: "DELETE" });
}

/** Xuất bản đúng nội dung đang mở, không phải bản nháp đã lưu — xem route `publish`. */
export function publish(base: string, body: BodyBlock[]): Promise<SaveResult> {
  return send(`${base}/publish`, { method: "POST", body: JSON.stringify({ body }) });
}

export function restoreVersion(base: string, index: number): Promise<SaveResult> {
  return send(`${base}/history`, { method: "POST", body: JSON.stringify({ index }) });
}

export type HistoryPayload = { versions: HistoryVersion[]; commits: CommitInfo[] };

export async function fetchHistory(base: string): Promise<HistoryPayload> {
  const response = await fetch(`${base}/history`);
  if (!response.ok) return { versions: [], commits: [] };
  return (await response.json()) as HistoryPayload;
}

