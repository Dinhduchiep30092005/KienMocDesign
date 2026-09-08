import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/duplex
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("duplex");
}

export default function Page() {
  return <CategoryPage slug="duplex" />;
}
