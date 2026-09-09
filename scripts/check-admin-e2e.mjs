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

  // Tham chiếu tới một bài viết không tồn tại. Đây là hình dạng của sự cố mà Task 07 nhắm tới: xoá
  // một bài viết không dọn các trang đang trỏ tới nó, và `resolveItems` thì bỏ qua id lạ trong im
  // lặng — nên nếu đường ghi không chặn, thẻ đó biến mất khỏi trang mà không ai được báo.
  // Thêm hẳn một khối mới thay vì sửa một khối sẵn có: trang thử không nhất thiết có khối nào dùng
  // itemPicker, và một phép thử tự bỏ qua khi không tìm thấy chỗ để sửa là một phép thử luôn "đạt".
  const dangling2 = [
    ...structuredClone(original),
    { name: "NewsList", props: { items: ["post-999999"], perPage: 4 } },
  ];
  const resRef = await api("PUT", `/api/admin/pages/${SLUG}/draft`, { body: dangling2 });
  check(
    resRef.status === 422,
    `tham chiếu tới bài viết đã xoá → HTTP ${resRef.status} (mong đợi 422)`,
  );
  check(hashOf(CATS) === before, "categories.json vẫn không đổi");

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

/* ---------------------------------------------------------------- Menu (Task 06) */

const { flattenMenu, assignmentsFrom } = await import(
  pathToFileURL(path.join(root, "src/lib/menu-tree.ts")).href
);
const { buildMenu } = await import(
  pathToFileURL(path.join(root, "src/components/site/layout/menu.ts")).href
);

const readCats = () => JSON.parse(readFileSync(CATS, "utf8"));
const alignOf = (cats, id) => cats.find((c) => c.id === id)?.align;

/** Thứ tự các nhãn menu **trong vùng header** của HTML server trả về. */
async function headerOrder(labels) {
  const html = await (await fetch(BASE + "/")).text();
  const header = html.split("</header>")[0];
  return labels
    .map((label) => [label, header.indexOf(label)])
    .filter(([, at]) => at >= 0)
    .sort((a, b) => a[1] - b[1])
    .map(([label]) => label);
}

const menuBefore = readCats();
const originalMenu = assignmentsFrom(flattenMenu(menuBefore), (id) => alignOf(menuBefore, id));
const bySlug = (slug) => menuBefore.find((c) => c.slug === slug);

console.log("\n6. Menu — đổi thứ tự hai mục gốc");
{
  // Hai mục gốc không có con, nằm cạnh nhau: đổi chỗ chúng thì không kéo theo mục con nào.
  const a = bySlug("tin-tuc");
  const b = bySlug("lien-he");
  const before = await headerOrder([a.name, b.name]);

  const flat = flattenMenu(menuBefore);
  const ia = flat.findIndex((n) => n.id === a.id);
  const ib = flat.findIndex((n) => n.id === b.id);
  [flat[ia], flat[ib]] = [flat[ib], flat[ia]];

  const res = await api("PUT", "/api/admin/menu", {
    items: assignmentsFrom(flat, (id) => alignOf(menuBefore, id)).map((i) => ({
      ...i,
      parentId: i.parentId ?? null,
      align: i.align ?? null,
    })),
  });
  check(res.status === 200, `lưu menu → HTTP ${res.status}`);

  const after = await headerOrder([a.name, b.name]);
  check(
    before.join(" → ") !== after.join(" → ") && after[0] === b.name,
    `thứ tự trên header thật đổi: ${before.join(" → ")}  ⇒  ${after.join(" → ")}`,
  );
  warnIfPushed(res.json?.commit);
}

