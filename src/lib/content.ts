import categoriesData from "@/data/categories.json";
import postsData from "@/data/posts.json";
import contactData from "@/data/contact.json";
import type { Category, ContactInfo, ListItem, Post } from "./types";

/**
 * Snapshots of nutdesign.vn's public CMS API, taken at clone time:
 *   GET /api/public/category          -> categories.json (body[] already JSON-parsed)
 *   GET /api/public/service/detail?id -> posts.json      (card fields only)
 *   GET /api/public/contact-info      -> contact.json
 * The clone never calls the live site.
 */
export const categories = categoriesData as unknown as Category[];
export const posts = postsData as unknown as Post[];
export const contactInfo = (contactData as { data: ContactInfo[] }).data;

export const CONTACT_TYPE = {
  email: 0,
  phone: 1,
  address: 2,
  website: 3,
  mapUrl: 4,
} as const;

export const DEFAULT_MAP_URL =
  "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7450.612577166632!2d105.767518!3d20.980356!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad000a190fc9%3A0x232c9a6e56b3cda8!2zQ8O0bmcgdHkgVE5ISCBLaeG6v24gVHLDumMgJiBO4buZaSBUaOG6pXQgTlVUIERlc2lnbg!5e0!3m2!1svi!2sus!4v1763627868891!5m2!1svi!2sus";

export const DEFAULT_NO_IMAGE = "/assets/defaultNoImage_large-DToltCLk.png";

export function getCategory(slug: string): Category {
  const found = categories.find((c) => c.slug === slug);
  if (!found) throw new Error("Unknown category slug: " + slug);
  return found;
}

/**
 * Port of the shared `loadByIds` used by ProjectSearch / ListProject / NewsList: ids arrive as
 * "post-<id>" or "cat-<id>" strings and resolve, in the given order, against posts or categories.
 * An array of plain objects is passed through untouched, same as the original.
 */
export function resolveItems(ids: unknown): ListItem[] {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  if (typeof ids[0] === "object" && ids[0] !== null) return ids as ListItem[];

  const out: ListItem[] = [];
  for (const raw of ids) {
    if (typeof raw !== "string") continue;
    if (raw.startsWith("post-")) {
      const id = Number(raw.slice(5));
      const post = posts.find((p) => p.id === id);
      if (post) out.push({ id: post.id, name: post.name, slug: post.slug, backgroundImg: post.backgroundImg });
    } else if (raw.startsWith("cat-")) {
      const id = Number(raw.slice(4));
      const cat = categories.find((c) => c.id === id);
      if (cat) out.push({ id: cat.id, name: cat.name, slug: cat.slug, backgroundImg: cat.backgroundImg });
    }
  }
  return out;
}
