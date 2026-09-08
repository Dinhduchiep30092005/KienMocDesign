import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/doi-ngu-kien-truc-su
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("doi-ngu-kien-truc-su");
}

export default function Page() {
  return <CategoryPage slug="doi-ngu-kien-truc-su" />;
}