console.log("\n7. Menu — kéo một mục vào làm mục con");
{
  const parent = bySlug("dich-vu");
  const child = bySlug("video");

  const flat = flattenMenu(readCats()).filter((n) => n.id !== child.id);
  const at = flat.findIndex((n) => n.id === parent.id);
  // Chèn sau cả khối của mục cha (mục cha + các con sẵn có của nó).
  let insert = at + 1;
  while (insert < flat.length && flat[insert].depth === 1) insert += 1;
  flat.splice(insert, 0, { id: child.id, depth: 1 });

  const res = await api("PUT", "/api/admin/menu", {
    items: assignmentsFrom(flat, (id) => alignOf(menuBefore, id)).map((i) => ({
      ...i,
      parentId: i.parentId ?? null,
      align: i.align ?? null,
    })),
  });
  check(res.status === 200, `lưu menu → HTTP ${res.status}`);

  const cats = readCats();
  check(
    cats.find((c) => c.id === child.id)?.parentId === parent.id,
    `"${child.name}" đã thành con của "${parent.name}" trong categories.json`,
  );

  // Menu con chỉ dựng ở client nên không có trong HTML; kiểm bằng đúng hàm mà header dùng.
  const entry = buildMenu(cats).find((e) => e.label === parent.name);
  const labels = (entry?.childrens ?? []).flatMap((g) => [
    ...(g.col ?? []).map((l) => l.label),
    ...(g.categories ?? []).map((l) => l.label),
  ]);
  check(labels.includes(child.name), `buildMenu cho "${parent.name}" có menu con: ${labels.join(", ")}`);
  check(
    !(await headerOrder([child.name])).includes(child.name),
    `"${child.name}" không còn là mục gốc trên header`,
  );
}

console.log("\n8. Menu — dữ liệu sai bị chặn");
{
  const before = hashOf(CATS);
  const a = bySlug("tin-tuc");
  const b = bySlug("lien-he");

  const cyclic = originalMenu.map((item) => {
    if (item.id === a.id) return { ...item, parentId: b.id, align: null };
    if (item.id === b.id) return { ...item, parentId: a.id, align: null };
    return { ...item, parentId: item.parentId ?? null, align: item.align ?? null };
  });
  const res = await api("PUT", "/api/admin/menu", { items: cyclic });
  check(res.status === 422, `vòng lặp cha-con → HTTP ${res.status} (mong đợi 422)`);
  check(
    (res.json?.messages ?? []).some((m) => m.includes("Vòng lặp")),
    `báo đúng lỗi: ${(res.json?.messages ?? []).join(" | ")}`,
  );
  check(hashOf(CATS) === before, "categories.json không đổi");

  // Ba tầng: header chỉ vẽ hai, nên mục sâu hơn sẽ biến mất mà không báo gì.
  const parent = bySlug("du-an");
  const grandchild = bySlug("chung-cu");
  const deep = originalMenu.map((item) =>
    item.id === bySlug("video").id
      ? { ...item, parentId: grandchild.id, align: null }
      : { ...item, parentId: item.parentId ?? null, align: item.align ?? null },
  );
  const res2 = await api("PUT", "/api/admin/menu", { items: deep });
  check(res2.status === 422, `lồng ba tầng → HTTP ${res2.status} (mong đợi 422)`);
  check(hashOf(CATS) === before, "categories.json vẫn không đổi");
  void parent;

  // Thiếu một trang: phần còn lại sẽ được đánh số lại trong khi trang đó giữ giá trị cũ.
  const res3 = await api("PUT", "/api/admin/menu", {
    items: originalMenu.slice(1).map((i) => ({
      ...i,
      parentId: i.parentId ?? null,
      align: i.align ?? null,
    })),
  });
  check(res3.status === 422, `thiếu trang trong danh sách → HTTP ${res3.status} (mong đợi 422)`);
}

console.log("\n9. Trả menu về nguyên trạng");
{
  const res = await api("PUT", "/api/admin/menu", {
    items: originalMenu.map((i) => ({
      ...i,
      parentId: i.parentId ?? null,
      align: i.align ?? null,
    })),
  });
  check(res.status === 200, `khôi phục menu → HTTP ${res.status}`);

  const cats = readCats();
  const same = menuBefore.every((old) => {
    const now = cats.find((c) => c.id === old.id);
    return (
      (old.parentId ?? null) === (now?.parentId ?? null) &&
      (old.sortOrder ?? null) === (now?.sortOrder ?? null) &&
      (old.align ?? null) === (now?.align ?? null)
    );
  });
  check(same, "parentId / sortOrder / align khớp từng mục với lúc đầu");
  check(
    (await headerOrder([bySlug("tin-tuc").name, bySlug("lien-he").name])).join(" → ") ===
      `${bySlug("tin-tuc").name} → ${bySlug("lien-he").name}`,
    "thứ tự trên header thật đã trở lại như cũ",
  );
}

/* ---------------------------------------------------------------- Cài đặt (Task 06) */

