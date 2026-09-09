/**
 * Gõ cửa từng endpoint của `/admin` mà **không** mang cookie, và đòi mọi cánh đều đóng.
 *
 * Chạy: `npm run dev` ở một cửa sổ, rồi `npm run check:security` ở cửa sổ khác.
 *
 * Vì sao phải là một script chứ không phải bấm thử trên giao diện: một endpoint ghi **không bao giờ
 * được gọi tới bằng cách bấm trong admin**. Nó được gọi bằng `fetch`. Nên "thử đăng xuất rồi bấm
 * Lưu" chứng minh được đúng một chuyện là nút bấm không hoạt động, chứ không chứng minh được rằng
 * `PUT /api/admin/pages/video/draft` gọi thẳng bằng curl cũng bị chặn. Cả hai thứ đó chỉ trùng nhau
 * khi `matcher` trong `proxy.ts` liệt kê đủ — và `matcher` là một chuỗi, không phải một phép kiểm.
 *
 * Danh sách endpoint **không** được chép tay vào đây mà đọc từ chính cây thư mục `src/app/api/admin`
 * lúc chạy. Đó là điểm mấu chốt: một route mới thêm vào ngày mai sẽ tự động bị gõ cửa, kể cả khi
 * người thêm nó quên mất script này tồn tại. Một danh sách chép tay thì chỉ phủ được những gì người
 * viết script nhớ ra hôm nay.
 *
 * ---
 *
 * **Script ghi đúng một thứ:** phép thử giới hạn đăng nhập làm máy chủ ghi một dòng `login-blocked`
 * vào `src/data/admin-log.jsonl` — đúng như khi có người thật dò mật khẩu. Dòng đó là bằng chứng
 * phép thử chạy đúng, nên nó được kiểm tra chứ không bị dọn đi. Ngoài ra không có gì bị sửa: mọi
 * yêu cầu khác đều bị chặn trước khi tới handler, và các phép thử có cookie hợp lệ chỉ dùng `GET`.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* ---------------------------------------------------------------- hàng rào địa chỉ */

const BASE = process.env.SECURITY_BASE_URL ?? "http://localhost:3000";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

if (!LOCAL_HOSTS.has(new URL(BASE).hostname)) {
  console.error(
    "Từ chối chạy: phép thử này gửi hàng chục lần đăng nhập sai và sẽ làm máy chủ thật khoá IP " +
      "của bạn. Chỉ trỏ vào máy chủ trên máy này.",
  );
  process.exit(2);
}

if (!existsSync(path.join(root, ".env.local"))) {
  console.error("Thiếu .env.local — xem .env.example.");
  process.exit(2);
}
for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (match) process.env[match[1]] ??= match[2].trim().replace(/^"|"$/g, "");
}

register(pathToFileURL(path.join(root, "scripts/ts-imports.mjs")));
const { createSessionToken, SESSION_COOKIE, SESSION_TTL_MS } = await import(
  pathToFileURL(path.join(root, "src/lib/session.ts")).href
);
const { MAX_FAILURES } = await import(
  pathToFileURL(path.join(root, "src/lib/login-rate-limit.ts")).href
);

const validCookie = `${SESSION_COOKIE}=${createSessionToken()}`;

/* ---------------------------------------------------------------- tiện ích */

let failed = 0;
const ok = (m) => console.log("  ✓ " + m);
const bad = (m) => {
  failed += 1;
  console.error("  ✗ " + m);
};
const check = (condition, m) => (condition ? ok(m) : bad(m));

