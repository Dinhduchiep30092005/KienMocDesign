"use client";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { DEFAULT_NO_IMAGE } from "@/lib/content";

/**
 * Port of nutdesign.vn's `BannerOverlay.vue` (scope `data-v-6a61e1b4`): a full-bleed banner image
 * with a dark overlay and centred title/content, entering with `fadeInUp` on first intersection.
 */

const V = "data-v-6a61e1b4";

export type BannerOverlayProps = {
  title?: string;
  content?: string;
  image?: string;
  height?: string | number;
};

export default function BannerOverlay({
  title = "Tiêu Đề",
  content = "<p>Mô tả</p>",
  image = DEFAULT_NO_IMAGE,
  height = 72,
}: BannerOverlayProps) {
  const ref = useIntersectAnimate<HTMLElement>("fadeInUp");

  return (
    <section
      ref={ref}
      {...{ [V]: "" }}
      className="banner-box relative-position"
      style={{ height: height + "vh" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...{ [V]: "" }} src={image} alt="Banner" className="banner-image" />
      <div {...{ [V]: "" }} className="overlay-custom absolute-full" />
      <div
        {...{ [V]: "" }}
        className="absolute-full flex flex-center column text-center text-white"
      >
        <h1 {...{ [V]: "" }} className="text-weight-600 word-break">
          {title}
        </h1>
        <div
          {...{ [V]: "" }}
          className="text-body1 word-break"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </section>
  );
}
