import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, unknownFields } from "@/lib/admin-patch";
import { recordChange } from "@/lib/admin-sync";
import { getContent, writeContentFile } from "@/lib/content-store";
import {
  applyAssignments,
  summarizeMenuChange,
  validateAssignments,
  type MenuAssignment,
} from "@/lib/menu-tree";

/**
 * Ghi lại thứ tự và phân cấp menu header.
 *
 * Một endpoint cho cả cây, không phải một `PATCH` cho mỗi trang. Kéo một mục làm con của mục khác
 * đổi `sortOrder` của gần như mọi mục còn lại; gửi mười bảy yêu cầu riêng thì có mười bảy commit,
 * và nếu yêu cầu thứ chín hỏng thì menu đứng lại ở một trạng thái không ai định tạo ra. Ở đây là
 * một lần kiểm, một lần ghi, một lần commit.
 *
 * Hai tầng như mọi đường ghi khác: zod lo hình dạng, `validateAssignments` lo ngữ nghĩa (id có
 * thật, không trùng, không thiếu, không vòng lặp cha-con, không sâu quá hai tầng).
 */

const CATEGORIES_FILE = "src/data/categories.json";

const assignmentSchema = z.strictObject({
  id: z.number().int(),
  parentId: z.number().int().nullable().optional(),
  sortOrder: z.number().int().min(0),
  align: z.number().int().nullable().optional(),
});

export async function PUT(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ["items"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  const shape = z.array(assignmentSchema).safeParse(parsed.body.items);
  if (!shape.success) {
    return NextResponse.json(
      { error: "Danh sách menu sai hình dạng", messages: shape.error.issues.map((i) => i.message) },
      { status: 400 },
    );
  }

  // `null` là cách JSON diễn đạt "không có cha"; bên trong chỉ dùng `undefined`.
  const items: MenuAssignment[] = shape.data.map((item) => ({
    id: item.id,
    parentId: item.parentId ?? undefined,
    sortOrder: item.sortOrder,
    align: item.align ?? undefined,
  }));

  const { categories } = await getContent();

  const errors = validateAssignments(items, categories);
  if (errors.length) {
    return NextResponse.json(
      { error: "Cấu trúc menu không hợp lệ, chưa ghi gì xuống file", messages: errors },
      { status: 422 },
    );
  }

  const summary = summarizeMenuChange(categories, items);
  await writeContentFile("categories", applyAssignments(categories, items));

  const commit = await recordChange("menu", "menu", summary, [CATEGORIES_FILE]);

  // Menu nằm trong layout của site, nên phạm vi làm mới là cả layout — mọi trang đều mang nó.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, summary, commit });
}