const CONTACT = path.join(root, "src", "data", "contact.json");
const BUTTONS = path.join(root, "src", "data", "floating-buttons.json");
const readContact = () => JSON.parse(readFileSync(CONTACT, "utf8")).data;
const readButtons = () => JSON.parse(readFileSync(BUTTONS, "utf8"));
const contactBefore = readContact();
const buttonsBefore = readButtons();

/**
 * Khối HTML chứa các nút nổi, để so sánh nguyên văn.
 *
 * Cắt từ thẻ `<div>` bọc ngoài tới `</div>` **đầu tiên** sau nó: bên trong khối chỉ có `<a>` và
 * `<span>`, không có `div` lồng nhau, nên thẻ đóng đầu tiên đúng là thẻ đóng của khối — và cách cắt
 * này không phụ thuộc vào việc có bao nhiêu nút.
 */
async function floatMarkup() {
  const html = await (await fetch(BASE + "/")).text();
  const start = html.lastIndexOf("<div", html.indexOf("btn-phone"));
  return html.slice(start, html.indexOf("</div>", start) + 6);
}
const floatBefore = await floatMarkup();
const draftsOf = (entries) =>
  [0, 1, 2, 4].map((type) => {
    const entry = entries.find((e) => e.type === type);
    return {
      type,
      name: entry?.name ?? "Nhãn",
      detail: entry?.detail ?? "",
      isDisplay: entry?.isDisplay ?? true,
    };
  });

const TEST_EMAIL = "kiemthu-e2e@kienmoc.test";
const footerHas = async (text) => (await (await fetch(BASE + "/")).text()).includes(text);

console.log("\n10. Cài đặt — email sai định dạng bị chặn");
{
  const before = hashOf(CONTACT);
  const drafts = draftsOf(contactBefore);
  drafts[0].detail = "khong-phai-email";
  const res = await api("PUT", "/api/admin/settings", { items: drafts, buttons: buttonsBefore });
  check(res.status === 422, `email sai định dạng → HTTP ${res.status} (mong đợi 422)`);
  check(hashOf(CONTACT) === before, "contact.json không đổi");

  // Số điện thoại thật có chữ "hoặc" giữa hai số — phải được chấp nhận, không phải bị chặn oan.
  const ok = draftsOf(contactBefore);
  const res2 = await api("PUT", "/api/admin/settings", { items: ok, buttons: buttonsBefore });
  check(res2.status === 200, `số điện thoại đang chạy vẫn lưu được → HTTP ${res2.status}`);
}

console.log("\n11. Cài đặt — sửa email hiện đúng trên trang thật");
{
  const drafts = draftsOf(readContact());
  drafts[0].detail = TEST_EMAIL;
  const res = await api("PUT", "/api/admin/settings", { items: drafts, buttons: buttonsBefore });
  check(res.status === 200, `lưu cài đặt → HTTP ${res.status}`);
  check(
    readContact().find((e) => e.type === 0)?.detail === TEST_EMAIL,
    "contact.json mang email mới",
  );
  check(await footerHas(TEST_EMAIL), "chân trang trên site thật hiện email mới");
  warnIfPushed(res.json?.commit);
}

console.log("\n12. Trả cài đặt về nguyên trạng");
{
  const res = await api("PUT", "/api/admin/settings", {
    items: draftsOf(contactBefore),
    buttons: buttonsBefore,
  });
  check(res.status === 200, `khôi phục cài đặt → HTTP ${res.status}`);
  check(
    JSON.stringify(readContact()) === JSON.stringify(contactBefore),
    "contact.json khớp từng byte với lúc đầu",
  );
  check(!(await footerHas(TEST_EMAIL)), "chân trang đã sạch dấu vết phép thử");
}

/* ---------------------------------------------------------------- nút liên hệ nổi */

const settingsPut = (buttons, items = draftsOf(contactBefore)) =>
  api("PUT", "/api/admin/settings", { items, buttons });

