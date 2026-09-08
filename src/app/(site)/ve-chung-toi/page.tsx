import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/ve-chung-toi
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("ve-chung-toi");
}

export default function Page() {
  return <CategoryPage slug="ve-chung-toi" />;
}
