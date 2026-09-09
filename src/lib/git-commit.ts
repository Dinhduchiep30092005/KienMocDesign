import "server-only";

import { execFile } from "node:child_process";
import { promisify } from "node:util";

import type { CommitInfo, CommitResult } from "./admin-types";

// `CommitResult` được màn hình admin hiện lên nên hình dạng của nó ở `admin-types.ts`; file này
// `server-only` vì nó chạy `git`.
export type { CommitInfo, CommitResult } from "./admin-types";

const run = promisify(execFile);

/**
 * Đưa mỗi lần admin ghi lên remote, ngay trên máy chủ.
 *
 * Vì sao phải có: `fs.writeFile` **không** tự có lịch sử. Dữ liệu của site nằm trong chính repo
 * (`src/data/*.json`), và site chạy trên Render, nơi **mỗi lần deploy là một lần checkout mới từ
 * remote**. Nên commit thôi là chưa đủ: một thay đổi mới chỉ nằm trên máy chủ là một thay đổi sẽ
 * mất ở lần deploy tới. `push` là bắt buộc, không phải trang trí.
 *
 * (Cách khác — đưa `src/data` ra persistent disk ngoài repo — đã bị loại: disk không được mount lúc
 * build, nên nó phá luôn phần prerender tĩnh của 17 trang công khai.)
 *
 * Năm điều đáng chú ý trong cách gọi git ở đây:
 *
 * 1. **`execFile`, không phải `exec`.** Không có shell nào diễn giải chuỗi, nên tên trang hay lời
 *    nhắn commit không thể trở thành lệnh.
 * 2. **Commit theo đường dẫn cụ thể** (`git commit -- <paths>`), không phải theo index. Máy chủ có
 *    thể đang có thay đổi dở dang khác trong thư mục làm việc; quét hết vào commit của admin là
 *    cách chắc chắn nhất để một lần "Xuất bản" kéo theo thứ chẳng ai định gửi đi.
 * 3. **Mọi commit mang skip phrase.** Render tự rebuild và redeploy mỗi khi có push vào nhánh đã
 *    liên kết, và service này có gắn persistent disk nên redeploy là downtime thật. Không có skip
 *    phrase thì mỗi lần biên tập viên bấm Xuất bản là một lần site sập vài phút để build lại chính
 *    nội dung vừa đăng. Dữ liệu vẫn lên remote an toàn; lần deploy thật tiếp theo — do người phát
 *    triển đẩy mã nguồn — sẽ checkout ra đúng dữ liệu mới nhất.
 * 4. **`pull --rebase` trước khi push.** Repo trên máy chủ tụt lại phía sau mỗi lần có người đẩy mã
 *    nguồn từ máy khác, và khi đó `push` fail vì non-fast-forward.
 * 5. **Không bao giờ làm hỏng lần lưu, nhưng cũng không bao giờ im lặng.** Lúc gọi tới đây thì file
 *    đã ghi xong và trang đã đúng, nên không lỗi nào ở đây được ném ra ngoài. Nhưng "đã lưu" mà dữ
 *    liệu vẫn sẽ mất là kiểu hỏng tệ nhất, nên mỗi kết quả mang theo một `level`: commit không chạy
 *    vì nội dung không đổi là `ok`, còn bất cứ thứ gì khiến thay đổi **chưa lên được remote** là
 *    `alert` — màn hình admin hiện nó bằng màu đỏ và nhật ký ghi thêm một dòng.
 */

/**
 * Skip phrase của Render, đặt ở dòng đầu lời nhắn commit vì đó là dòng Render đọc.
 *
 * Các dạng được chấp nhận: `[skip render]` / `[render skip]`, và `render` có thể thay bằng `deploy`
 * hoặc `cd`.
 */
const SKIP_PHRASE = "[skip render]";

/** Git treo là treo cả yêu cầu HTTP; mọi lệnh đều có hạn. */
const TIMEOUT_MS = 15_000;
const NETWORK_TIMEOUT_MS = 60_000;

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Push có chạy hay không.
 *
 * Mặc định **theo môi trường**, không phải mặc định tắt. Trên production, push là điều kiện để dữ
 * liệu còn sống qua lần deploy sau, nên nó phải tự bật — một biến môi trường quên đặt không được
 * phép âm thầm biến mọi bài viết thành tạm thời. Ở môi trường phát triển thì ngược lại: bật sẵn sẽ
 * đẩy thẳng dữ liệu thử nghiệm trên máy lập trình viên lên remote thật.
 *
 * `ADMIN_GIT_PUSH=1` / `=0` ghi đè cả hai chiều.
 */