console.log("\n13. Nút liên hệ nổi — dữ liệu sai bị chặn");
{
  const before = hashOf(BUTTONS);

  const evil = structuredClone(buttonsBefore);
  evil[0].href = "javascript:alert(1)";
  const res = await settingsPut(evil);
  check(res.status === 422, `liên kết javascript: → HTTP ${res.status} (mong đợi 422)`);
  check(hashOf(BUTTONS) === before, "floating-buttons.json không đổi");

  const ghost = structuredClone(buttonsBefore);
  ghost[0].icon = "/files/khong-ton-tai-e2e.svg";
  const res2 = await settingsPut(ghost);
  check(res2.status === 422, `icon không tồn tại → HTTP ${res2.status} (mong đợi 422)`);

  const blank = structuredClone(buttonsBefore);
  blank[0].title = "";
  const res3 = await settingsPut(blank);
  check(res3.status === 422, `thiếu tiêu đề → HTTP ${res3.status} (mong đợi 422)`);
  check(hashOf(BUTTONS) === before, "floating-buttons.json vẫn không đổi");

  // Icon đang chạy nằm ở /assets/ui/ — thư mục con. Nếu phép kiểm không đọc đệ quy thì chính ba
  // icon của site sẽ bị từ chối, nên phải chắc là chúng lưu lại được.
  const res4 = await settingsPut(buttonsBefore);
  check(res4.status === 200, `ba icon đang chạy vẫn lưu được → HTTP ${res4.status}`);
}

console.log("\n14. Nút liên hệ nổi — sửa liên kết và thêm icon thứ tư");
{
  const changed = structuredClone(buttonsBefore);
  changed[0].href = "tel:0900000000";
  changed.push({
    id: "e2e-extra",
    title: "E2E",
    href: "https://example.com/e2e",
    icon: "/assets/zalo-D_eR5Onp.svg",
  });

  const res = await settingsPut(changed);
  check(res.status === 200, `lưu → HTTP ${res.status}`);

  const markup = await floatMarkup();
  check(markup.includes('href="tel:0900000000"'), "liên kết mới có trong HTML trang thật");
  check(
    markup.includes('href="https://example.com/e2e"') && markup.includes('alt="E2E"'),
    "icon thứ tư xuất hiện trên trang thật",
  );
  // Nút thứ tư mượn lớp .btn-phone và chỉ đè lại `bottom` — xem lib/floating-buttons.ts.
  check(markup.includes("bottom:315px"), "icon thứ tư được đặt chồng lên trên (bottom:315px)");
  check(
    markup.includes('target="_blank"'),
    "liên kết ngoài mở tab mới, tel: thì không",
  );
  warnIfPushed(res.json?.commit);
}

console.log("\n15. Trả nút liên hệ nổi về nguyên trạng");
{
  const res = await settingsPut(buttonsBefore);
  check(res.status === 200, `khôi phục → HTTP ${res.status}`);
  check(
    JSON.stringify(readButtons()) === JSON.stringify(buttonsBefore),
    "floating-buttons.json khớp từng byte với lúc đầu",
  );
  check(
    (await floatMarkup()) === floatBefore,
    "HTML khối nút nổi khớp từng ký tự với lúc đầu",
  );
}

/* ---------------------------------------------------------------- Blog (Task 08) */

const BLOG = path.join(root, "src", "data", "blog-posts.json");
const readBlog = () => JSON.parse(readFileSync(BLOG, "utf8"));
const blogBefore = readBlog();
const publicHas = async (url, text) => (await (await fetch(BASE + url)).text()).includes(text);

const BLOG_TITLE = "BÀI THỬ E2E — XOÁ ĐƯỢC";
const BLOG_SLUG = "bai-thu-e2e-xoa-duoc";
let blogId = null;

console.log("");
console.log("17. Blog — tạo bài nháp, không lọt ra trang công khai");
{
  const res = await api("POST", "/api/admin/blog/posts", {
    slug: BLOG_SLUG,
    title: BLOG_TITLE,
    excerpt: "Mô tả ngắn của bài thử.",
    // Payload tấn công đi kèm ngay từ lần ghi đầu: nếu bộ làm sạch phía máy chủ hụt một nhánh thì
    // phép thử này là chỗ phát hiện, chứ không phải trang công khai.
    content: "<h2>Mục</h2><p>Nội dung thử.</p><script>alert(1)</script>",
    thumbnail: "",
    categoryIds: [],
    tags: ["e2e"],
    status: "draft",
    scheduledAt: null,
    seo: { title: "", description: "", ogImage: "", canonical: "" },
  });
  check(res.status === 200, "tạo bài → HTTP " + res.status);
  blogId = res.json?.post?.id ?? null;
  check(typeof blogId === "number", "máy chủ cấp id: " + blogId);
  check(
    !(res.json?.post?.content ?? "").includes("script"),
    "thẻ script bị gỡ trước khi chạm đĩa: " + (res.json?.post?.content ?? ""),
  );
  check(
    (res.json?.removedTags ?? []).includes("script"),
    "phản hồi nói rõ thẻ nào đã bị gỡ",
  );
  check(!(await publicHas("/tin-tuc", BLOG_TITLE)), "bài nháp KHÔNG hiện ở /tin-tuc");
  check(
    (await (await fetch(BASE + "/tin-tuc/" + BLOG_SLUG)).status) === 404,
    "trang chi tiết của bài nháp trả 404",
  );
  warnIfPushed(res.json?.commit);
}

