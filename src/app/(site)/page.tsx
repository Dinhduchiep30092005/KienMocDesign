import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/
// The header logo and the "TRANG CHỦ" menu entry both point here, as requested.
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("home");
}

export default function Page() {
  return <CategoryPage slug="home" />;
}
