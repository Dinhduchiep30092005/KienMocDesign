import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/du-an-thuc-te
export const metadata: Metadata = categoryMetadata("du-an-thuc-te");

export default function Page() {
  return <CategoryPage slug="du-an-thuc-te" />;
}
