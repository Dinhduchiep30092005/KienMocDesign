"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useResolveItems } from "@/components/site/ContentProvider";
import QBtn from "@/components/site/quasar/QBtn";
import QIcon from "@/components/site/quasar/QIcon";
import QImg from "@/components/site/quasar/QImg";
import { DEFAULT_NO_IMAGE } from "@/lib/content";
import { normalizedLink } from "@/lib/link";
import { useScreen } from "@/lib/screen";

const V = "data-v-2d0ca412";

export type NewsFeatureProps = {
  title?: string;
  content?: string;
  /** `["post-1", …]` ids (dữ liệu thật có lẫn `null`), hoặc mảng thẻ đã sẵn sàng. */
  items?: (string | null)[] | object[];
  button?: { name?: string; slug?: string } | null;
};

/**
 * Port của `NewsFeature.vue` (scope id `data-v-2d0ca412`): khối "dự án khác" đóng lại mỗi trang chi
 * tiết — tiêu đề, mô tả HTML, lưới ba thẻ dự án, và một nút tuỳ chọn.
 *
 * **Đoạn mô tả của thẻ đến từ `body` của bài được trỏ tới, không phải `description`.** Bản gốc parse
 * `body` ngay trên trình duyệt, tìm khối đầu tiên có `props.content` rồi gỡ thẻ HTML. Bản port tính
 * sẵn ở máy chủ thành `excerpt` (xem `bodyExcerpt()` trong `lib/content.ts`) vì gửi cả `body` của
 * 77 dự án xuống trình duyệt là hơn nửa megabyte JSON mỗi trang để lấy ba dòng chữ. Chuỗi render ra
 * giống hệt.
 *
 * **Dòng "Chi tiết" là `<span>`, còn bản gốc để `<a>` — đây là chỗ duy nhất cố tình lệch, và lý do
 * đáng ghi lại.** Bản gốc render một `router-link` *lồng bên trong* `router-link` bọc cả thẻ. Trên
 * nutdesign.vn nó tồn tại thật trong DOM, vì Vue dựng DOM bằng JavaScript nên không đi qua bộ phân
 * tích HTML. Bản clone thì render HTML ở máy chủ, mà bộ phân tích HTML **tự đóng** thẻ `<a>` ngoài
 * ngay khi gặp `<a>` lồng — DOM trình duyệt dựng ra sẽ khác hẳn chuỗi đã gửi, và React sẽ báo lệch
 * hydrate. Nói cách khác, DOM của bản gốc ở đây là thứ HTML tĩnh không diễn đạt được.
 *
 * Đổi lại, không mất gì: `href` bên trong của bản gốc là đường dẫn **tương đối** (`du-an/<slug>`),
 * nên từ `/du-an/a` nó trỏ tới `/du-an/du-an/b` — một liên kết hỏng ngay trên chính site gốc (đã
 * kiểm chứng trên DOM thật). Thẻ ngoài vẫn là liên kết đúng tới `/<slug>`, phủ toàn bộ vùng bấm, và
 * `.link-custom` chỉ đặt `transition`/`opacity` nên `<span>` hiện ra giống từng pixel.
 */
export default function NewsFeature({
  title = "Tiêu đề",
  content = "<strong>NUT</strong> – Mô tả",
  items = [],
  button = null,
}: NewsFeatureProps) {
  const screen = useScreen();
  const headRef = useIntersectAnimate<HTMLDivElement>("fadeInUp");
  const gridRef = useIntersectAnimate<HTMLDivElement>("fadeInUp");
  const buttonRef = useIntersectAnimate<HTMLDivElement>("fadeInUp");

  const resolveItems = useResolveItems();
  const resolved = useMemo(() => resolveItems(items), [items, resolveItems]);

  return (
    <section
      {...{ [V]: "" }}
      // Hai dấu cách khi ở nhánh `ltMd` là của bản gốc: `normalizeClass` nối mảng bằng một dấu
      // cách, còn chuỗi trong mảng đã sẵn có một dấu cách đầu (`" q-pa-sm"`).
      className={"text-grey-10" + (screen.ltMd ? "  q-pa-sm" : " q-pa-md")}
    >
      <div
        {...{ [V]: "" }}
        className={"q-mx-auto " + (screen.ltMd ? "w-100" : "elementor-container")}
      >
        <div {...{ [V]: "" }} ref={headRef} className="text-center q-mb-xl">
          <h2 {...{ [V]: "" }} className="heading-title text-weight-600 q-mb-md">
            {title}
          </h2>
          <p
            {...{ [V]: "" }}
            className="text-weight-regular"
            dangerouslySetInnerHTML={{ __html: content ?? "" }}
          />
        </div>
        <div {...{ [V]: "" }} ref={gridRef} className="block-feature-news q-mb-xl">
          {resolved.map((item, index) => (
            <div {...{ [V]: "" }} key={index}>
              <Link
                {...{ [V]: "" }}
                href={"/" + item.slug}
                className="card card-new bg-white full-height flex cursor-pointer text-underline-none text-black"
              >
                <div {...{ [V]: "" }} className="relative overflow-hidden box-image w-100">
                  <QImg
                    src={item.backgroundImg || DEFAULT_NO_IMAGE}
                    alt={"Ảnh " + item.name}
                    className="img-custom w-100"
                    data-v={V}
                  />
                </div>
                <div {...{ [V]: "" }} className="q-px-md q-pt-md q-pb-lg text-left w-100">
                  <p
                    {...{ [V]: "" }}
                    className="font-size-16 text-weight-600 q-mb-sm ellipsis-2-lines"
                  >
                    {item.name}
                  </p>
                  <p
                    {...{ [V]: "" }}
                    className="text-grey-10 q-mb-sm ellipsis-3-lines text-justify"
                  >
                    {item.excerpt ?? ""}
                  </p>
                  <div {...{ [V]: "" }} className="q-my-md">
                    <span
                      {...{ [V]: "" }}
                      className="link-custom text-weight-600 text-grey-10 text-underline-none"
                    >
                      {" Chi tiết "}
                      <QIcon name="keyboard_double_arrow_right" data-v={V} />
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
        {button ? (
          <div {...{ [V]: "" }} ref={buttonRef} className="text-center">
            <QBtn
              className="btn-dark q-mt-md q-px-xl"
              href={normalizedLink(button.slug)}
              label={button.name}
              rounded
              design="unelevated"
              data-v={V}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
