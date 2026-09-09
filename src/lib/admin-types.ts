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

/** Kết quả của bước commit sau khi ghi file. `committed: false` không có nghĩa là lưu thất bại. */
export type CommitResult = {
  committed: boolean;
  hash?: string;
  pushed?: boolean;
  reason?: string;
};

export type CommitInfo = { hash: string; at: string; subject: string };
