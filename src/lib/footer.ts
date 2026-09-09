import type { FooterContent, FooterLink, FooterSocial } from "./types";

/**
 * Chân trang: danh sách icon cho phép, phép kiểm, và câu tóm tắt thay đổi.
 *
 * File thuần, không `node:` gì cả — `Footer` render ở trình duyệt, form admin kiểm lúc gõ, endpoint
 * kiểm lúc ghi; cả ba dùng chung đúng một bản luật. Cùng lối tách như `floating-buttons.ts`.
 *
 * ## Vì sao icon là danh sách chọn, không phải ô gõ
 *
 * `icon` là **tên lớp CSS**. Toàn bộ ràng buộc pixel-perfect của bản clone dựa trên việc người biên
 * tập đổi được nội dung chứ không đổi được markup hay class, nên một ô gõ tự do ở đây chính là cánh
 * cửa đó mở sẵn — và nó còn im lặng: gõ sai một chữ thì icon không hiện, không có lỗi nào cả.
 *
 * Mười lựa chọn dưới đây đều đã đối chiếu với `site.css`: cả Font Awesome 5 lẫn 6 (Brands và Free)
 * được vendored trong đó, và mỗi lớp ở đây đều có khai báo thật. `fa-telegram` và `fa-zalo` **không**
 * có nên không nằm trong danh sách — cho chọn một icon mà site không vẽ được là cho chọn một ô trống.
 *
 * Bốn giá trị đầu giữ nguyên **từng ký tự** như bản gốc đang ghi, kể cả việc hai cái đầu dùng tiền
 * tố `fab` (kiểu FA5) còn hai cái sau dùng `fa-brands` (kiểu FA6). Bản gốc viết lẫn hai kiểu; chuẩn
 * hoá lại cho "sạch" sẽ làm HTML lệch khỏi bản gốc, đúng thứ không được phép.
 */
export const SOCIAL_ICONS: { value: string; label: string }[] = [
  { value: "fab fa-facebook-f", label: "Facebook" },
  { value: "fab fa-youtube", label: "YouTube" },
  { value: "fa-brands fa-tiktok", label: "TikTok" },
  { value: "fa-brands fa-behance", label: "Behance" },
  { value: "fa-brands fa-instagram", label: "Instagram" },
  { value: "fa-brands fa-linkedin-in", label: "LinkedIn" },
  { value: "fa-brands fa-x-twitter", label: "X (Twitter)" },
  { value: "fa-brands fa-pinterest", label: "Pinterest" },
  { value: "fa-brands fa-whatsapp", label: "WhatsApp" },
  { value: "fa-brands fa-threads", label: "Threads" },
];

const ICON_VALUES = new Set(SOCIAL_ICONS.map((icon) => icon.value));

/**
 * Trần số icon và số liên kết hỗ trợ.
 *
 * Không phải giới hạn kỹ thuật mà là giới hạn của bố cục: hàng icon nằm trong một cột hẹp và không
 * xuống dòng đẹp quá tám cái; cột "Hỗ trợ khách hàng" là một chồng liên kết dọc, dài hơn sáu thì
 * chân trang cao vống lên so với ba cột còn lại.
 */
export const MAX_SOCIALS = 8;
export const MAX_SUPPORT_LINKS = 6;

/**
 * Giao thức được phép cho liên kết ở chân trang.
 *
 * Cùng luật với nút liên hệ nổi: `javascript:` là lý do có danh sách cho phép thay vì chỉ kiểm "có
 * giống URL không".
 */
const ALLOWED_HREF = /^(tel:|mailto:|https?:\/\/|\/)/i;

export type FooterIssues = Record<string, string>;

/** Độ dài tối đa của một ô chữ — đủ rộng cho câu thật, đủ chặt để không ai dán cả bài viết vào. */
const MAX_TEXT = 200;

function checkText(
  issues: FooterIssues,
  key: string,
  value: string | undefined,
  label: string,
  { required = true, max = MAX_TEXT }: { required?: boolean; max?: number } = {},
): void {
  const text = value?.trim() ?? "";
  if (!text) {
    if (required) issues[key] = `${label} không được để trống`;
    return;
  }
  if (text.length > max) issues[key] = `${label} quá dài (tối đa ${max} ký tự)`;
}

function checkHref(issues: FooterIssues, key: string, value: string | undefined, label: string): void {
  const href = value?.trim() ?? "";
  if (!href) {
    issues[key] = `${label} không được để trống`;
    return;
  }
  if (/\s/.test(href)) {
    issues[key] = `${label} không được chứa khoảng trắng`;
    return;
  }
  if (!ALLOWED_HREF.test(href)) {
    issues[key] = `${label} phải bắt đầu bằng tel:, mailto:, http://, https:// hoặc /`;
  }
}

/**
 * Lỗi của cả chân trang, khoá theo đường dẫn field (`socials.1.href`, `teamLink.label`).
 *
 * Form admin tra theo đúng khoá đó để hiện thông báo ngay dưới ô tương ứng, y như `FieldRenderer`
 * của trình sửa khối.
 */
