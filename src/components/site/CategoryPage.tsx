import type { Metadata } from "next";
import DynamicRenderer from "./DynamicRenderer";
import { getCategory } from "@/lib/content-store";

/**
 * One CMS category = one page. Route files are thin wrappers around this so every cloned pathname
 * is an explicit `page.tsx` (no dynamic segments), matching the source URLs exactly.
 *
 * Async since the snapshot is read from disk at request/build time rather than imported.
 */
export default async function CategoryPage({ slug }: { slug: string }) {
  const category = await getCategory(slug);
  return <DynamicRenderer body={category.body} />;
}

/** Mirrors the per-route <title>/<meta name="description"> the original server injects. */
export async function categoryMetadata(slug: string): Promise<Metadata> {
  const category = await getCategory(slug);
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