console.log("");
console.log("18. Blog — xuất bản thì hiện đủ ở cả ba nơi");
{
  const current = readBlog().find((p) => p.id === blogId);
  const res = await api("PATCH", "/api/admin/blog/posts/" + blogId, {
    slug: current.slug,
    title: current.title,
    excerpt: current.excerpt,
    content: current.content,
    thumbnail: current.thumbnail,
    categoryIds: current.categoryIds,
    tags: current.tags,
    status: "published",
    scheduledAt: null,
    seo: current.seo,
  });
  check(res.status === 200, "xuất bản → HTTP " + res.status);
  check(await publicHas("/tin-tuc", BLOG_TITLE), "thẻ bài hiện ở /tin-tuc (khối tự động)");

  const detail = await (await fetch(BASE + "/tin-tuc/" + BLOG_SLUG)).text();
  check(detail.includes(BLOG_TITLE), "trang chi tiết hiện tiêu đề");
  check(!detail.includes("<script>alert(1)</script>"), "trang chi tiết không có mã chèn vào");
  check(detail.includes("application/ld+json"), "trang chi tiết có JSON-LD");
  check(detail.includes('"@type":"Article"'), "JSON-LD đúng kiểu Article");
  check(await publicHas("/sitemap.xml", "/tin-tuc/" + BLOG_SLUG), "sitemap.xml có URL mới");
  warnIfPushed(res.json?.commit);
}

console.log("");
console.log("19. Blog — thùng rác rồi khôi phục");
{
  const res = await api("DELETE", "/api/admin/blog/posts/" + blogId);
  check(res.status === 200, "chuyển vào thùng rác → HTTP " + res.status);
  check(readBlog().find((p) => p.id === blogId)?.status === "trashed", "trạng thái = trashed");
  check(!(await publicHas("/tin-tuc", BLOG_TITLE)), "biến mất khỏi /tin-tuc");
  check(!(await publicHas("/sitemap.xml", BLOG_SLUG)), "biến mất khỏi sitemap");

  const back = await api("POST", "/api/admin/blog/posts/bulk", {
    ids: [blogId],
    action: "restore",
  });
  check(back.status === 200, "khôi phục → HTTP " + back.status);
  const restored = readBlog().find((p) => p.id === blogId);
  check(restored?.status === "draft", "khôi phục về NHÁP, không tự lên lại trang công khai");
  check(restored?.title === BLOG_TITLE, "nội dung còn nguyên sau khi khôi phục");
}

console.log("");
console.log("20. Blog — dữ liệu sai bị chặn");
{
  const before = hashOf(BLOG);
  const bad = await api("PATCH", "/api/admin/blog/posts/" + blogId, {
    slug: "co/dau/gach-cheo",
    title: "Sai slug",
    excerpt: "",
    content: "<p>x</p>",
    thumbnail: "",
    categoryIds: [],
    tags: [],
    status: "draft",
    scheduledAt: null,
    seo: { title: "", description: "", ogImage: "", canonical: "" },
  });
  check(bad.status === 422, "slug có dấu gạch chéo → HTTP " + bad.status + " (mong đợi 422)");

  const ghost = await api("PATCH", "/api/admin/blog/posts/" + blogId, {
    slug: BLOG_SLUG,
    title: "Ảnh không tồn tại",
    excerpt: "",
    content: "<p>x</p>",
    thumbnail: "/files/khong-ton-tai-e2e.webp",
    categoryIds: [],
    tags: [],
    status: "draft",
    scheduledAt: null,
    seo: { title: "", description: "", ogImage: "", canonical: "" },
  });
  check(ghost.status === 422, "ảnh đại diện không còn → HTTP " + ghost.status + " (mong đợi 422)");

  const extra = await api("PATCH", "/api/admin/blog/posts/" + blogId, {
    slug: BLOG_SLUG,
    title: "Khoá lạ",
    excerpt: "",
    content: "<p>x</p>",
    thumbnail: "",
    categoryIds: [],
    tags: [],
    status: "draft",
    scheduledAt: null,
    seo: { title: "", description: "", ogImage: "", canonical: "" },
    publishedAt: "2020-01-01T00:00:00Z",
  });
  check(
    extra.status === 400,
    "client tự đặt publishedAt → HTTP " + extra.status + " (mong đợi 400)",
  );
  check(hashOf(BLOG) === before, "blog-posts.json không đổi sau ba lần bị chặn");
}

