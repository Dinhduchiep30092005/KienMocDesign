import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/tin-tuc
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("tin-tuc");
}

export default function Page() {
  return <CategoryPage slug="tin-tuc" />;
}