async function call(method, route, { cookie, headers = {}, body } = {}) {
  const response = await fetch(BASE + route, {
    method,
    redirect: "manual",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try {
    json = await response.json();
  } catch {
    // HTML (thường là trang đăng nhập) hoặc thân rỗng của một lần chuyển hướng.
  }
  return { status: response.status, location: response.headers.get("location"), json };
}

try {
  await fetch(BASE + "/");
} catch {
  console.error(`Không có máy chủ nào ở ${BASE}. Chạy \`npm run dev\` trước.`);
  process.exit(2);
}

/* ---------------------------------------------------------------- liệt kê route từ đĩa */

/**
 * Giá trị thật để điền vào đoạn động của đường dẫn.
 *
 * Không bắt buộc phải có thật — mọi yêu cầu ở đây đều phải bị chặn *trước* khi handler chạy, nên
 * handler không bao giờ nhìn thấy chúng. Nhưng dùng giá trị thật thì khi một route lọt lưới, mã trả
 * về sẽ là 200 chứ không phải 404, và "lọt lưới" nhìn ra ngay thay vì phải đoán.
 */
const categories = JSON.parse(readFileSync(path.join(root, "src/data/categories.json"), "utf8"));
const posts = JSON.parse(readFileSync(path.join(root, "src/data/posts.json"), "utf8"));
const firstMedia = readdirSync(path.join(root, "public/files")).find((n) => /\.(webp|jpg|png)$/i.test(n));

const SAMPLES = {
  slug: categories[0]?.slug ?? "video",
  id: String(posts[0]?.id ?? 1),
  name: firstMedia ?? "khong-co.webp",
  path: "video",
};

/** Đi khắp cây thư mục, trả về mọi `route.ts` kèm đường dẫn URL của nó. */
function collectRoutes(dir, urlPrefix, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // `(group)` không góp đoạn nào vào đường dẫn; `[slug]` thì góp một giá trị mẫu.
      const dynamic = entry.name.match(/^\[(?:\.\.\.)?(\w+)\]$/);
      const segment = entry.name.startsWith("(")
        ? ""
        : dynamic
          ? "/" + (SAMPLES[dynamic[1]] ?? "x")
          : "/" + entry.name;
      collectRoutes(full, urlPrefix + segment, out);
    } else if (entry.name === "route.ts") {
      const source = readFileSync(full, "utf8");
      const methods = [...source.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)\b/g)].map(
        (m) => m[1],
      );
      out.push({
        file: path.relative(root, full).split(path.sep).join("/"),
        url: urlPrefix,
        methods,
        source,
      });
    }
  }
  return out;
}

const routes = collectRoutes(path.join(root, "src/app/api/admin"), "/api/admin");
const LOGIN_ROUTE = "/api/admin/login";

console.log(`Máy chủ: ${BASE}\nTìm thấy ${routes.length} route dưới /api/admin.\n`);

/* ---------------------------------------------------------------- 1. không cookie */

console.log("1. Gọi thẳng từng endpoint, không cookie");
for (const route of routes) {
  for (const method of route.methods) {
    // Đăng nhập là cánh cửa duy nhất cố ý mở; nó có phép thử riêng ở mục 5.
    if (route.url === LOGIN_ROUTE) continue;

    // `DELETE` chỉ được gửi khi chắc chắn nó sẽ bị chặn — mà đó chính là điều đang kiểm. Nếu một
    // ngày nào đó nó *không* bị chặn thì phép thử này là thứ phát hiện ra, nên đường dẫn mẫu ở trên
    // đã chọn sao cho hậu quả nhìn thấy được ngay chứ không âm thầm.
    const res = await call(method, route.url, { body: method === "GET" ? undefined : {} });
    check(
      res.status === 401,
      `${method} ${route.url} → ${res.status} ${
        res.status === 401 ? "" : "(MONG ĐỢI 401 — route này đang hở!)"
      }`,
    );
  }
}

console.log("\n2. Mọi route đều gọi requireSession() (lớp thứ hai sau proxy.ts)");
for (const route of routes) {
  if (route.url === LOGIN_ROUTE || route.url === "/api/admin/logout") continue;
  const handlers = route.methods.length;
  const guards = (route.source.match(/await requireSession\(\)/g) ?? []).length;
  check(
    guards >= handlers,
    `${route.file}: ${guards}/${handlers} handler có requireSession()`,
  );
}

/* ---------------------------------------------------------------- 3. trang và preview */

