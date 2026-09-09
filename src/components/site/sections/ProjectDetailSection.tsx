"use client";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useScreen } from "@/lib/screen";

const V = "data-v-2f865aa0";

export type ProjectDetailSectionProps = {
  title?: string;
  content?: string | null;
  image?: string | null;
  descriptionImage?: string | null;
  reverse?: boolean | null;
};

/**
 * Port của `ProjectDetailSection.vue` (scope id `data-v-2f865aa0`): dải hai cột mở đầu phần mô tả
 * của mỗi trang chi tiết dự án — chữ một bên, ảnh cùng chú thích bên kia.
 *
 * Vài điểm là *của bản gốc*, không phải sơ suất khi port:
 *
 * - Tiêu đề nằm trong `<h1>`, không phải `<h2>` như các dải khác. Trên trang chi tiết thì đúng: đây
 *   mới là tiêu đề chính của trang.
 * - Ảnh là thẻ `<img>` trần chứ không phải QImg, nên **không** có ô giữ tỉ lệ. Chiều cao do chính
 *   ảnh quyết định, và khung sẽ nhảy một nhịp khi ảnh tải xong.
 * - Cột trái chỉ thêm `q-px-xl` khi màn hình từ `md` trở lên; dưới ngưỡng đó không có đệm ngang.
 * - `reverse` chỉ đảo `flex-direction` qua lớp `.row.reverse`. Dữ liệu thật chỉ có `false` và
 *   `null`, nên nhánh đảo hiện chưa chạy trên trang nào.
 *
 * Cột trái mang `fadeInLeft`, cột phải mang `fadeInRight`; `<section>` gốc không mang directive nào.
 */
export default function ProjectDetailSection({
  title = "Tiêu đề",
  content = null,
  image = null,
  descriptionImage = "",
  reverse = false,
}: ProjectDetailSectionProps) {
  const screen = useScreen();
  const leftRef = useIntersectAnimate<HTMLDivElement>("fadeInLeft");
  const rightRef = useIntersectAnimate<HTMLDivElement>("fadeInRight");

  return (
    <section {...{ [V]: "" }} className="content-image-block overflow-hidden">
      <div {...{ [V]: "" }} className="container">
        <div {...{ [V]: "" }} className={"row" + (reverse ? " reverse" : "")}>
          <div
            {...{ [V]: "" }}
            ref={leftRef}
            className={"col left q-pb-md" + (screen.ltMd ? "" : " q-px-xl")}
          >
            <h1 {...{ [V]: "" }} className="title">
              {title}
            </h1>
            <div
              {...{ [V]: "" }}
              className="content"
              dangerouslySetInnerHTML={{ __html: content ?? "" }}
            />
          </div>
          <div {...{ [V]: "" }} ref={rightRef} className="col right">
            <div {...{ [V]: "" }} className="image-wrapper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...{ [V]: "" }} src={image ?? undefined} alt={"Ảnh " + (title || "")} />
            </div>
            <div {...{ [V]: "" }} className="image-desc q-mt-md">
              <div {...{ [V]: "" }} dangerouslySetInnerHTML={{ __html: descriptionImage ?? "" }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
