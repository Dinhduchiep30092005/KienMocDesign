import type { Category, ClientCategory } from "./types";

/**
 * Cây menu header: chuyển qua lại giữa **danh sách phẳng** (thứ trình sửa kéo-thả) và ba trường thật
 * nằm trong `categories.json` (`parentId`, `sortOrder`, `align`).
 *
 * File thuần, không `node:` gì cả: trình sửa chạy trong trình duyệt dùng nó để dựng cây, endpoint
 * ghi dùng đúng nó để kiểm — nên hai bên không thể hiểu khác nhau về cùng một cấu trúc.
 *
 * **Menu chỉ có hai tầng, và đó không phải lựa chọn của màn hình admin.** `buildMenu` (bản port của
 * `HeaderComponent`) chỉ đọc mục gốc và con trực tiếp của chúng; một mục ở tầng thứ ba vẫn nằm
 * trong file nhưng **biến mất khỏi menu** mà không báo gì. Nên `MAX_DEPTH` ở đây là ràng buộc của
 * giao diện thật, không phải quy ước cho tiện.
 */

/** 0 = mục gốc, 1 = mục con. Sâu hơn nữa thì header không vẽ ra. */
export const MAX_DEPTH = 1;

/** `align` hợp lệ, theo đúng hai giá trị bản gốc dùng (xem `SIDE_LEFT` / `SIDE_RIGHT`). */
export const ALIGN_LEFT = 1;
export const ALIGN_RIGHT = 3;

/**
 * Một dòng trong danh sách phẳng của trình sửa.
 *
 * Không mang `parentId`: ở dạng phẳng, cha của một mục con **là mục gốc gần nhất phía trên nó**.
 * Nhờ vậy vòng lặp cha-con không diễn đạt được — không phải "được kiểm rồi chặn" mà là không tồn
 * tại. Phần kiểm vòng lặp ở dưới vẫn cần, vì endpoint nhận `parentId` thật chứ không nhận `depth`.
 */
export type FlatNode = {
  id: number;
  depth: 0 | 1;
};

/** Ba trường thật sẽ được ghi xuống cho một category. */
export type MenuAssignment = {
  id: number;
  parentId?: number;
  sortOrder: number;
  align?: number;
};

type MenuCategory = Pick<ClientCategory, "id" | "name" | "slug" | "parentId" | "sortOrder" | "align">;

function bySortOrder(a: MenuCategory, b: MenuCategory) {
  return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
}

/**
 * Dựng danh sách phẳng theo đúng thứ tự header đọc: mỗi mục gốc, ngay sau nó là các con của nó.
 *
 * Một mục có `parentId` trỏ tới id không tồn tại được coi là mục gốc, chứ không bị bỏ đi — dữ liệu
 * hỏng thì phải nhìn thấy trên màn hình để sửa, không phải biến mất khỏi trình sửa và ở lại trong
 * file.
 */
export function flattenMenu(categories: MenuCategory[]): FlatNode[] {
  const ids = new Set(categories.map((c) => c.id));
  const isRoot = (c: MenuCategory) => !c.parentId || !ids.has(c.parentId);

  const roots = categories.filter(isRoot).sort(bySortOrder);
  const flat: FlatNode[] = [];

  for (const root of roots) {
    flat.push({ id: root.id, depth: 0 });
    for (const child of categories.filter((c) => !isRoot(c) && c.parentId === root.id).sort(bySortOrder)) {
      flat.push({ id: child.id, depth: 1 });
    }
  }
  return flat;
}

/**
 * Sửa lại danh sách phẳng cho hợp lệ sau một lần kéo-thả.
 *
 * Chỉ có đúng một bất biến cần giữ: **dòng đầu tiên phải là mục gốc**. Một mục con nằm trên cùng
 * thì không có mục gốc nào ở phía trên để làm cha, và `assignmentsFrom` sẽ gán `parentId:
 * undefined` cho nó — tức là nó âm thầm trở thành mục gốc mà giao diện vẫn thụt vào như mục con.
 * Nâng nó lên ngay tại đây thì thứ nhìn thấy và thứ được ghi luôn khớp nhau.
 *
 * Từ bất biến đó suy ra phần còn lại: mọi mục con đều có ít nhất một dòng phía trên, và dòng gốc
 * gần nhất phía trên luôn tồn tại.
 */
