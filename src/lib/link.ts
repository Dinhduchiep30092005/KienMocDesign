/**
 * Port of the site's `normalizedLink` helper: an absolute URL on the same origin collapses to its
 * pathname, an off-site URL is kept as-is, anything else is treated as a site-relative slug.
 * An empty value becomes "#", exactly as in the original.
 */
export function normalizedLink(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "#";
  const value = raw.trim();
  if (!value) return "#";
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.hostname === "nutdesign.vn" || url.hostname === "www.nutdesign.vn") {
        return url.pathname || "/";
      }
      return value;
    } catch {
      /* fall through */
    }
  }
  return "/" + value.replace(/^\/+/, "");
}

/**
 * The original routes "home" and "trang-chu" to "/". The user asked that both the logo and the
 * "TRANG CHỦ" menu entry land on the cloned homepage, so this is the single place that decides it.
 */
export function categoryHref(slug: string): string {
  const clean = String(slug || "").trim().replace(/^\/+|\/+$/g, "").toLowerCase();
  if (!clean || clean === "home" || clean === "trang-chu") return "/";
  return "/" + clean;
}
