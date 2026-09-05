import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/chung-cu
export const metadata: Metadata = categoryMetadata("chung-cu");

export default function Page() {
  return <CategoryPage slug="chung-cu" />;
}
