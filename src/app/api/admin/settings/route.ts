import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, unknownFields } from "@/lib/admin-patch";
import { recordChange } from "@/lib/admin-sync";
import {
  CONTACT_FIELDS,
  mergeContactEntries,
  summarizeContactChange,
  validateContactDrafts,
  type ContactDraft,
} from "@/lib/contact-schema";
import { getContent, writeContentFile } from "@/lib/content-store";

/**
 * Ghi lại thông tin liên hệ (`contact.json`) — email, điện thoại, địa chỉ, địa chỉ nhúng bản đồ.
 *
 * Cùng hai tầng như các đường ghi khác: zod lo hình dạng, `contact-schema.ts` lo định dạng từng
 * kiểu. Phần định dạng nằm ở file thuần đó chứ không phải ở đây, để form trong `/admin/settings`
 * chạy đúng những phép kiểm này ngay lúc gõ — không có chuyện ô nhập báo xanh rồi máy chủ từ chối.
 */

const CONTACT_FILE = "src/data/contact.json";

const draftSchema = z.strictObject({
  type: z.number().int(),
  name: z.string().max(200),
  detail: z.string().max(2000),
  isDisplay: z.boolean(),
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

  const shape = z.array(draftSchema).safeParse(parsed.body.items);
  if (!shape.success) {
    return NextResponse.json(
      { error: "Dữ liệu sai hình dạng", messages: shape.error.issues.map((i) => i.message) },
      { status: 400 },
    );
  }

  const drafts: ContactDraft[] = shape.data;

  // Form chỉ phụ trách bốn kiểu. Một kiểu lạ gửi tới đây không phải dữ liệu cần giữ mà là dấu hiệu
  // người gọi đang ghi thứ màn hình không kiểm — từ chối, đúng như quy ước của các endpoint khác.
  const managed = new Set(CONTACT_FIELDS.map((field) => field.type));
  const unknownTypes = drafts.filter((draft) => !managed.has(draft.type)).map((d) => d.type);
  if (unknownTypes.length) {
    return NextResponse.json(
      { error: `Màn hình này không quản kiểu liên hệ: ${unknownTypes.join(", ")}` },
      { status: 400 },
    );
  }

  const duplicates = drafts
    .map((draft) => draft.type)
    .filter((type, index, all) => all.indexOf(type) !== index);
  if (duplicates.length) {
    return NextResponse.json(
      { error: `Kiểu liên hệ bị lặp: ${[...new Set(duplicates)].join(", ")}` },
      { status: 400 },
    );
  }

  const issues = validateContactDrafts(drafts);
  if (Object.keys(issues).length) {
    return NextResponse.json(
      {
        error: "Thông tin chưa hợp lệ, chưa ghi gì xuống file",
        issues,
        messages: Object.entries(issues).map(([key, message]) => `${key}: ${message}`),
      },
      { status: 422 },
    );
  }

  const { contactInfo } = await getContent();
  const merged = mergeContactEntries(contactInfo, drafts);
  const summary = summarizeContactChange(contactInfo, merged);

  // `contact.json` có hình dạng `{ data: [...] }`, khác hai file kia — `writeContentFile` giữ đúng
  // kiểu tuần tự hoá của riêng nó (minified, có ký tự xuống dòng cuối).
  await writeContentFile("contact", { data: merged });

  const commit = await recordChange("settings", "contact", summary, [CONTACT_FILE]);

  // Chân trang nằm trong layout, và khối bản đồ đọc cùng dữ liệu này — phạm vi là cả layout.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, summary, commit, items: merged });
}
