import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/gioi-thieu
export const metadata: Metadata = categoryMetadata("gioi-thieu");

export default function Page() {
  return <CategoryPage slug="gioi-thieu" />;
}
