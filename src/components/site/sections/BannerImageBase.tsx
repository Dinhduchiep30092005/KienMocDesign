"use client";

import type { CSSProperties } from "react";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import QImg from "@/components/site/quasar/QImg";
import { DEFAULT_NO_IMAGE } from "@/lib/content";

/**
 * Port of nutdesign.vn's `BannerImageBase.vue` (scope `data-v-62698c0c`): an optional heading, a
 * width/height-capped QImg banner, and an optional rich-text description block, entering with
 * `fadeInUp` on first intersection.
 */

const V = "data-v-62698c0c";

export type BannerImageBaseProps = {
  backgroundImg?: string;
  title?: string;
  descriptionImage?: string;
  alignContent?: string;
  maxWidth?: string | number;
  maxHeight?: string | number;
};

/** Mirrors the original's `v => typeof v === "number" ? `${v}px` : v`. */
function toCssSize(value: string | number) {
  return typeof value === "number" ? `${value}px` : value;
}

export default function BannerImageBase({
  backgroundImg = DEFAULT_NO_IMAGE,
  title = "Tiêu đề",
  descriptionImage = "",
  alignContent = "left",
  maxWidth = "100%",
  maxHeight = "none",
}: BannerImageBaseProps) {
  const ref = useIntersectAnimate<HTMLElement>("fadeInUp");

  const style = {
    "--banner-max-width": toCssSize(maxWidth),
    "--banner-max-height": toCssSize(maxHeight),
  } as CSSProperties;

  return (
    <section ref={ref} {...{ [V]: "" }} className="banner-box" style={style}>
      {title ? (
        <h2
          {...{ [V]: "" }}
          className="heading-title text-weight-600 q-mb-md word-break text-center"
        >
          {title}
        </h2>
      ) : null}
      <div {...{ [V]: "" }} className="image-container">
        <QImg src={backgroundImg} alt="Banner" className="banner-image" data-v={V} />
      </div>
      {descriptionImage != "<br>" ? (
        <div
          {...{ [V]: "" }}
          className="q-mt-md description-box"
          style={{ textAlign: alignContent as CSSProperties["textAlign"] }}
        >
          <div {...{ [V]: "" }} dangerouslySetInnerHTML={{ __html: descriptionImage }} />
        </div>
      ) : null}
    </section>
  );
}
