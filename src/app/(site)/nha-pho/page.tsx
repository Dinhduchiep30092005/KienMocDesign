import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/nha-pho
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("nha-pho");
}

export default function Page() {
  return <CategoryPage slug="nha-pho" />;
}
