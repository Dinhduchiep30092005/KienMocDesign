import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/hinh-anh-thiet-ke
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("hinh-anh-thiet-ke");
}

export default function Page() {
  return <CategoryPage slug="hinh-anh-thiet-ke" />;
}
