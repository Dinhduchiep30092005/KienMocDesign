import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/dich-vu
export const metadata: Metadata = categoryMetadata("dich-vu");

export default function Page() {
  return <CategoryPage slug="dich-vu" />;
}
