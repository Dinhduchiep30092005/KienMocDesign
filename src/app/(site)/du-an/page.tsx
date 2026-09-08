import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/du-an
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("du-an");
}

export default function Page() {
  return <CategoryPage slug="du-an" />;
}
