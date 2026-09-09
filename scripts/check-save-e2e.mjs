/**
 * Chạy thật đường ghi của Task 05 qua HTTP: lưu nháp → xuất bản → khôi phục → xuất bản lại.
 *
 * Chạy: `npm run dev` ở một cửa sổ, rồi `npm run check:e2e` ở cửa sổ khác.
 *
 * Vì sao cần, khi đã có `check:save`: `check:save` kiểm cái schema, còn đây kiểm những thứ chỉ sai
 * khi có đủ máy chủ thật — trang công khai có đứng yên lúc lưu nháp không, `revalidatePath` có làm
 * HTML đổi sau khi xuất bản không, git có thật sự sinh commit không, và bản khôi phục có quay về
 * đúng từng byte không. Không phép nào trong số đó nhìn thấy được từ một hàm thuần.
 *
 * ---
 *
 * **Phép thử này ghi dữ liệu thật và để lại commit thật.** Đó là chủ đích: thứ nó kiểm chính là
 * đường ghi. Hai hàng rào đi kèm, và cả hai đều cố ý:
 *
 * 1. **Chỉ chạy với máy chủ trên localhost.** Trỏ nhầm vào máy chủ production là ghi đè nội dung
 *    thật của site, nên địa chỉ được kiểm trước khi gửi bất kỳ yêu cầu nào. `E2E_BASE_URL` đổi được
 *    cổng, không đổi được host.
 * 2. **Dọn dẹp bằng chính API, không bằng git.** Script kết thúc bằng cách xuất bản lại đúng nội
 *    dung ban đầu, rồi kiểm tra nó khớp từng byte. Ở đây tuyệt đối không có `git reset --hard`: một
 *    lệnh như vậy trong một script có thể chạy nhầm chỗ sẽ xoá sạch dữ liệu admin chưa kịp push, và
 *    đó đúng là thứ mà cả Task 05 sinh ra để chống. Đổi lại, mấy commit của phép thử ở lại trong
 *    lịch sử — chấp nhận được, và trung thực hơn.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* ---------------------------------------------------------------- hàng rào địa chỉ */

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

const target = new URL(BASE);
if (!LOCAL_HOSTS.has(target.hostname)) {
  console.error(
    `Từ chối chạy: phép thử này ghi dữ liệu thật, chỉ được trỏ vào máy chủ trên máy này.\n` +
      `Nhận được host "${target.hostname}" từ E2E_BASE_URL.`,
  );
  process.exit(2);
}

/* ---------------------------------------------------------------- phiên đăng nhập */

for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (match) process.env[match[1]] ??= match[2].trim().replace(/^"|"$/g, "");
}

register(pathToFileURL(path.join(root, "scripts/ts-imports.mjs")));
const { createSessionToken, SESSION_COOKIE } = await import(
  pathToFileURL(path.join(root, "src/lib/session.ts")).href
);
// Ký thẳng một token thay vì đăng nhập bằng mật khẩu: script không có mật khẩu, và cũng không cần —
// nó chạy trên cùng máy, với cùng ADMIN_SESSION_SECRET.
const cookie = `${SESSION_COOKIE}=${createSessionToken()}`;

/* ---------------------------------------------------------------- tiện ích */

let failed = 0;
const ok = (m) => console.log("  ✓ " + m);
const bad = (m) => {
  failed += 1;
  console.error("  ✗ " + m);
};
const check = (cond, m) => (cond ? ok(m) : bad(m));

const CATS = path.join(root, "src", "data", "categories.json");
const hashOf = (file) =>
  existsSync(file) ? createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 12) : "";
const readPage = (slug) => JSON.parse(readFileSync(CATS, "utf8")).find((c) => c.slug === slug);
const git = (args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
};

