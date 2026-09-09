import type { BodyBlock } from "./types";

/**
 * Các hình dạng dữ liệu mà cả hai phía của trình sửa đều phải biết.
 *
 * Chúng thuộc về `page-store.ts` và `git-commit.ts` về mặt ý nghĩa, nhưng hai file đó mở đầu bằng
 * `import "server-only"` — đúng như vậy, vì chúng đọc ghi đĩa và chạy `git`. Một component `"use
 * client"` import chúng chỉ để lấy kiểu sẽ làm cả cây import đó bị kéo vào bundle của trình duyệt
 * và build hỏng ngay. Nên phần kiểu tách ra đây, phần chạy được ở lại đó.
 */

/** Trạng thái của một trang, theo yêu cầu Task 05. */
export type PageStatus = "draft" | "published";

export type DraftRecord = {
  status: PageStatus;
  /** Chỉ có khi `status === "draft"`: nội dung chưa xuất bản. */
  body?: BodyBlock[];
  updatedAt: string;
  updatedBy: string;
  /** Lần xuất bản gần nhất qua admin. */
  publishedAt?: string;
};

export type HistoryEntry = {
  savedAt: string;
  by: string;
  /** Vì sao bản này được lưu lại: "Trước khi xuất bản"… */
  note: string;
  body: BodyBlock[];
};

/** Một phiên bản như danh sách hiển thị nó — cố tình không kèm `body`, xem route `history`. */
export type HistoryVersion = {
  index: number;
  savedAt: string;
  by: string;
  note: string;
  blocks: number;
};

/**
 * Mức nghiêm trọng của bước đồng bộ sau khi ghi file.
 *
 * Ba mức chứ không phải hai, vì "lưu thành công" và "dữ liệu an toàn" là hai chuyện khác nhau trên
 * Render: mỗi lần deploy là một lần checkout mới từ remote, nên một thay đổi mới chỉ commit trên
 * máy chủ là một thay đổi **sẽ mất**. Người biên tập thấy "đã lưu" mà dữ liệu vẫn bốc hơi là kiểu
 * hỏng tệ nhất, nên nó phải có màu riêng chứ không lẫn vào ghi chú thường.
 *
 * - `ok` — thay đổi đã lên remote (hoặc đang ở môi trường phát triển, nơi không cần lên).
 * - `warn` — có gì đó đáng nói nhưng dữ liệu không gặp rủi ro.
 * - `alert` — file đã ghi và trang đã đúng, **nhưng thay đổi chưa lên remote**: nó sẽ mất ở lần
 *   deploy tới cho tới khi có người xử lý.
 */
export type SyncLevel = "ok" | "warn" | "alert";

/** Kết quả của bước commit/push sau khi ghi file. `committed: false` không có nghĩa là lưu thất bại. */
export type CommitResult = {
  committed: boolean;
  hash?: string;
  pushed?: boolean;
  level: SyncLevel;
  reason?: string;
};

export type CommitInfo = { hash: string; at: string; subject: string };