export function normalizeFlat(rows: FlatNode[]): FlatNode[] {
  if (rows.length === 0 || rows[0].depth === 0) return rows;
  return [{ ...rows[0], depth: 0 }, ...rows.slice(1)];
}

/**
 * Danh sách phẳng → ba trường thật.
 *
 * `sortOrder` được đánh **theo tầng, không theo thứ tự phẳng**: mọi mục gốc lấy `1..R` theo thứ tự
 * của chúng, rồi mọi mục con lấy `R+1..n` theo thứ tự phẳng. Đây chính là cách CMS gốc đánh số —
 * bảy mục gốc mang 1-7, mười mục con mang 8-17 — và bám theo nó có một hệ quả cụ thể: mở màn hình
 * Menu rồi lưu mà không đổi gì sẽ ghi lại đúng những con số đang có, tức là **không sinh diff nào**.
 * Đánh số theo thứ tự phẳng cũng cho ra menu y hệt, nhưng lần lưu đầu tiên sẽ viết lại cả 17 dòng
 * và chôn thay đổi thật vào giữa một diff không ai đọc nổi.
 *
 * `buildMenu` sắp mục gốc theo `sortOrder`, rồi sắp con của từng mục gốc theo `sortOrder` — nên hai
 * cách đánh số cho cùng một menu; chọn cách của bản gốc là để dữ liệu không trôi đi vô cớ.
 */
export function assignmentsFrom(
  flat: FlatNode[],
  alignOf: (id: number) => number | undefined,
): MenuAssignment[] {
  const rootCount = flat.filter((node) => node.depth === 0).length;

  const out: MenuAssignment[] = [];
  let currentRoot: number | undefined;
  let roots = 0;
  let children = 0;

  for (const node of flat) {
    if (node.depth === 0) currentRoot = node.id;
    const sortOrder = node.depth === 0 ? ++roots : rootCount + ++children;

    out.push({
      id: node.id,
      parentId: node.depth === 0 ? undefined : currentRoot,
      sortOrder,
      align: alignOf(node.id),
    });
  }

  return out;
}

/* ------------------------------------------------------------------ kiểm tra */

/**
 * Kiểm một bộ gán nhận từ HTTP.
 *
 * Trình sửa không tạo nổi phần lớn những lỗi dưới đây (dạng phẳng chặn sẵn), nhưng endpoint là một
 * địa chỉ HTTP mà ai có phiên đăng nhập cũng gọi thẳng được — nên nó phải tự đứng vững, đúng như
 * `parseBody` của Task 05.
 *
 * Trả về danh sách câu lỗi đã viết cho người đọc; rỗng nghĩa là hợp lệ.
 */
