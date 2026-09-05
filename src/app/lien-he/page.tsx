import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/lien-he
export const metadata: Metadata = categoryMetadata("lien-he");

export default function Page() {
  return <CategoryPage slug="lien-he" />;
}
