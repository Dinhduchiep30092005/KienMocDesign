import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, readText, unknownFields } from "@/lib/admin-patch";
import { getContent, writeContentFile } from "@/lib/content-store";

/**
 * Simple field edits for one page (CMS category). The `body` block array is deliberately NOT
 * writable here — that is the block editor's job in Task 04, and letting it through a loosely
 * validated PATCH is how a malformed block reaches `DynamicRenderer` and blanks a public page.
 */
const ALLOWED = ["name", "isDisplay", "sortOrder"] as const;

export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ALLOWED);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép sửa trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  const { slug } = await params;
  const { categories } = await getContent();
  const target = categories.find((c) => c.slug === slug);
  if (!target) {
    return NextResponse.json({ error: `Không tìm thấy trang "${slug}"` }, { status: 404 });
  }

  const changes: { name?: string; isDisplay?: boolean; sortOrder?: number } = {};

  if ("name" in parsed.body) {
    const name = readText(parsed.body.name);
    if (name === null) {
      return NextResponse.json({ error: "Tên trang không được để trống" }, { status: 400 });
    }
    changes.name = name;
  }

  if ("isDisplay" in parsed.body) {
    if (typeof parsed.body.isDisplay !== "boolean") {
      return NextResponse.json({ error: "isDisplay phải là true hoặc false" }, { status: 400 });
    }
    changes.isDisplay = parsed.body.isDisplay;
  }

  if ("sortOrder" in parsed.body) {
    const sortOrder = parsed.body.sortOrder;
    if (typeof sortOrder !== "number" || !Number.isInteger(sortOrder) || sortOrder < 0) {
      return NextResponse.json(
        { error: "Thứ tự phải là số nguyên không âm" },
        { status: 400 },
      );
    }
    changes.sortOrder = sortOrder;
  }

  if (Object.keys(changes).length === 0) {
    return NextResponse.json({ error: "Không có trường nào để cập nhật" }, { status: 400 });
  }

  const updated = categories.map((c) => (c.slug === slug ? { ...c, ...changes } : c));
  await writeContentFile("categories", updated);

  // The header menu is built in the site layout from every category, so any of these fields can
  // change every page at once. Revalidating the layout is the only correct scope.
  revalidatePath("/", "layout");

  // Only the applied changes come back — the caller refreshes to get the new server-rendered row,
  // and echoing the whole category would drag its `body` blocks through the response for nothing.
  return NextResponse.json({ ok: true, changes });
}
