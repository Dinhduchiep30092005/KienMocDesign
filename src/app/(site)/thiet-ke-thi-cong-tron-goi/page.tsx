import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/thiet-ke-thi-cong-tron-goi
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("thiet-ke-thi-cong-tron-goi");
}

export default function Page() {
  return <CategoryPage slug="thiet-ke-thi-cong-tron-goi" />;
}
