import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/video
export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("video");
}

export default function Page() {
  return <CategoryPage slug="video" />;
}
