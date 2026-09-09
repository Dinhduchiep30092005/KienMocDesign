"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import QImg from "@/components/site/quasar/QImg";
import QPagination from "@/components/site/quasar/QPagination";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { DEFAULT_NO_IMAGE } from "@/lib/content";
import { useBlogCards, useResolveItems } from "@/components/site/ContentProvider";
import { useScreen } from "@/lib/screen";

const V = "data-v-062435b8";

export type NewsListProps = {
  /** `["post-1", "cat-2", …]` ids, or already-resolved card objects. */
  items?: string[] | object[];
  perPage?: number | string;
};

/**
 * Port of the original `NewsList.vue` (scope id `data-v-062435b8`): the paginated 3-up news grid
 * on `/tin-tuc`. The original resolved its `items` ids through `loadByIds` against the CMS; the
 * clone resolves them synchronously against the snapshotted payloads via `resolveItems`.
 *
 * **Chế độ tự động (Task 08).** `items` rỗng nghĩa là "lấy các bài blog mới nhất" thay vì "không
 * hiện gì". Bản gốc không có chế độ này vì bản gốc không có blog: khối này được người biên tập chỉ
 * định cứng từng bài, nên mỗi lần đăng bài mới lại phải quay vào sửa danh sách — và trang tin tức
 * quên cập nhật là chuyện xảy ra ngay ở lần đăng thứ hai.
 *
 * Markup không đổi một ký tự nào giữa hai chế độ: cả hai nhánh chỉ khác ở chỗ mảng thẻ đến từ đâu.
 * Đó là điều giữ cho khối này vẫn là bản port pixel-perfect khi có ai đó chọn tay trở lại.
 */
export default function NewsList({ items = [], perPage = 6 }: NewsListProps) {
  const screen = useScreen();
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const [page, setPage] = useState(1);
  const firstRender = useRef(true);

  const resolveItems = useResolveItems();
  const blogCards = useBlogCards();
  const resolved = useMemo(
    () => (items.length === 0 ? blogCards : resolveItems(items)),
    [blogCards, items, resolveItems],
  );
  const size = Number(perPage);
  const maxPage = Math.ceil(resolved.length / size);
  const pageItems = resolved.slice((page - 1) * size, page * size);

  // The original watches `page` and, after `nextTick`, scrolls back to the top.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [page]);

  return (
    <section
      {...{ [V]: "" }}
      ref={sectionRef}
      className={"news-box" + (screen.ltMd ? " q-pa-lg" : " q-pa-xl")}
    >
      <div {...{ [V]: "" }} className="block-news">
        {pageItems.map((item, index) => (
          <div {...{ [V]: "" }} key={index}>
            <Link
              {...{ [V]: "" }}
              href={"/" + item.slug}
              className="link-custom text-underline-none text-black"
            >
              <div {...{ [V]: "" }} className="news-image-box">
                <QImg
                  src={item.backgroundImg || DEFAULT_NO_IMAGE}
                  alt={"Ảnh " + item.name}
                  className="news-image"
                  data-v={V}
                />
              </div>
              <p {...{ [V]: "" }} className="news-title q-mt-md ellipsis-2-lines">
                {item.name}
              </p>
            </Link>
          </div>
        ))}
      </div>
      {pageItems.length === 0 ? (
        <div {...{ [V]: "" }} className="text-center">
          {" "}
          Không có tin tức được hiển thị, hãy chọn tin tức.{" "}
        </div>
      ) : null}
      {pageItems.length > 0 ? (
        <div {...{ [V]: "" }} className="flex justify-center q-mt-xl q-pt-lg">
          <QPagination modelValue={page} max={maxPage} onChange={setPage} />
        </div>
      ) : null}
    </section>
  );
}
