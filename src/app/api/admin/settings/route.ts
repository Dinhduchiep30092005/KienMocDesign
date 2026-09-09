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
import { summarizeButtonsChange, validateFloatingButtons } from "@/lib/floating-buttons";
import { listMedia, listOriginalAssetImages } from "@/lib/media";
import type { FloatingButton } from "@/lib/types";

/**
 * Màn hình Cài đặt ghi hai thứ: thông tin liên hệ (`contact.json`) và các nút liên hệ nổi
 * (`floating-buttons.json`).
 *
 * Một endpoint cho cả hai, không phải hai. Người biên tập bấm Lưu một lần thì phải được một lần
 * commit; tách đôi sẽ cho hai commit cho một thao tác, và một trạng thái nửa vời nếu cái thứ hai
 * hỏng. Cả hai đều được **kiểm xong hết** trước khi có file nào bị chạm tới.
 *
 * Hai tầng như mọi đường ghi khác: zod lo hình dạng, hai module thuần (`contact-schema.ts`,
 * `floating-buttons.ts`) lo ràng buộc — đúng những hàm mà form gọi lúc gõ.
 */

const CONTACT_FILE = "src/data/contact.json";
const BUTTONS_FILE = "src/data/floating-buttons.json";

const draftSchema = z.strictObject({
  type: z.number().int(),
  name: z.string().max(200),
  detail: z.string().max(2000),
  isDisplay: z.boolean(),
});

const buttonSchema = z.strictObject({
  id: z.string().min(1).max(60),
  title: z.string().max(200),
  href: z.string().max(2000),
  icon: z.string().max(500),
});

export async function PUT(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ["items", "buttons"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  const shape = z
    .strictObject({ items: z.array(draftSchema), buttons: z.array(buttonSchema) })
    .safeParse({ items: parsed.body.items, buttons: parsed.body.buttons });
  if (!shape.success) {
    return NextResponse.json(
      { error: "Dữ liệu sai hình dạng", messages: shape.error.issues.map((i) => i.message) },
      { status: 400 },
    );
  }

  const drafts: ContactDraft[] = shape.data.items;
  const buttons: FloatingButton[] = shape.data.buttons;

  // Form chỉ phụ trách bốn kiểu liên hệ. Một kiểu lạ gửi tới đây không phải dữ liệu cần giữ mà là
  // dấu hiệu người gọi đang ghi thứ màn hình không kiểm — từ chối, đúng quy ước của các endpoint kia.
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

  const contactIssues = validateContactDrafts(drafts);

  // Ảnh icon phải có thật, và đọc lại từ đĩa ngay lúc ghi: tab admin có thể mở từ sáng, trong lúc
  // đó ảnh có thể đã bị xoá ở màn hình Thư viện.
  const [media, assets] = await Promise.all([listMedia(), listOriginalAssetImages()]);
  const images = new Set([...media.map((item) => item.url), ...assets]);
  const buttonIssues = validateFloatingButtons(buttons, images);

  if (Object.keys(contactIssues).length || Object.keys(buttonIssues).length) {
    return NextResponse.json(
      {
        error: "Thông tin chưa hợp lệ, chưa ghi gì xuống file",
        issues: contactIssues,
        buttonIssues,
        messages: [
          ...Object.entries(contactIssues).map(([key, message]) => `Liên hệ · ${key}: ${message}`),
          ...Object.entries(buttonIssues).map(([key, message]) => `Icon · ${key}: ${message}`),
        ],
      },
      { status: 422 },
    );
  }

  const { contactInfo, floatingButtons } = await getContent();
  const merged = mergeContactEntries(contactInfo, drafts);

  const summaries = [
    summarizeContactChange(contactInfo, merged),
    summarizeButtonsChange(floatingButtons, buttons),
  ].filter((line) => line !== "Không có thay đổi");
  const summary = summaries.length ? summaries.join("; ") : "Không có thay đổi";

  // `contact.json` có hình dạng `{ data: [...] }`, khác file kia — `writeContentFile` giữ đúng kiểu
  // tuần tự hoá riêng của từng file.
  await writeContentFile("contact", { data: merged });
  await writeContentFile("floatingButtons", buttons);

  const commit = await recordChange("settings", "contact", summary, [CONTACT_FILE, BUTTONS_FILE]);

  // Chân trang và các nút nổi đều nằm trong layout — phạm vi làm mới là cả layout.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, summary, commit, items: merged, buttons });
}