console.log("\n3. Trang admin và /preview cũng bị chặn");
{
  const pages = ["/admin", "/admin/pages", "/admin/posts", "/admin/media", "/admin/menu",
    "/admin/health", "/admin/settings", `/admin/pages/${SAMPLES.slug}`];
  for (const page of pages) {
    const res = await call("GET", page);
    check(
      res.status >= 300 && res.status < 400 && (res.location ?? "").includes("/admin/login"),
      `GET ${page} → ${res.status} → ${res.location ?? "(không chuyển hướng)"}`,
    );
  }

  // `/preview/*` nằm ngoài `/admin` (nó cần CSS và header của trang thật) nhưng đọc nội dung chưa
  // xuất bản, nên nó phải nằm trong cùng `matcher`. Đây là route dễ quên nhất.
  const preview = await call("GET", `/preview/${SAMPLES.slug}`);
  check(
    preview.status >= 300 && preview.status < 400 && (preview.location ?? "").includes("/admin/login"),
    `GET /preview/${SAMPLES.slug} → ${preview.status} → ${preview.location ?? "(không chuyển hướng)"}`,
  );

  // Đối chứng: trang công khai vẫn phải mở bình thường, nếu không thì `matcher` đang chặn quá tay.
  const publicPage = await call("GET", "/");
  check(publicPage.status === 200, `GET / (trang công khai) → ${publicPage.status}`);
}

/* ---------------------------------------------------------------- 4. cookie giả và cookie hết hạn */

console.log("\n4. Cookie hỏng, cookie hết hạn, cookie sửa ruột");
{
  const cases = [
    ["rác", `${SESSION_COOKIE}=khong-phai-token`],
    ["chữ ký sai", `${SESSION_COOKIE}=${createSessionToken().split(".")[0]}.chu-ky-bia`],
    [
      "hết hạn",
      `${SESSION_COOKIE}=${createSessionToken(Date.now() - SESSION_TTL_MS - 60_000)}`,
    ],
    [
      "sửa ruột nhưng giữ chữ ký cũ",
      `${SESSION_COOKIE}=${Buffer.from(
        JSON.stringify({ iat: Date.now(), exp: Date.now() + 10 * 365 * 24 * 3600 * 1000 }),
      ).toString("base64url")}.${createSessionToken().split(".")[1]}`,
    ],
  ];
  for (const [label, cookie] of cases) {
    const res = await call("GET", "/api/admin/health", { cookie });
    check(res.status === 401, `cookie ${label} → ${res.status} (mong đợi 401)`);
  }

  // Đối chứng: một token ký đúng, còn hạn thì phải qua được — nếu không thì phép thử ở trên đang
  // "đạt" chỉ vì mọi thứ đều bị chặn, kể cả người dùng thật.
  const good = await call("GET", "/api/admin/health", { cookie: validCookie });
  check(good.status === 200, `token hợp lệ → ${good.status} (mong đợi 200)`);
  check(
    typeof good.json?.counts?.pages === "number",
    `và trả về báo cáo thật: ${good.json?.counts?.pages} trang, ${good.json?.issues?.length} vấn đề`,
  );
}

/* ---------------------------------------------------------------- 5. giới hạn đăng nhập */

