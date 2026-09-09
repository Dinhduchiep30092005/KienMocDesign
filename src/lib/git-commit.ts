import "server-only";

import { execFile } from "node:child_process";
import { promisify } from "node:util";

import type { CommitInfo, CommitResult } from "./admin-types";

// `CommitResult` được màn hình admin hiện lên nên hình dạng của nó ở `admin-types.ts`; file này
// `server-only` vì nó chạy `git`.
export type { CommitInfo, CommitResult } from "./admin-types";

const run = promisify(execFile);

/**
 * Commit các file dữ liệu ngay trên máy chủ sau mỗi lần admin ghi.
 *
 * Vì sao phải có: `fs.writeFile` **không** tự có lịch sử. Dữ liệu của site nằm trong chính repo
 * (`src/data/*.json`), nên lần deploy sau — checkout lại từ remote rồi build — sẽ ghi đè mất mọi
 * thay đổi người biên tập vừa làm. Commit tại chỗ biến thư mục làm việc trên máy chủ thành nguồn
 * sự thật có thể `push` ngược lên, và đồng thời cho luôn cái "xem lại bản trước" mà Task 05 cần.
 *
 * Ba điều đáng chú ý trong cách gọi git ở đây:
 *
 * 1. **`execFile`, không phải `exec`.** Không có shell nào diễn giải chuỗi, nên tên trang hay lời
 *    nhắn commit không thể trở thành lệnh.
 * 2. **Commit theo đường dẫn cụ thể** (`git commit -- <paths>`), không phải theo index. Máy chủ có
 *    thể đang có thay đổi dở dang khác trong thư mục làm việc; quét hết vào commit của admin là
 *    cách chắc chắn nhất để một lần "Xuất bản" kéo theo thứ chẳng ai định gửi đi.
 * 3. **Không bao giờ làm hỏng lần lưu.** Lúc gọi tới đây thì file đã ghi xong và trang đã đúng;
 *    git chỉ là lớp lịch sử. Máy chủ không phải kho git, chưa đặt danh tính git, remote không tới
 *    được — tất cả đều trả về `committed: false` kèm lý do để hiện lên màn hình admin, chứ không
 *    ném lỗi ra ngoài và làm người biên tập tưởng bài viết chưa được lưu.
 */

/** Git treo là treo cả yêu cầu HTTP; mọi lệnh đều có hạn. */
const TIMEOUT_MS = 15_000;
const PUSH_TIMEOUT_MS = 60_000;

/**
 * Push chỉ chạy khi được bật rõ ràng.
 *
 * Mặc định tắt vì push là thao tác ra mạng: nó chậm, cần thông tin xác thực, và có thể thất bại vì
 * lý do chẳng liên quan gì tới nội dung vừa sửa (remote đã đi trước). Bật `ADMIN_GIT_PUSH=1` khi
 * máy chủ thật sự có quyền đẩy lên remote.
 */
function pushEnabled(): boolean {
  return process.env.ADMIN_GIT_PUSH === "1";
}

async function git(args: string[], timeout = TIMEOUT_MS) {
  return run("git", args, {
    cwd: process.cwd(),
    timeout,
    windowsHide: true,
    // Một commit của admin không bao giờ lớn; đủ rộng để không cắt mất thông báo lỗi của git.
    maxBuffer: 1024 * 1024,
  });
}

/** Thông báo lỗi của git, cắt gọn để lọt vào một dòng trên màn hình admin. */
function reasonOf(error: unknown): string {
  const text =
    (error as { stderr?: string })?.stderr ||
    (error as { stdout?: string })?.stdout ||
    (error as Error)?.message ||
    String(error);
  return text.trim().split("\n")[0].slice(0, 200);
}

/**
 * Ghi một commit chứa đúng những file được liệt kê.
 *
 * `paths` là đường dẫn tương đối gốc repo, dùng dấu `/` — git nhận dạng đó trên cả Windows, còn
 * `path.join` của Windows cho dấu `\` mà git coi là ký tự thoát trong pathspec.
 */
export async function commitDataChange(
  paths: string[],
  message: string,
): Promise<CommitResult> {
  if (paths.length === 0) return { committed: false, reason: "Không có file nào để commit" };

  try {
    await git(["rev-parse", "--git-dir"]);
  } catch {
    return { committed: false, reason: "Thư mục máy chủ không phải kho git" };
  }

  try {
    // `add` trước vì `commit -- <paths>` không nhận file chưa từng được theo dõi (bản nháp đầu tiên
    // tạo ra `drafts.json` là đúng trường hợp đó).
    await git(["add", "--", ...paths]);
  } catch (error) {
    return { committed: false, reason: reasonOf(error) };
  }

  try {
    await git(["commit", "-m", message, "--", ...paths]);
  } catch (error) {
    const reason = reasonOf(error);
    // "nothing to commit" là kết quả bình thường: lưu lại đúng nội dung cũ thì không có gì để ghi.
    if (/nothing to commit|no changes added/i.test(reason)) {
      return { committed: false, reason: "Nội dung không đổi, không có gì để commit" };
    }
    return { committed: false, reason };
  }

  let hash: string | undefined;
  try {
    hash = (await git(["rev-parse", "--short", "HEAD"])).stdout.trim();
  } catch {
    // Commit đã xong rồi; không đọc được hash chỉ làm thông báo bớt cụ thể.
  }

  if (!pushEnabled()) return { committed: true, hash };

  try {
    await git(["push"], PUSH_TIMEOUT_MS);
    return { committed: true, hash, pushed: true };
  } catch (error) {
    // Commit vẫn còn nguyên trên máy chủ, chỉ là chưa lên remote — nói rõ chứ không nuốt lỗi.
    return { committed: true, hash, pushed: false, reason: "Đã commit nhưng push thất bại: " + reasonOf(error) };
  }
}

/** Lịch sử commit của một file, cho màn hình "bản trước" tra cứu nhanh. */
export async function recentCommits(pathspec: string, limit = 5): Promise<CommitInfo[]> {
  try {
    const { stdout } = await git([
      "log",
      `-n${limit}`,
      // `%x1f` là ký tự phân tách trường của ASCII: lời nhắn commit có thể chứa bất cứ dấu nào khác.
      "--format=%h%x1f%cI%x1f%s",
      "--",
      pathspec,
    ]);
    return stdout
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [hash, at, subject] = line.split("\x1f");
        return { hash, at, subject };
      });
  } catch {
    return [];
  }
}
