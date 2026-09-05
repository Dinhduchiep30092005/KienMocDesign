import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/bao-hanh-va-bao-tri
export const metadata: Metadata = categoryMetadata("bao-hanh-va-bao-tri");

export default function Page() {
  return <CategoryPage slug="bao-hanh-va-bao-tri" />;
}
