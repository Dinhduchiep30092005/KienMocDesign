"use client";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useMapUrl } from "@/components/site/ContentProvider";

export type MapSectionProps = {
  mapUrl?: string;
  height?: string | number;
};

/**
 * Port of the original `MapSection.vue` — the Google Maps embed strip. This component had no
 * scoped stylesheet and therefore no `data-v-…` scope id, so none is emitted; it relies purely
 * on the global Quasar utility classes.
 *
 * `mapUrl` là **ghi đè cho riêng một trang**, không phải nơi cất địa chỉ. Không truyền thì lấy
 * theo `contact.json` qua `useMapUrl()` — cùng nguồn với `ContactMapSection`, nên đổi địa chỉ ở
 * màn hình Cài đặt là đổi cho cả 16 khối bản đồ trên site. Trước đây chỗ này rơi về một hằng số
 * cứng, khiến ba trang phớt lờ Cài đặt mà vẫn hiện ra một bản đồ trông bình thường.
 */
export default function MapSection({
  mapUrl,
  height = 66,
}: MapSectionProps) {
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const inherited = useMapUrl();

  // Rỗng cũng là kế thừa, không phải "tắt bản đồ": trình sửa ghi `""` khi người dùng xoá trắng ô,
  // trong khi dữ liệu CMS lại vắng hẳn key — hai cách viết cùng một ý, đúng như quy ước `isBlank()`.
  const override = typeof mapUrl === "string" ? mapUrl.trim() : "";
  const src = override || inherited;

  return (
    <section ref={sectionRef} className="flex flex-center overflow-hidden">
      {src !== "" ? (
        <iframe
          src={src}
          width="100%"
          style={{ border: 0, height: height + "vh" }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : null}
    </section>
  );
}
