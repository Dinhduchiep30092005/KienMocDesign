import { blockLabel } from "./blockSchemas";
import type { BodyBlock } from "./types";

/**
 * Tóm tắt một lần sửa `body[]` thành một câu đọc được.
 *
 * Dùng cho nhật ký admin ("sửa gì") và cho lời nhắn commit. Không phải một thuật toán diff tử tế:
 * nó so theo vị trí, nên chèn một khối ở đầu trang sẽ bị đọc thành "mọi khối phía sau đều đổi". Đó
 * là đánh đổi có chủ ý — thứ cần ở đây là một dòng để lướt qua nhật ký, còn ai muốn biết chính xác
 * từng ký tự thì đã có `git show` của đúng commit đó, thứ mà nhật ký cũng ghi lại hash.
 *
 * File thuần, không import `node:` gì — trình sửa dùng nó để hiện trước "sẽ commit gì".
 */

/** So sánh nội dung hai khối. `JSON.stringify` là đủ: props là dữ liệu JSON thuần. */
function sameBlock(a: BodyBlock, b: BodyBlock): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export type BodyChange = {
  added: string[];
  removed: string[];
  changed: string[];
  /** Số khối giữ nguyên nội dung nhưng đổi chỗ trong danh sách. */
  moved: number;
};

export function diffBody(before: BodyBlock[], after: BodyBlock[]): BodyChange {
  const added: string[] = [];
  const removed: string[] = [];
  const changed: string[] = [];

  const common = Math.min(before.length, after.length);
  for (let i = 0; i < common; i += 1) {
    if (!sameBlock(before[i], after[i])) changed.push(blockLabel(after[i].name));
  }
  for (let i = common; i < after.length; i += 1) added.push(blockLabel(after[i].name));
  for (let i = common; i < before.length; i += 1) removed.push(blockLabel(before[i].name));

  // Đảo chỗ hai khối làm cả hai vào `changed`; đếm riêng để câu tóm tắt nói đúng chuyện đã xảy ra.
  const beforeNames = before.map((block) => block.name).join("|");
  const afterNames = after.map((block) => block.name).join("|");
  const moved =
    beforeNames !== afterNames && before.length === after.length && changed.length > 0
      ? changed.length
      : 0;

  return { added, removed, changed, moved };
}

/** `["Lưới dự án", "Bản đồ"]` → `"Lưới dự án, Bản đồ"`, cắt sau 3 tên cho khỏi dài. */
function names(list: string[]): string {
  const shown = list.slice(0, 3).join(", ");
  return list.length > 3 ? `${shown}…` : shown;
}

/** Một câu tiếng Việt mô tả thay đổi; `"Không có thay đổi"` nếu hai bên giống hệt nhau. */
export function summarizeBodyChange(before: BodyBlock[], after: BodyBlock[]): string {
  const { added, removed, changed, moved } = diffBody(before, after);
  const parts: string[] = [];

  if (added.length) parts.push(`thêm ${added.length} khối (${names(added)})`);
  if (removed.length) parts.push(`xoá ${removed.length} khối (${names(removed)})`);
  if (changed.length) {
    parts.push(
      moved > 0
        ? `đổi thứ tự / sửa ${changed.length} khối (${names(changed)})`
        : `sửa ${changed.length} khối (${names(changed)})`,
    );
  }

  if (parts.length === 0) return "Không có thay đổi";
  // Viết hoa chữ đầu: câu này đứng một mình trong nhật ký và trong lời nhắn commit.
  const sentence = parts.join(", ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
