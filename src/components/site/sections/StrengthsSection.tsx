"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import QImg from "@/components/site/quasar/QImg";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useScreen } from "@/lib/screen";
import { DEFAULT_NO_IMAGE } from "@/lib/content";

/**
 * Port of the original `StrengthsSection.vue` (scope id `data-v-17992931`): the full-bleed
 * background band with a dark overlay, a centred white heading and a row of icon/title/summary
 * strength cards.
 *
 * The source ships two mutually exclusive item branches, and they are NOT the same markup:
 *  - `$q.screen.lt.sm` (<600px): an unclassed wrapper `div` holding an autoplaying, looping Swiper
 *    with one slide per item. Here the summary is bound with `innerHTML`, so the CMS string is
 *    rendered as HTML (`dangerouslySetInnerHTML`).
 *  - otherwise: `div.block-strengths` (a CSS grid) with one `div.col-12.col-md-4` per item. Here
 *    the summary goes through `toDisplayString`, i.e. plain text.
 * That inconsistency is in the original bundle and is reproduced verbatim.
 *
 * Likewise `minHeight` is only converted to px when it is literally a `number`; the CMS sends a
 * string on some pages, which the original passes straight through into `min-height` (an invalid
 * value that the browser drops). Kept as-is on purpose.
 *
 * All styling comes from the vendored `src/styles/site.css` (Swiper's own CSS included), so this
 * file adds no CSS and imports none.
 */

const V = "data-v-17992931";

const AUTOPLAY = { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true };

export type StrengthsSectionItem = {
  icon?: string;
  title?: string;
  content?: string;
  slug?: string;
};

export type StrengthsSectionProps = {
  title?: string;
  items?: StrengthsSectionItem[];
  backgroundImg?: string;
  minHeight?: string | number;
};

const DEFAULT_ITEMS: StrengthsSectionItem[] = [];

function ItemCard({
  item,
  ltMd,
  html,
}: {
  item: StrengthsSectionItem;
  ltMd: boolean;
  html: boolean;
}) {
  const Tag = item?.slug ? "a" : "div";

  return (
    <Tag
      {...{ [V]: "" }}
      className="item-card block full-width text-underline-none"
      href={item?.slug || undefined}
      target={item?.slug ? "_self" : undefined}
      rel={item?.slug ? "noopener" : undefined}
    >
      <div {...{ [V]: "" }} className={ltMd ? "q-pa-sm" : "q-pa-lg"}>
        <div {...{ [V]: "" }} className="svg-wrap text-white">
          {item.icon ? <QImg data-v={V} src={item.icon} alt="" className="icon svg-icon" /> : null}
        </div>
        <div
          {...{ [V]: "" }}
          className="text-center q-my-md text-weight-600 font-size-18 text-white"
        >
          {item.title}
        </div>
        {html ? (
          <div
            {...{ [V]: "" }}
            className="item-summary text-white"
            dangerouslySetInnerHTML={{ __html: item.content ?? "" }}
          />
        ) : (
          <div {...{ [V]: "" }} className="item-summary text-white">
            {item.content}
          </div>
        )}
      </div>
    </Tag>
  );
}

export default function StrengthsSection({
  title = "Triết lý thiết kế của Kiến Mộc Design",
  items = DEFAULT_ITEMS,
  backgroundImg = DEFAULT_NO_IMAGE,
  minHeight = 320,
}: StrengthsSectionProps) {
  const { ltSm, ltMd } = useScreen();
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");

  const sectionStyle = {
    opacity: 1,
    minHeight: typeof minHeight === "number" ? `${minHeight}px` : minHeight,
    backgroundImage: backgroundImg ? `url("${backgroundImg}")` : "none",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };

  return (
    <section
      {...{ [V]: "" }}
      ref={sectionRef}
      className="bazzo-strengths relative-position"
      style={sectionStyle}
    >
      <div {...{ [V]: "" }} className="bg-overlay absolute-full" />
      <div {...{ [V]: "" }} className="container q-px-md q-px-xl-lg relative-position">
        <div {...{ [V]: "" }} className="q-mb-lg">
          <h2
            {...{ [V]: "" }}
            className="heading-title text-uppercase text-weight-600 text-center text-white"
          >
            {title}
          </h2>
        </div>
        {ltSm ? (
          <div {...{ [V]: "" }}>
            <Swiper
              {...{ [V]: "" }}
              modules={[Autoplay]}
              loop
              speed={1000}
              autoplay={AUTOPLAY}
            >
              {items.map((item, index) => (
                <SwiperSlide {...{ [V]: "" }} key={index}>
                  <ItemCard item={item} ltMd={ltMd} html />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        ) : (
          <div {...{ [V]: "" }} className="block-strengths">
            {items.map((item, index) => (
              <div {...{ [V]: "" }} key={index} className="col-12 col-md-4">
                <ItemCard item={item} ltMd={ltMd} html={false} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
