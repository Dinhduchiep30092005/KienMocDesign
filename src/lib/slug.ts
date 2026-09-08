/**
 * Slug rules for the admin's quick-edit forms and the write APIs behind them.
 *
 * Kept free of `node:` imports so the form can reject a bad slug before it is sent and the API can
 * reject the same one again — the client check is a convenience, the server check is the rule.
 *
 * Category slugs are a single segment (`du-an`), because each one maps to an explicit route folder.
 * Post slugs are a path (`tin-tuc/xu-huong-noi-that-hien-dai-2025`) — all 77 in the snapshot carry
 * their section as a first segment, so the rule allows several segments joined by `/`.
 */
// Upper case is allowed because the live data uses it: `du-an/lumiere-evergreen-thiet-ke-II` is a
// real post slug, and a rule that rejected it would block every quick edit of that post — the form
// resubmits the slug it prefilled. What the rule does forbid is whitespace, diacritics, and
// anything else that would not survive a URL.
const SEGMENT = "[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*";

const CATEGORY_SLUG = new RegExp(`^${SEGMENT}$`);
const POST_SLUG = new RegExp(`^${SEGMENT}(?:/${SEGMENT})*$`);

export function isValidCategorySlug(slug: string): boolean {
  return CATEGORY_SLUG.test(slug);
}

export function isValidPostSlug(slug: string): boolean {
  return POST_SLUG.test(slug);
}

/** The message the form and the API both show, so the two never disagree. */
export const POST_SLUG_HINT =
  "Slug chỉ gồm chữ cái không dấu, số và dấu gạch ngang, các phần cách nhau bằng dấu /.";

/** Best-effort suggestion from a Vietnamese title; the operator can still edit it. */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .replace(/-?\/-?/g, "/");
}
