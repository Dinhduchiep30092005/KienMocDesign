import type { Metadata } from "next";
import CategoryPage, { categoryMetadata } from "@/components/site/CategoryPage";

// Clone of https://nutdesign.vn/tin-tuc

/**
 * Trang duy nhất trong 17 trang không còn tĩnh vĩnh viễn, và chỉ vì một lý do: khối `NewsList` ở
 * đây chạy ở chế độ tự động, nên danh sách bài phụ thuộc vào **thời điểm** — một bài hẹn giờ tới
 * hạn phải tự xuất hiện mà không cần ai bấm gì. Bản prerender thì không biết thời gian đã trôi.
 *
 * 60 giây là mức đủ: xuất bản tay đã gọi `revalidatePath` nên hiện ra ngay lập tức; vòng đời này
 * chỉ để lo cho trường hợp hẹn giờ. 16 trang còn lại không đổi, vẫn tĩnh hoàn toàn.
 */
export const revalidate = 60;

export function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("tin-tuc");
}

export default function Page() {
  return <CategoryPage slug="tin-tuc" />;
}