console.log(`\n5. Đăng nhập sai liên tiếp bị khoá sau ${MAX_FAILURES} lần`);
{
  // IP bịa ra, khác nhau mỗi lần chạy: giới hạn được đếm theo IP, nên nếu dùng IP thật của máy này
  // thì lần chạy thứ hai trong 15 phút sẽ tự khoá chính nó, và người đang mở admin cũng bị khoá lây.
  const attacker = `198.51.100.${1 + Math.floor(Math.random() * 250)}`;
  const other = "203.0.113.7";
  const wrong = { username: "admin", password: "sai-mat-khau-" + Math.random() };

  const statuses = [];
  for (let attempt = 0; attempt < MAX_FAILURES + 2; attempt++) {
    const res = await call("POST", LOGIN_ROUTE, {
      headers: { "x-forwarded-for": attacker },
      body: wrong,
    });
    statuses.push(res.status);
  }

  check(
    statuses.slice(0, MAX_FAILURES).every((status) => status === 401),
    `${MAX_FAILURES} lần đầu trả 401: ${statuses.slice(0, MAX_FAILURES).join(", ")}`,
  );
  check(
    statuses.slice(MAX_FAILURES).every((status) => status === 429),
    `từ lần thứ ${MAX_FAILURES + 1} trở đi trả 429: ${statuses.slice(MAX_FAILURES).join(", ")}`,
  );

  // Khoá theo IP, không phải khoá toàn cục: người biên tập ở IP khác vẫn phải đăng nhập được, nếu
  // không thì bất kỳ ai trên Internet cũng khoá được cửa nhà mình.
  const elsewhere = await call("POST", LOGIN_ROUTE, {
    headers: { "x-forwarded-for": other },
    body: wrong,
  });
  check(
    elsewhere.status === 401,
    `IP khác vẫn thử được (không phải khoá toàn cục) → ${elsewhere.status}`,
  );

  // Cửa đăng nhập phải *đi tới được* handler, chứ không bị proxy chặn — phân biệt bằng lời báo lỗi.
  check(
    elsewhere.json?.error !== "Chưa đăng nhập",
    `và tới được handler thật: "${elsewhere.json?.error ?? ""}"`,
  );

  const logPath = path.join(root, "src/data/admin-log.jsonl");
  const lastLine = existsSync(logPath)
    ? readFileSync(logPath, "utf8").trimEnd().split("\n").pop()
    : "";
  let entry = {};
  try {
    entry = JSON.parse(lastLine);
  } catch {
    // Nhật ký rỗng hoặc dòng hỏng — phép kiểm dưới đây sẽ nói.
  }
  check(
    entry.action === "login-blocked" && entry.by === attacker,
    `lần khoá được ghi vào nhật ký: ${entry.action ?? "(không có)"} / ${entry.by ?? ""}`,
  );
}

/* ---------------------------------------------------------------- 6. hạn phiên */

console.log("\n6. Phiên có hạn và thu hồi được");
{
  const days = SESSION_TTL_MS / (24 * 3600 * 1000);
  check(days === 7, `hạn phiên = ${days} ngày`);

  // Thu hồi = đổi ADMIN_SESSION_SECRET. Ký một token bằng bí mật khác rồi kiểm là máy chủ từ chối —
  // đúng chuyện sẽ xảy ra với mọi phiên đang mở ngay sau khi đổi bí mật.
  const realSecret = process.env.ADMIN_SESSION_SECRET;
  process.env.ADMIN_SESSION_SECRET = "x".repeat(48);
  const foreign = `${SESSION_COOKIE}=${createSessionToken()}`;
  process.env.ADMIN_SESSION_SECRET = realSecret;

  const res = await call("GET", "/api/admin/health", { cookie: foreign });
  check(res.status === 401, `token ký bằng bí mật khác → ${res.status} (đổi bí mật = thu hồi hết)`);
}

/* ---------------------------------------------------------------- 7. đường dẫn tệp */

console.log("\n7. Tên tệp không thoát ra khỏi public/files");
{
  // Có cookie hợp lệ, vì thứ đang kiểm là hàng rào *bên trong* handler chứ không phải hàng rào phiên.
  // Chỉ `GET` — endpoint tra cứu tham chiếu, không phải endpoint xoá.
  for (const evil of ["..%2F..%2Fsrc%2Fdata%2Fposts.json", "..%5C..%5Cpackage.json"]) {
    const res = await call("GET", `/api/admin/media/${evil}`, { cookie: validCookie });
    check(
      res.status === 400 || res.status === 404,
      `GET /api/admin/media/${evil} → ${res.status} (mong đợi 400/404)`,
    );
  }
}

/* ---------------------------------------------------------------- kết */

const dirty = (() => {
  try {
    return execFileSync("git", ["status", "--porcelain", "src/data/admin-log.jsonl"], {
      cwd: root,
      encoding: "utf8",
    }).trim();
  } catch {
    return "";
  }
})();
if (dirty) {
  console.log(
    "\nGhi chú: phép thử ở mục 5 để lại một dòng `login-blocked` trong src/data/admin-log.jsonl. " +
      "Đó là hành vi đúng của máy chủ khi bị dò mật khẩu; dòng đó sẽ đi cùng lần commit dữ liệu tới.",
  );
}

console.log(failed === 0 ? "\nĐạt: không có endpoint nào hở." : `\n${failed} phép thử thất bại.`);
process.exit(failed === 0 ? 0 : 1);
