import { categoryHref } from "@/lib/link";
import type { ClientCategory } from "@/lib/types";

/**
 * Port of HeaderComponent's `buildTree` + `mapMenu`:
 *  - side  = category.align, falling back to (id % 2 ? LEFT : RIGHT)
 *  - a child with align === RIGHT becomes an image "categories" entry, otherwise a plain "col" link
 *  - plain children are chunked into 3 columns when there are more than 7, otherwise 1
 *
 * One addition to the port: categories with `isDisplay === false` are left out. The original's
 * bundle never filters on that flag — its CMS only ever returned displayed categories, so the
 * frontend had nothing to filter — but the flag is the one the CMS labels "Trạng thái hiển thị",
 * and /admin toggles it. Every category in the snapshot is displayed, so the rendered menu is
 * unchanged; hiding one now actually removes it from the header. Note this hides the menu entry
 * only: the page itself still answers on its own URL (draft state arrives in Task 05).
 */
const isVisible = (c: ClientCategory) => c.isDisplay !== false;

export const SIDE_LEFT = 1;
export const SIDE_RIGHT = 3;

export type MenuLink = { label: string; slug: string; img?: string };
export type MenuGroup = { col?: MenuLink[]; categories?: MenuLink[] };
export type MenuEntry = {
  key: string;
  label: string;
  slug: string;
  side: number;
  childrens?: MenuGroup[];
};

function chunk(items: MenuLink[], parts = 3): MenuLink[][] {
  const size = Math.ceil(items.length / parts);
  const out: MenuLink[][] = [];
  for (let i = 0; i < parts; i++) {
    const slice = items.slice(i * size, (i + 1) * size);
    if (slice.length) out.push(slice);
  }
  return out;
}

export function buildMenu(categories: ClientCategory[]): MenuEntry[] {
  const roots = categories
    .filter((c) => !c.parentId && isVisible(c))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return roots.map((root) => {
    const entry: MenuEntry = {
      key: root.slug,
      label: root.name,
      slug: categoryHref(root.slug),
      side: root.align || (Number(root.id) % 2 ? SIDE_LEFT : SIDE_RIGHT),
    };

    const children = categories
      .filter((c) => c.parentId === root.id && isVisible(c))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    if (children.length) {
      const cols: MenuLink[] = [];
      const cards: MenuLink[] = [];
      for (const child of children) {
        const link = { label: child.name, slug: categoryHref(child.slug), img: child.backgroundImg };
        if (child.align === SIDE_RIGHT) cards.push(link);
        else cols.push({ label: link.label, slug: link.slug });
      }
      entry.childrens = [];
      if (cols.length) {
        for (const group of chunk(cols, cols.length > 7 ? 3 : 1)) entry.childrens.push({ col: group });
      }
      if (cards.length) entry.childrens.push({ categories: cards });
    }

    return entry;
  });
}