export function validateFooter(footer: FooterContent): FooterIssues {
  const issues: FooterIssues = {};

  checkText(issues, "brandHeading", footer.brandHeading, "Tiêu đề cột 1");
  checkText(issues, "openingHours", footer.openingHours, "Giờ mở cửa", { required: false });
  checkText(issues, "mapLabel", footer.mapLabel, "Nhãn nút bản đồ");
  checkHref(issues, "mapHref", footer.mapHref, "Liên kết bản đồ");

  checkText(issues, "socialHeading", footer.socialHeading, "Tiêu đề cột 2");
  checkText(issues, "supportHeading", footer.supportHeading, "Tiêu đề cột 3");
  checkText(issues, "bookingHeading", footer.bookingHeading, "Tiêu đề cột 4");
  checkText(issues, "bookingIntro", footer.bookingIntro, "Đoạn giới thiệu đặt lịch", {
    required: false,
    max: 400,
  });

  checkText(issues, "teamLink.label", footer.teamLink?.label, "Nhãn dòng đội ngũ");
  checkHref(issues, "teamLink.href", footer.teamLink?.href, "Liên kết dòng đội ngũ");
  checkText(issues, "directorLine", footer.directorLine, "Dòng phụ trách", { required: false });
  checkText(issues, "copyright", footer.copyright, "Dòng bản quyền");

  /* --- mạng xã hội --- */

  const socials = footer.socials ?? [];
  if (socials.length > MAX_SOCIALS) {
    issues.socials = `Tối đa ${MAX_SOCIALS} icon; đang có ${socials.length}.`;
  }
  const seen = new Set<string>();
  socials.forEach((social, index) => {
    const id = social.id?.trim() ?? "";
    if (!id) issues[`socials.${index}.id`] = "Thiếu mã icon";
    else if (seen.has(id)) issues[`socials.${index}.id`] = `Mã icon bị trùng: ${id}`;
    seen.add(id);

    checkHref(issues, `socials.${index}.href`, social.href, "Liên kết");
    // Không nằm trong danh sách nghĩa là một lớp CSS do người gọi tự bịa — xem doc comment đầu file.
    if (!ICON_VALUES.has(social.icon?.trim() ?? "")) {
      issues[`socials.${index}.icon`] = "Chọn một biểu tượng trong danh sách";
    }
  });

  /* --- liên kết hỗ trợ --- */

  const links = footer.supportLinks ?? [];
  if (links.length > MAX_SUPPORT_LINKS) {
    issues.supportLinks = `Tối đa ${MAX_SUPPORT_LINKS} liên kết; đang có ${links.length}.`;
  }
  links.forEach((link, index) => {
    checkText(issues, `supportLinks.${index}.label`, link.label, "Nhãn liên kết");
    checkHref(issues, `supportLinks.${index}.href`, link.href, "Liên kết");
  });

  return issues;
}

/** Mã icon mới, không trùng mã nào đang có. */
export function nextSocialId(socials: FooterSocial[]): string {
  const taken = new Set(socials.map((social) => social.id));
  let n = socials.length + 1;
  while (taken.has(`social-${n}`)) n += 1;
  return `social-${n}`;
}

export function emptySupportLink(): FooterLink {
  return { label: "", href: "/" };
}

/* ------------------------------------------------------------------ tóm tắt thay đổi */

/** Nhãn tiếng Việt của từng ô chữ, để câu tóm tắt đọc được mà không phải tra tên trường. */
const FIELD_LABELS: Record<string, string> = {
  brandHeading: "tiêu đề cột 1",
  openingHours: "giờ mở cửa",
  mapLabel: "nhãn nút bản đồ",
  mapHref: "liên kết bản đồ",
  socialHeading: "tiêu đề cột 2",
  supportHeading: "tiêu đề cột 3",
  bookingHeading: "tiêu đề cột 4",
  bookingIntro: "đoạn đặt lịch",
  directorLine: "dòng phụ trách",
  copyright: "dòng bản quyền",
};

/**
 * Câu mô tả thay đổi, cho nhật ký và lời nhắn commit.
 *
 * Nói rõ **cái gì** đổi chứ không chỉ "đã sửa chân trang": nhật ký chỉ có ích khi nó trả lời được
 * câu "hôm qua ai đổi gì" mà không phải mở diff của một file JSON.
 */
export function summarizeFooterChange(before: FooterContent, after: FooterContent): string {
  const parts: string[] = [];

  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    const a = before[key as keyof FooterContent];
    const b = after[key as keyof FooterContent];
    if (typeof a === "string" && typeof b === "string" && a !== b) parts.push(`sửa ${label}`);
  }

  if (JSON.stringify(before.teamLink) !== JSON.stringify(after.teamLink)) {
    parts.push("sửa dòng đội ngũ");
  }

  const beforeSocials = before.socials ?? [];
  const afterSocials = after.socials ?? [];
  if (JSON.stringify(beforeSocials) !== JSON.stringify(afterSocials)) {
    const diff = afterSocials.length - beforeSocials.length;
    parts.push(
      diff > 0
        ? `thêm ${diff} icon mạng xã hội`
        : diff < 0
          ? `xoá ${-diff} icon mạng xã hội`
          : "sửa icon mạng xã hội",
    );
  }

  const beforeLinks = before.supportLinks ?? [];
  const afterLinks = after.supportLinks ?? [];
  if (JSON.stringify(beforeLinks) !== JSON.stringify(afterLinks)) {
    const diff = afterLinks.length - beforeLinks.length;
    parts.push(
      diff > 0
        ? `thêm ${diff} liên kết hỗ trợ`
        : diff < 0
          ? `xoá ${-diff} liên kết hỗ trợ`
          : "sửa liên kết hỗ trợ",
    );
  }

  if (parts.length === 0) return "Không có thay đổi";
  const sentence = parts.join(", ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
