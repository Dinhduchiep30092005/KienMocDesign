import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/chung-cu
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("chung-cu");
}

export default function Page() {
  return <CategoryPage slug="chung-cu" />;
}
