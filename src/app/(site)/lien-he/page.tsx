import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/lien-he
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("lien-he");
}

export default function Page() {
  return <CategoryPage slug="lien-he" />;
}
