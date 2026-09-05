import type { Metadata } from "next";
import DynamicRenderer from "./DynamicRenderer";
import { getCategory } from "@/lib/content";

/**
 * One CMS category = one page. Route files are thin wrappers around this so every cloned pathname
 * is an explicit `page.tsx` (no dynamic segments), matching the source URLs exactly.
 */
export default function CategoryPage({ slug }: { slug: string }) {
  const category = getCategory(slug);
  return <DynamicRenderer body={category.body} />;
}

/** Mirrors the per-route <title>/<meta name="description"> the original server injects. */
export function categoryMetadata(slug: string): Metadata {
  const category = getCategory(slug);
  const title = "Kiến Mộc Design | " + category.name.trim();
  const description = category.description || category.name;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Kiến Mộc Design",
      images: category.backgroundImg ? [category.backgroundImg] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: category.backgroundImg ? [category.backgroundImg] : undefined,
    },
  };
}
