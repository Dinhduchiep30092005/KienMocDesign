import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/bao-hanh-va-bao-tri
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("bao-hanh-va-bao-tri");
}

export default function Page() {
  return <CategoryPage slug="bao-hanh-va-bao-tri" />;
}