console.log("");
console.log("21. Blog — trả dữ liệu về nguyên trạng");
{
  const res = await api("DELETE", "/api/admin/blog/posts/" + blogId + "?permanent=1");
  check(res.status === 200, "xoá vĩnh viễn → HTTP " + res.status);
  check(
    JSON.stringify(readBlog()) === JSON.stringify(blogBefore),
    "blog-posts.json khớp từng byte với lúc đầu",
  );
  check(!(await publicHas("/tin-tuc", BLOG_TITLE)), "trang công khai sạch dấu vết phép thử");
}

/* ---------------------------------------------------------------- Chân trang */

const FOOTER = path.join(root, "src", "data", "footer.json");
const readFooter = () => JSON.parse(readFileSync(FOOTER, "utf8"));
const footerBefore = readFooter();

/**
 * Khối `<footer>` của trang chủ, cắt nguyên văn.
 *
 * Đây là phép kiểm đáng giá nhất của cả mục này. Chân trang vừa được chuyển từ chuỗi ghi cứng sang
 * `footer.json`, và điều phải chứng minh không phải là "nó vẫn chạy" mà là "HTML không đổi một byte
 * nào" — vì nó có mặt ở cuối **mọi** trang của bản clone pixel-perfect.
 */
async function footerMarkup() {
  const html = await (await fetch(BASE + "/")).text();
  const start = html.indexOf("<footer");
  return html.slice(start, html.indexOf("</footer>", start) + 9);
}
const footerMarkupBefore = await footerMarkup();

console.log("");
console.log("23. Chân trang — lưu lại y nguyên thì HTML không đổi một byte");
{
  const res = await api("PUT", "/api/admin/footer", { footer: footerBefore });
  check(res.status === 200, "lưu nguyên trạng → HTTP " + res.status);
  check(
    JSON.stringify(readFooter()) === JSON.stringify(footerBefore),
    "footer.json khớp từng byte sau vòng ghi–đọc",
  );
  check(
    (await footerMarkup()) === footerMarkupBefore,
    "HTML khối <footer> khớp từng ký tự",
  );
  warnIfPushed(res.json?.commit);
}

console.log("");
console.log("24. Chân trang — sửa thì hiện đúng trên trang thật");
{
  const changed = structuredClone(footerBefore);
  changed.copyright = "DÒNG BẢN QUYỀN THỬ E2E";
  changed.socials.push({
    id: "e2e-extra",
    href: "https://example.com/e2e",
    icon: "fa-brands fa-instagram",
  });

  const res = await api("PUT", "/api/admin/footer", { footer: changed });
  check(res.status === 200, "lưu → HTTP " + res.status);

  const markup = await footerMarkup();
  check(markup.includes("DÒNG BẢN QUYỀN THỬ E2E"), "dòng bản quyền mới có trên trang chủ");
  check(markup.includes("fa-brands fa-instagram"), "icon thứ năm xuất hiện");
  check(
    markup.includes('href="https://example.com/e2e"'),
    "liên kết của icon mới có trong HTML",
  );

  // Chân trang nằm trong layout nên nó phải đổi ở MỌI trang, không riêng trang chủ.
  const other = await (await fetch(BASE + "/lien-he")).text();
  check(other.includes("DÒNG BẢN QUYỀN THỬ E2E"), "trang khác cũng đổi theo (nằm trong layout)");
  warnIfPushed(res.json?.commit);
}

