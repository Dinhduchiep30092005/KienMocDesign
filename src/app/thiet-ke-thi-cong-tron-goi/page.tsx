import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/thiet-ke-thi-cong-tron-goi
export const metadata: Metadata = categoryMetadata("thiet-ke-thi-cong-tron-goi");

export default function Page() {
  return <CategoryPage slug="thiet-ke-thi-cong-tron-goi" />;
}
