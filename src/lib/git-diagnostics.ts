import "server-only";

import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/**
 * Chẩn đoán chỉ-đọc: git có dùng được ở runtime trên máy chủ thật hay không.
 *
 * Toàn bộ đường ghi của Task 05 (`git-commit.ts`) dựa trên một giả định chưa ai kiểm: rằng máy chủ
 * production có một kho git dùng được, có remote, có danh tính, và có nhánh để push. Trên Render thì
 * cả bốn đều đáng ngờ — build chạy trên shallow clone (`--depth=1`), checkout theo commit nên HEAD
 * nhiều khả năng detached, và không có gì bảo đảm `.git` còn nằm đó lúc chạy chứ không chỉ lúc build.
 *
 * Nếu giả định đó sai thì mỗi lần biên tập viên bấm Lưu sẽ hiện một cảnh báo đỏ. Cảnh báo đó **đúng**
 * — dữ liệu thật sự sẽ mất — nhưng một cảnh báo nổ ở mọi thao tác thì chỉ sau vài ngày là bị coi như
 * tiếng ồn và bị phớt lờ, đúng lúc nó cần được tin nhất. Nên đo trước khi bật, không đoán.
 *
 * **File này không ghi gì cả.** Không `add`, không `commit`, không `push`, không `pull`, không đổi
 * config. Mọi lệnh ở dưới đều chỉ đọc, và không lệnh nào chạm tới mạng.
 */

/** Che thông tin xác thực trước khi bất cứ thứ gì đi vào log. */
const SECRET_PATTERNS: { re: RegExp; to: string }[] = [
  // `https://<user>:<token>@host/…` và `https://<token>@host/…` — dạng phổ biến nhất khi cấu hình
  // remote có quyền ghi, và cũng là lý do `git remote -v` không bao giờ được log nguyên văn.
  { re: /([a-z][a-z0-9+.-]*:\/\/)[^/@\s]+@/gi, to: "$1***@" },
  // Token GitHub lộ ra ngoài ngữ cảnh URL (thường là trong thông báo lỗi của git).
  { re: /\b(gh[pousr]_|github_pat_)[A-Za-z0-9_]+/g, to: "$1***" },
];

/**
 * Che token trong một chuỗi bất kỳ.
 *
 * Áp cho **cả stdout lẫn stderr**: thông báo lỗi của git hay nhắc lại nguyên URL remote
 * ("could not read Username for 'https://…'"), nên chỉ che stdout là để lọt đúng trường hợp hay xảy
 * ra nhất. Xuất khẩu ra ngoài để chỗ khác dùng lại được, và để nó có thể được kiểm riêng.
 */
export function maskSecrets(text: string): string {
  let masked = text;
  for (const { re, to } of SECRET_PATTERNS) masked = masked.replace(re, to);
  return masked;
}

export type GitProbe = {
  /** Nhãn tiếng Việt, để đọc log không phải dịch trong đầu. */
  label: string;
  /** Lệnh đã chạy, để chạy lại bằng tay trên máy chủ nếu cần. */
  command: string;
  ok: boolean;
  /** stdout đã che, hoặc lý do thất bại đã che. Không bao giờ là chuỗi rỗng. */
  output: string;
};

export type GitDiagnostics = {
  at: string;
  /** `build` hay `runtime` — câu hỏi cần trả lời là về runtime, nên phải phân biệt được. */
  phase: string;
  cwd: string;
  /** `.git` có tồn tại trên đĩa không (thư mục, hoặc file con trỏ trong worktree). */
  gitDirOnDisk: boolean;
  probes: GitProbe[];
};

const TIMEOUT_MS = 10_000;

/**
 * Gộp kết quả nhiều dòng thành một dòng.
 *
 * Bắt buộc, không phải làm đẹp: `git remote -v` in hai dòng (fetch và push), và trình xem log của
 * Render lọc theo **dòng** — một mục trải ra hai dòng thì dòng thứ hai mất tiền tố `[git-diag]` và
 * rơi khỏi kết quả lọc, đúng dòng nói về remote push.
 */
function oneLine(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" · ")
    .slice(0, 400);
}