export function validateAssignments(
  items: MenuAssignment[],
  categories: MenuCategory[],
): string[] {
  const errors: string[] = [];
  const known = new Map(categories.map((c) => [c.id, c]));
  const nameOf = (id: number) => known.get(id)?.name ?? `#${id}`;

  if (items.length === 0) return ["Danh sách menu rỗng"];

  const seen = new Set<number>();
  for (const item of items) {
    if (!Number.isInteger(item.id)) {
      errors.push(`Id không hợp lệ: ${JSON.stringify(item.id)}`);
      continue;
    }
    if (!known.has(item.id)) {
      errors.push(`Không có trang nào id ${item.id}`);
      continue;
    }
    if (seen.has(item.id)) errors.push(`Trang "${nameOf(item.id)}" xuất hiện hai lần`);
    seen.add(item.id);

    if (!Number.isInteger(item.sortOrder) || item.sortOrder < 0) {
      errors.push(`"${nameOf(item.id)}": thứ tự phải là số nguyên không âm`);
    }
    if (item.align !== undefined && item.align !== ALIGN_LEFT && item.align !== ALIGN_RIGHT) {
      errors.push(`"${nameOf(item.id)}": vị trí không hợp lệ`);
    }
  }

  // Thiếu một trang nghĩa là `parentId`/`sortOrder` của nó giữ giá trị cũ trong khi mọi trang khác
  // được đánh lại — kết quả là một cây nửa cũ nửa mới, sai theo cách rất khó nhìn ra.
  for (const category of categories) {
    if (!seen.has(category.id)) errors.push(`Thiếu trang "${category.name}" trong danh sách gửi lên`);
  }

  if (errors.length) return errors;

  const parentOf = new Map(items.map((item) => [item.id, item.parentId]));

  for (const item of items) {
    if (item.parentId === undefined || item.parentId === null) continue;

    if (!known.has(item.parentId)) {
      errors.push(`"${nameOf(item.id)}": trang cha id ${item.parentId} không tồn tại`);
      continue;
    }
    if (item.parentId === item.id) {
      errors.push(`"${nameOf(item.id)}" không thể là cha của chính nó`);
      continue;
    }

    // Đi ngược lên theo chuỗi cha. Hai thứ có thể sai: quay vòng, hoặc sâu quá hai tầng.
    // Giữ cả chuỗi chứ không chỉ một tập đã thăm, để câu báo lỗi chỉ ra được vòng lặp đi qua những
    // mục nào — "A quay lại chính nó" không cho người sửa biết phải gỡ ở đâu.
    const chain: number[] = [item.id];
    let cursor: number | undefined | null = item.parentId;
    let depth = 0;
    let cyclic = false;

    while (cursor !== undefined && cursor !== null) {
      if (chain.includes(cursor)) {
        const loop = [...chain, cursor].map((id) => `"${nameOf(id)}"`).join(" → ");
        errors.push(`Vòng lặp cha-con: ${loop}`);
        cyclic = true;
        break;
      }
      chain.push(cursor);
      depth += 1;
      cursor = parentOf.get(cursor);
    }

    if (!cyclic && depth > MAX_DEPTH) {
      errors.push(
        `"${nameOf(item.id)}" nằm sâu ${depth + 1} tầng. Menu header chỉ vẽ hai tầng, ` +
          `mục sâu hơn sẽ biến mất khỏi menu.`,
      );
    }
  }

  return errors;
}

/**
 * Áp bộ gán lên danh sách category, giữ nguyên mọi trường khác (kể cả `body`).
 *
 * `parentId` bị bỏ hẳn khoá khi là mục gốc, không phải đặt bằng `null`: dữ liệu CMS gốc viết mục gốc
 * bằng cách không có khoá đó, và `buildMenu` kiểm bằng `!c.parentId`.
 */
export function applyAssignments(
  categories: Category[],
  items: MenuAssignment[],
): Category[] {
  const byId = new Map(items.map((item) => [item.id, item]));

  return categories.map((category) => {
    const item = byId.get(category.id);
    if (!item) return category;

    const next: Category = { ...category, sortOrder: item.sortOrder };

    if (item.parentId === undefined || item.parentId === null) delete next.parentId;
    else next.parentId = item.parentId;

    if (item.align === undefined || item.align === null) delete next.align;
    else next.align = item.align;

    return next;
  });
}

/** Câu mô tả thay đổi cho nhật ký và lời nhắn commit. */
export function summarizeMenuChange(
  before: MenuCategory[],
  items: MenuAssignment[],
): string {
  const previous = new Map(before.map((c) => [c.id, c]));
  const moved: string[] = [];
  const reparented: string[] = [];
  const realigned: string[] = [];

  for (const item of items) {
    const old = previous.get(item.id);
    if (!old) continue;
    const name = old.name;
    if ((old.parentId ?? undefined) !== (item.parentId ?? undefined)) reparented.push(name);
    else if ((old.sortOrder ?? 0) !== item.sortOrder) moved.push(name);
    if ((old.align ?? undefined) !== (item.align ?? undefined)) realigned.push(name);
  }

  const parts: string[] = [];
  const list = (names: string[]) =>
    names.slice(0, 3).join(", ") + (names.length > 3 ? "…" : "");
  if (reparented.length) parts.push(`đổi cấp ${reparented.length} mục (${list(reparented)})`);
  if (moved.length) parts.push(`đổi thứ tự ${moved.length} mục (${list(moved)})`);
  if (realigned.length) parts.push(`đổi vị trí ${realigned.length} mục (${list(realigned)})`);

  if (parts.length === 0) return "Không có thay đổi";
  const sentence = parts.join(", ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