async function api(method, route, payload) {
  const response = await fetch(BASE + route, {
    method,
    headers: { cookie, "content-type": "application/json" },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  let json = null;
  try {
    json = await response.json();
  } catch {
    // Máy chủ trả HTML — để `status` nói phần còn lại.
  }
  return { status: response.status, json };
}

const MARKER = "TIÊU ĐỀ THỬ E2E — XOÁ ĐƯỢC";
const publicShowsMarker = async () => (await (await fetch(BASE + "/video")).text()).includes(MARKER);

/** Cảnh báo nếu máy chủ đang bật push: commit của phép thử sẽ lên remote thật. */
function warnIfPushed(commit) {
  if (commit?.pushed) {
    console.warn(
      "  ! Máy chủ đang bật push: commit của phép thử đã lên remote. Chạy phép thử này với " +
        "ADMIN_GIT_PUSH=0 nếu không muốn vậy.",
    );
  }
}

/* ---------------------------------------------------------------- kịch bản */

const SLUG = "video";

if (!existsSync(path.join(root, ".env.local"))) {
  console.error("Thiếu .env.local — xem .env.example.");
  process.exit(2);
}

try {
  await fetch(BASE + "/");
} catch {
  console.error(`Không có máy chủ nào ở ${BASE}. Chạy \`npm run dev\` trước.`);
  process.exit(2);
}

const original = structuredClone(readPage(SLUG)?.body ?? []);
if (original.length === 0) {
  console.error(`Trang "${SLUG}" không có khối nào để thử.`);
  process.exit(2);
}

const edited = structuredClone(original);
edited[0].props.title = MARKER;

console.log(`Máy chủ: ${BASE} · trang thử: /${SLUG}\n`);

console.log("1. Dữ liệu sai bị chặn, không ghi file");
{
  const before = hashOf(CATS);
  const dangling = structuredClone(original);
  dangling[0].props.image = "/files/khong-ton-tai-e2e.webp";
  const res = await api("PUT", `/api/admin/pages/${SLUG}/draft`, { body: dangling });
  check(res.status === 422, `ảnh không còn trong thư viện → HTTP ${res.status} (mong đợi 422)`);
  check(hashOf(CATS) === before, "categories.json không đổi");

  // Khoá lạ do client gửi lên — lỗ hổng mà `looseObject` từng để mở.
  const injected = structuredClone(original);
  injected[0].props.className = "text-red-500";
  const res2 = await api("PUT", `/api/admin/pages/${SLUG}/draft`, { body: injected });
  check(res2.status === 422, `client gửi khoá lạ (className) → HTTP ${res2.status} (mong đợi 422)`);
  check(hashOf(CATS) === before, "categories.json vẫn không đổi");
}

console.log("\n2. Lưu nháp không đụng tới trang công khai");
{
  const before = hashOf(CATS);
  const commitsBefore = git(["rev-list", "--count", "HEAD"]);
  const res = await api("PUT", `/api/admin/pages/${SLUG}/draft`, { body: edited });
  check(res.status === 200, `lưu nháp → HTTP ${res.status}`);
  check(hashOf(CATS) === before, "categories.json KHÔNG đổi");
  check(!(await publicShowsMarker()), "HTML trang công khai vẫn là bản cũ");
  check(git(["rev-list", "--count", "HEAD"]) !== commitsBefore, "git có commit mới");
  check(
    git(["log", "-1", "--format=%s"]).includes("[skip render]"),
    `lời nhắn commit mang skip phrase — ${git(["log", "-1", "--format=%s"])}`,
  );
  warnIfPushed(res.json?.commit);
}

console.log("\n3. Xuất bản");
{
  const res = await api("POST", `/api/admin/pages/${SLUG}/publish`, { body: edited });
  check(res.status === 200, `xuất bản → HTTP ${res.status}`);
  check(readPage(SLUG).body[0].props.title === MARKER, "nội dung mới nằm trong categories.json");
  check(await publicShowsMarker(), "HTML trang công khai đã đổi");
  check(res.json?.draft?.status === "published", `trạng thái = ${res.json?.draft?.status}`);
  check(existsSync(path.join(root, "src", "data", "history", SLUG + ".json")), "bản cũ vào lịch sử");
  check(
    git(["log", "-1", "--name-only", "--format="]).includes("src/data/history/"),
    "file lịch sử nằm trong commit (nếu không, khôi phục sẽ chết sau mỗi lần deploy)",
  );
  warnIfPushed(res.json?.commit);
}

console.log("\n4. Khôi phục vào bản nháp");
{
  const list = await api("GET", `/api/admin/pages/${SLUG}/history`);
  check(list.json?.versions?.length >= 1, `lịch sử có ${list.json?.versions?.length ?? 0} bản`);

  const res = await api("POST", `/api/admin/pages/${SLUG}/history`, { index: 0 });
  check(res.status === 200, `khôi phục → HTTP ${res.status}`);
  check(res.json?.draft?.status === "draft", "khôi phục vào nháp, không đăng thẳng");
  check(await publicShowsMarker(), "trang công khai chưa đổi (đúng: mới chỉ là nháp)");
}

console.log("\n5. Trả trang về nguyên trạng");
{
  const res = await api("POST", `/api/admin/pages/${SLUG}/publish`);
  check(res.status === 200, `xuất bản bản nháp đã khôi phục → HTTP ${res.status}`);
  check(
    JSON.stringify(readPage(SLUG).body) === JSON.stringify(original),
    "body khớp từng byte với nội dung ban đầu",
  );
  check(!(await publicShowsMarker()), "trang công khai đã sạch dấu vết phép thử");
  warnIfPushed(res.json?.commit);
}

console.log(
  failed === 0
    ? "\nĐạt. Nội dung đã trở lại nguyên trạng; mấy commit của phép thử ở lại trong lịch sử."
    : `\n${failed} phép thử thất bại.`,
);
process.exit(failed === 0 ? 0 : 1);
