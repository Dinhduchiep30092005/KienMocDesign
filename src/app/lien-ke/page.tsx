import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/lien-ke
export const metadata: Metadata = categoryMetadata("lien-ke");

export default function Page() {
  return <CategoryPage slug="lien-ke" />;
}
