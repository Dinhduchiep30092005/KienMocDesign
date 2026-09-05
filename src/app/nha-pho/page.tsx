import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/nha-pho
export const metadata: Metadata = categoryMetadata("nha-pho");

export default function Page() {
  return <CategoryPage slug="nha-pho" />;
}
