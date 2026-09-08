import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/dich-vu
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("dich-vu");
}

export default function Page() {
  return <CategoryPage slug="dich-vu" />;
}