console.log("");
console.log("25. Chân trang — dữ liệu sai bị chặn");
{
  const before = hashOf(FOOTER);

  const evil = structuredClone(footerBefore);
  evil.socials[0].href = "javascript:alert(1)";
  const res = await api("PUT", "/api/admin/footer", { footer: evil });
  check(res.status === 422, "liên kết javascript: → HTTP " + res.status + " (mong đợi 422)");

  // Icon là tên lớp CSS: chỉ những giá trị trong danh sách mới được nhận, nếu không thì người biên
  // tập đổi được markup — đúng cánh cửa mà cả bản clone dựa vào việc nó đóng.
  const bogus = structuredClone(footerBefore);
  bogus.socials[0].icon = "text-red-500";
  const res2 = await api("PUT", "/api/admin/footer", { footer: bogus });
  check(res2.status === 422, "lớp CSS tự bịa cho icon → HTTP " + res2.status + " (mong đợi 422)");

  const blank = structuredClone(footerBefore);
  blank.copyright = "";
  const res3 = await api("PUT", "/api/admin/footer", { footer: blank });
  check(res3.status === 422, "bỏ trống dòng bản quyền → HTTP " + res3.status + " (mong đợi 422)");

  const extra = structuredClone(footerBefore);
  extra.className = "text-red-500";
  const res4 = await api("PUT", "/api/admin/footer", { footer: extra });
  check(res4.status === 400, "client gửi khoá lạ → HTTP " + res4.status + " (mong đợi 400)");

  check(hashOf(FOOTER) === before, "footer.json không đổi sau bốn lần bị chặn");
}

console.log("");
console.log("26. Chân trang — trả về nguyên trạng");
{
  const res = await api("PUT", "/api/admin/footer", { footer: footerBefore });
  check(res.status === 200, "khôi phục → HTTP " + res.status);
  check(
    JSON.stringify(readFooter()) === JSON.stringify(footerBefore),
    "footer.json khớp từng byte với lúc đầu",
  );
  check(
    (await footerMarkup()) === footerMarkupBefore,
    "HTML khối <footer> đã sạch dấu vết phép thử",
  );
}

/* ---------------------------------------------------------------- Kiểm tra dữ liệu (Task 07) */

console.log("\n27. Kiểm tra tham chiếu mồ côi trên dữ liệu đã trở lại nguyên trạng");
{
  const res = await api("GET", "/api/admin/health");
  check(res.status === 200, `GET /api/admin/health → HTTP ${res.status}`);
  check(
    res.json?.counts?.pages === readCats().length,
    `quét đủ ${res.json?.counts?.pages} / ${readCats().length} trang`,
  );
  const found = res.json?.issues ?? [];
  check(
    found.length === 0,
    "không còn tham chiếu mồ côi nào sau cả loạt phép thử ghi dữ liệu" +
      (found.length ? `: ${found.map((i) => `${i.where} ${i.field}`).join(" | ")}` : ""),
  );
}

/* ------------------------------------------------- Trang chi tiết dự án (ghi vào posts.json) */

/**
 * Trang chi tiết dự án đi qua **cùng** bốn handler với trang danh mục, nên phần lớn đường ghi đã
 * được các mục trên kiểm rồi. Thứ chỉ riêng nhánh này có — ghi vào `posts.json` thay vì
 * `categories.json`, và khoá nháp là `post-<id>` thay vì slug — thì chưa có gì chạm tới, nên nó
 * được kiểm ở đây.
 *
 * Phép thử nặng nhất là phép cuối: xuất bản lại đúng nội dung ban đầu phải cho ra `posts.json`
 * khớp **từng byte**. `posts.json` là 400 KB nội dung đang chạy trên 77 trang; một lỗi thụt lề hay
 * thứ tự khoá ở đường ghi sẽ viết lại cả tệp và chôn mọi diff thật, mà không có gì báo động.
 */
const POSTS = path.join(root, "src", "data", "posts.json");
const DRAFTS = path.join(root, "src", "data", "drafts.json");
const PROJECT_ID = 4;
const readProject = () => JSON.parse(readFileSync(POSTS, "utf8")).find((p) => p.id === PROJECT_ID);
const projectBefore = readProject();
const projectSlug = projectBefore?.slug ?? "du-an/vinhomes-dcapitale";
const projectBody = structuredClone(projectBefore?.body ?? []);
const postsHashBefore = hashOf(POSTS);
const projectApi = `/api/admin/projects/${PROJECT_ID}`;
const projectPageHas = async (text) =>
  (await (await fetch(BASE + "/" + projectSlug)).text()).includes(text);
