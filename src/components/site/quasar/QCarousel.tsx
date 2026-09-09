"use client";

import type { ReactNode } from "react";

import QBtn from "@/components/site/quasar/QBtn";
import QIcon from "@/components/site/quasar/QIcon";

/**
 * Port markup của QCarousel ở đúng cấu hình `GallerySlider` dùng: `animated swipeable infinite
 * arrows`, ngang, không padding, không navigation.
 *
 * Chuỗi lớp lấy từ DOM thật của nutdesign.vn:
 * `q-carousel q-panel-parent q-carousel--without-padding q-carousel--arrows-horizontal`, bên trong
 * là `.q-carousel__slides-container` → `.q-panel.scroll` → slide đang hiện. Chỉ **một** slide có mặt
 * trong DOM tại một thời điểm, giống bản gốc — 113 ảnh của trang nhiều ảnh nhất không cùng nằm đó.
 *
 * Hai nút mũi tên là QBtn `round flat dense` với `color` lấy từ `controlColor`, đặt trong
 * `.q-carousel__control.q-carousel__arrow…`. Vì `infinite` bật, cả hai nút luôn hiện.
 */
export default function QCarousel({
  modelValue,
  count,
  height,
  controlColor,
  onUpdateModelValue,
  children,
  "data-v": scope,
}: {
  modelValue: number;
  count: number;
  height?: string;
  controlColor?: string;
  onUpdateModelValue: (value: number) => void;
  children: ReactNode;
  "data-v"?: string;
}) {
  const scopeAttr = scope ? { [scope]: "" } : {};
  const step = (delta: number) => {
    if (count <= 0) return;
    onUpdateModelValue((modelValue + delta + count) % count);
  };

  return (
    <div
      className="q-carousel q-panel-parent q-carousel--without-padding q-carousel--arrows-horizontal"
      style={height ? { height } : undefined}
      {...scopeAttr}
    >
      <div className="q-carousel__slides-container">
        <div className="q-panel scroll" role="tabpanel">
          {children}
        </div>
      </div>
      <div className="q-carousel__control q-carousel__arrow q-carousel__prev-arrow q-carousel__prev-arrow--horizontal absolute flex flex-center">
        <QBtn
          design="flat"
          round
          dense
          className={controlColor ? "text-" + controlColor : undefined}
          onClick={() => step(-1)}
        >
          <QIcon name="chevron_left" />
        </QBtn>
      </div>
      <div className="q-carousel__control q-carousel__arrow q-carousel__next-arrow q-carousel__next-arrow--horizontal absolute flex flex-center">
        <QBtn
          design="flat"
          round
          dense
          className={controlColor ? "text-" + controlColor : undefined}
          onClick={() => step(1)}
        >
          <QIcon name="chevron_right" />
        </QBtn>
      </div>
    </div>
  );
}
