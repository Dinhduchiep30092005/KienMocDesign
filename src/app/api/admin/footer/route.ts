import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, unknownFields } from "@/lib/admin-patch";
import { recordChange } from "@/lib/admin-sync";
import { getContent, writeContentFile } from "@/lib/content-store";
import { summarizeFooterChange, validateFooter } from "@/lib/footer";
import type { FooterContent } from "@/lib/types";

/**
 * Ghi nội dung chân trang — dùng chung cho mọi trang.
 *
 * Hai tầng, đúng như đường ghi của khối nội dung: zod trả lời "có đúng hình dạng để ghi xuống JSON
 * không", rồi `validateFooter` của `footer.ts` kiểm ràng buộc thật. Tầng thứ hai **không** được
 * chép lại thành luật zod — một bản luật, ba nơi gọi (form, endpoint, và phép thử).
 *
 * `strictObject` ở mọi tầng: khoá lạ bị từ chối 400 chứ không lặng lẽ bỏ đi. Với chân trang điều đó
 * còn quan trọng hơn chỗ khác — `className` lọt được vào file này là lọt vào **mọi** trang của site
 * cùng lúc.
 */
const linkSchema = z.strictObject({
  label: z.string().max(200),
  href: z.string().max(2000),
});

const socialSchema = z.strictObject({
  id: z.string().min(1).max(60),
  href: z.string().max(2000),
  icon: z.string().max(120),
});

const footerSchema = z.strictObject({
  brandHeading: z.string().max(200),
  openingHours: z.string().max(200),
  mapLabel: z.string().max(200),
  mapHref: z.string().max(2000),
  socialHeading: z.string().max(200),
  socials: z.array(socialSchema).max(20),
  supportHeading: z.string().max(200),
  supportLinks: z.array(linkSchema).max(20),
  bookingHeading: z.string().max(200),
  bookingIntro: z.string().max(400),
  teamLink: linkSchema,
  directorLine: z.string().max(200),
  copyright: z.string().max(200),
});

export async function PUT(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ["footer"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  const shape = footerSchema.safeParse(parsed.body.footer);
  if (!shape.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu sai hình dạng",
        messages: shape.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      },
      { status: 400 },
    );
  }

  // Cắt trắng ở đây, một lần, thay vì bắt mỗi ô nhập tự nhớ: người biên tập dán một đường dẫn kèm
  // khoảng trắng cuối là chuyện thường, và một `href` thừa dấu cách là một liên kết hỏng im lặng.
  const footer: FooterContent = {
    ...shape.data,
    brandHeading: shape.data.brandHeading.trim(),
    openingHours: shape.data.openingHours.trim(),
    mapLabel: shape.data.mapLabel.trim(),
    mapHref: shape.data.mapHref.trim(),
    socialHeading: shape.data.socialHeading.trim(),
    socials: shape.data.socials.map((social) => ({
      id: social.id.trim(),
      href: social.href.trim(),
      icon: social.icon.trim(),
    })),
    supportHeading: shape.data.supportHeading.trim(),
    supportLinks: shape.data.supportLinks.map((link) => ({
      label: link.label.trim(),
      href: link.href.trim(),
    })),
    bookingHeading: shape.data.bookingHeading.trim(),
    bookingIntro: shape.data.bookingIntro.trim(),
    teamLink: { label: shape.data.teamLink.label.trim(), href: shape.data.teamLink.href.trim() },
    directorLine: shape.data.directorLine.trim(),
    copyright: shape.data.copyright.trim(),
  };

  const issues = validateFooter(footer);
  if (Object.keys(issues).length) {
    return NextResponse.json(
      {
        error: "Nội dung chân trang chưa hợp lệ, chưa ghi gì xuống file",
        issues,
        messages: Object.entries(issues).map(([key, message]) => `${key}: ${message}`),
      },
      { status: 422 },
    );
  }

  const previous = (await getContent()).footer;
  const summary = summarizeFooterChange(previous, footer);

  await writeContentFile("footer", footer);
  const commit = await recordChange("footer", "footer", summary, ["src/data/footer.json"]);

  // Chân trang nằm trong layout nên nó có mặt ở **mọi** trang: phạm vi làm mới là cả layout, không
  // phải một đường dẫn nào cụ thể.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, footer, summary, commit });
}
