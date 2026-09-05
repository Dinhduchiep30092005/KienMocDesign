import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/video
export const metadata: Metadata = categoryMetadata("video");

export default function Page() {
  return <CategoryPage slug="video" />;
}