/** Một lệnh git chỉ-đọc. Không bao giờ ném lỗi: thất bại cũng là một kết quả cần ghi lại. */
async function probe(label: string, args: string[]): Promise<GitProbe> {
  const command = "git " + args.join(" ");
  try {
    const { stdout } = await run("git", args, {
      cwd: process.cwd(),
      timeout: TIMEOUT_MS,
      windowsHide: true,
      maxBuffer: 1024 * 1024,
    });
    // Che **trước** khi gộp dòng, để không có bước nào chạm vào chuỗi chưa che.
    const output = oneLine(maskSecrets(stdout));
    // `git config user.email` khi chưa đặt thoát mã 1 với stdout rỗng; nhưng một số lệnh khác thành
    // công mà vẫn không in gì (không có remote nào), nên chuỗi rỗng cũng phải nói ra thành lời.
    return { label, command, ok: true, output: output || "(không có kết quả)" };
  } catch (error) {
    const raw =
      (error as { stderr?: string })?.stderr ||
      (error as { stdout?: string })?.stdout ||
      (error as Error)?.message ||
      String(error);
    const output = oneLine(maskSecrets(raw)) || "(thất bại, không có thông báo)";
    return { label, command, ok: false, output };
  }
}

/**
 * Chạy cả bộ chẩn đoán.
 *
 * Sáu lệnh đầu là bộ tối thiểu. Bốn lệnh sau được thêm vì mỗi lệnh trả lời đúng một rủi ro đã nêu mà
 * bộ tối thiểu không phân biệt được:
 *
 * - `git --version` tách "máy chủ không có git" khỏi "máy chủ không có `.git`". Hai chuyện này cùng
 *   làm `rev-parse` hỏng nhưng dẫn tới hai hướng xử lý khác hẳn nhau.
 * - `rev-parse HEAD` cho commit đang chạy, để đối chiếu với commit đã deploy.
 * - `@{u}` trả lời thẳng câu "push và pull có nhánh theo dõi để bám không" — thứ mà
 *   `--abbrev-ref HEAD` chỉ gợi ý chứ không khẳng định.
 * - `rev-list --count HEAD` **định lượng** độ nông: `1` nghĩa là shallow đúng một commit, và khi đó
 *   `rebase` chắc chắn vượt biên shallow chứ không phải "có thể".
 */
export async function collectGitDiagnostics(): Promise<GitDiagnostics> {
  let gitDirOnDisk = false;
  try {
    // Không dùng `isDirectory()`: trong một worktree thì `.git` là file con trỏ, không phải thư mục.
    await stat(path.join(process.cwd(), ".git"));
    gitDirOnDisk = true;
  } catch {
    gitDirOnDisk = false;
  }

  const probes = await Promise.all([
    probe("Bản git trên máy chủ", ["--version"]),
    probe("Thư mục .git", ["rev-parse", "--git-dir"]),
    probe("Kho nông (shallow)", ["rev-parse", "--is-shallow-repository"]),
    probe("Số commit đọc được", ["rev-list", "--count", "HEAD"]),
    probe("Nhánh hiện tại", ["rev-parse", "--abbrev-ref", "HEAD"]),
    probe("Commit hiện tại", ["rev-parse", "HEAD"]),
    probe("Nhánh theo dõi (upstream)", ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]),
    probe("Remote", ["remote", "-v"]),
    probe("git config user.email", ["config", "user.email"]),
    probe("git config user.name", ["config", "user.name"]),
  ]);

  return {
    at: new Date().toISOString(),
    phase:
      process.env.NEXT_PHASE === "phase-production-build" ? "build" : "runtime",
    cwd: process.cwd(),
    gitDirOnDisk,
    probes,
  };
}

/** Tiền tố để lọc trong log của Render: `[git-diag]`. */
export const GIT_DIAG_TAG = "[git-diag]";

/**
 * In chẩn đoán ra stdout, mỗi thứ một dòng.
 *
 * Một dòng một mục chứ không phải một khối JSON, vì trình xem log của Render lọc theo dòng: dán
 * `git-diag` vào ô tìm kiếm là ra đúng mười dòng cần đọc.
 */
export function logGitDiagnostics(diagnostics: GitDiagnostics): void {
  const head = `${GIT_DIAG_TAG} phase=${diagnostics.phase} cwd=${diagnostics.cwd} .git-trên-đĩa=${
    diagnostics.gitDirOnDisk ? "có" : "KHÔNG"
  }`;
  console.log(head);
  for (const item of diagnostics.probes) {
    console.log(`${GIT_DIAG_TAG} ${item.ok ? "  " : "!!"} ${item.label}: ${item.output}`);
  }
  console.log(`${GIT_DIAG_TAG} hết (${diagnostics.at})`);
}