const markedBody = () => {
  const edited = structuredClone(projectBody);
  const banner = edited.find((b) => b.name === "BannerOverlay");
  if (banner) banner.props = { ...banner.props, title: MARKER };
  return edited;
};

console.log("");
console.log("28. Dự án — lưu nháp không đụng tới trang công khai");
{
  const res = await api("PUT", projectApi + "/draft", { body: markedBody() });
  check(res.status === 200, "lưu nháp → HTTP " + res.status);
  check(hashOf(POSTS) === postsHashBefore, "posts.json không đổi một byte khi lưu nháp");
  check(!(await projectPageHas(MARKER)), "trang công khai chưa hiện nội dung nháp");

  const drafts = JSON.parse(readFileSync(DRAFTS, "utf8"));
  check(
    Object.hasOwn(drafts, "post-" + PROJECT_ID),
    'nháp khoá theo "post-' + PROJECT_ID + '", không theo slug có dấu gạch chéo',
  );
}

console.log("");
console.log("29. Dự án — xuất bản thì hiện trên trang thật");
{
  const res = await api("POST", projectApi + "/publish", { body: markedBody() });
  check(res.status === 200, "xuất bản → HTTP " + res.status);
  warnIfPushed(res.json?.commit);
  check(await projectPageHas(MARKER), "trang chi tiết hiện nội dung vừa xuất bản");
  check(readProject()?.body?.length === projectBody.length, "số khối giữ nguyên sau khi xuất bản");

  const history = await api("GET", projectApi + "/history");
  check(history.status === 200, "GET history → HTTP " + history.status);
  check((history.json?.versions ?? []).length > 0, "bản trước khi xuất bản đã vào lịch sử");
}

console.log("");
console.log("30. Dự án — dữ liệu sai bị chặn, tệp không suy suyển");
{
  const before = hashOf(POSTS);
  const broken = structuredClone(projectBody);
  broken.push({ name: "KhoiKhongTonTai", props: {} });
  const res1 = await api("POST", projectApi + "/publish", { body: broken });
  check(res1.status === 422, "khối không có schema → HTTP " + res1.status + " (mong đợi 422)");

  const res2 = await api("POST", projectApi + "/publish", { body: "không phải mảng" });
  check(res2.status === 422, "body không phải mảng → HTTP " + res2.status + " (mong đợi 422)");

  const res3 = await api("POST", projectApi + "/publish", { body: projectBody, viet: "bậy" });
  check(res3.status === 400, "client gửi khoá lạ → HTTP " + res3.status + " (mong đợi 400)");

  const res4 = await api("POST", "/api/admin/projects/999999/publish", { body: projectBody });
  check(res4.status === 404, "dự án không tồn tại → HTTP " + res4.status + " (mong đợi 404)");

  check(hashOf(POSTS) === before, "posts.json không đổi sau bốn lần bị chặn");
}

console.log("");
console.log("31. Dự án — trả về nguyên trạng, khớp từng byte");
{
  const res = await api("POST", projectApi + "/publish", { body: projectBody });
  check(res.status === 200, "xuất bản lại nội dung ban đầu → HTTP " + res.status);
  check(hashOf(POSTS) === postsHashBefore, "posts.json khớp từng byte với lúc đầu");
  check(!(await projectPageHas(MARKER)), "trang chi tiết đã sạch dấu vết phép thử");

  // `clearDraft` cố ý **không** xoá khoá: nó giữ lại bản ghi để nhớ mốc xuất bản gần nhất, và chỉ
  // bỏ `body` đi. "Đã dọn" vì thế nghĩa là không còn nội dung nháp, chứ không phải mất bản ghi.
  const record = JSON.parse(readFileSync(DRAFTS, "utf8"))["post-" + PROJECT_ID];
  check(
    record?.status === "published" && record.body === undefined,
    "nội dung nháp đã được dọn sau khi xuất bản, chỉ còn mốc thời gian",
  );
}

console.log(
  failed === 0
    ? "\nĐạt. Nội dung đã trở lại nguyên trạng; mấy commit của phép thử ở lại trong lịch sử."
    : `\n${failed} phép thử thất bại.`,
);
process.exit(failed === 0 ? 0 : 1);