function pushEnabled(): boolean {
  const setting = process.env.ADMIN_GIT_PUSH?.trim().toLowerCase();
  if (setting === "1" || setting === "true") return true;
  if (setting === "0" || setting === "false") return false;
  return isProduction();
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
 * Ghi một commit chứa đúng những file được liệt kê, rồi đưa nó lên remote.
 *
 * `paths` là đường dẫn tương đối gốc repo, dùng dấu `/` — git nhận dạng đó trên cả Windows, còn
 * `path.join` của Windows cho dấu `\` mà git coi là ký tự thoát trong pathspec.
 */
export async function commitDataChange(
  paths: string[],
  message: string,
): Promise<CommitResult> {
  if (paths.length === 0) {
    return { committed: false, level: "warn", reason: "Không có file nào để commit" };
  }

  // Skip phrase đi vào dòng đầu, nơi Render đọc.
  const lines = message.split("\n");
  const fullMessage = [`${lines[0]} ${SKIP_PHRASE}`, ...lines.slice(1)].join("\n");

  try {
    await git(["rev-parse", "--git-dir"]);
  } catch {
    return {
      committed: false,
      level: "alert",
      reason: "Thư mục máy chủ không phải kho git — thay đổi này sẽ mất khi deploy lại",
    };
  }

  try {
    // `add` trước vì `commit -- <paths>` không nhận file chưa từng được theo dõi (bản nháp đầu tiên
    // tạo ra `drafts.json` là đúng trường hợp đó).
    await git(["add", "--", ...paths]);
  } catch (error) {
    return { committed: false, level: "alert", reason: reasonOf(error) };
  }

  try {
    await git(["commit", "-m", fullMessage, "--", ...paths]);
  } catch (error) {
    const reason = reasonOf(error);
    // "nothing to commit" là kết quả bình thường: lưu lại đúng nội dung cũ thì không có gì để ghi,
    // và cũng không có gì để mất.
    if (/nothing to commit|no changes added/i.test(reason)) {
      return { committed: false, level: "ok", reason: "Nội dung không đổi, không có gì để commit" };
    }
    return { committed: false, level: "alert", reason };
  }

  let hash: string | undefined;
  try {
    hash = (await git(["rev-parse", "--short", "HEAD"])).stdout.trim();
  } catch {
    // Commit đã xong rồi; không đọc được hash chỉ làm thông báo bớt cụ thể.
  }

  if (!pushEnabled()) {
    return isProduction()
      ? {
          committed: true,
          hash,
          pushed: false,
          level: "alert",
          reason:
            "ADMIN_GIT_PUSH đang tắt trên production: thay đổi chỉ nằm trên máy chủ và sẽ mất ở lần deploy tới",
        }
      : {
          committed: true,
          hash,
          pushed: false,
          level: "ok",
          reason: "Đã commit trên máy (môi trường phát triển nên không push)",
        };
  }

  try {
    // `--autostash` vì thư mục làm việc trên máy chủ không bảo đảm sạch, và một file rác sẽ làm
    // rebase từ chối chạy.
    await git(["pull", "--rebase", "--autostash"], NETWORK_TIMEOUT_MS);
  } catch (error) {
    // Dừng giữa chừng thì repo đang kẹt ở trạng thái rebase; dọn lại để lần lưu sau không gặp một
    // kho dở dang. `--abort` hỏng cũng không sao — nó chỉ có nghĩa là rebase chưa kịp bắt đầu.
    try {
      await git(["rebase", "--abort"]);
    } catch {
      // không có rebase nào đang chạy
    }
    return {
      committed: true,
      hash,
      pushed: false,
      level: "alert",
      reason: "Đã commit nhưng KHÔNG đồng bộ được với remote: " + reasonOf(error),
    };
  }

  try {
    await git(["push"], NETWORK_TIMEOUT_MS);
    return { committed: true, hash, pushed: true, level: "ok" };
  } catch (error) {
    return {
      committed: true,
      hash,
      pushed: false,
      level: "alert",
      reason: "Đã commit nhưng PUSH THẤT BẠI — thay đổi sẽ mất khi deploy lại: " + reasonOf(error),
    };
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
