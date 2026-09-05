"use client";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { DEFAULT_NO_IMAGE } from "@/lib/content";

const V = "data-v-9bf0f522";

export type ImageContentSectionProps = {
  image?: string;
  title?: string;
  content?: string;
  imagePosition?: string;
  reverse?: boolean | string;
  contentCenter?: boolean | string;
};

/**
 * Port of the original `ImageContentSection.vue` (scope id `data-v-9bf0f522`): the two-column
 * image + rich-text band used for the "Tầm nhìn" / "Sứ mệnh" / "Giá trị cốt lõi" rows, with the
 * image on either side, an optional reversed wrap order, and an optional 6/6 centred split.
 *
 * The two columns each carry `v-intersect-animate`; the root `<section>` deliberately does not.
 */
export default function ImageContentSection({
  image = DEFAULT_NO_IMAGE,
  title = "Tiêu đề",
  content = "Mô tả",
  imagePosition = "left",
  reverse = false,
  contentCenter = false,
}: ImageContentSectionProps) {
  const imageColClass = `col-12 ${contentCenter ? "col-md-6" : "col-md-8"}`;
  const textColClass = `col-12 ${contentCenter ? "col-md-6" : "col-md-4"}`;

  const isLeft = imagePosition.toLocaleLowerCase() === "left";
  const isRight = imagePosition.toLocaleLowerCase() === "right";

  const imageRef = useIntersectAnimate<HTMLDivElement>(isLeft ? "fadeInLeft" : "fadeInRight");
  const textRef = useIntersectAnimate<HTMLDivElement>(isLeft ? "fadeInRight" : "fadeInLeft");

  return (
    <section
      {...{ [V]: "" }}
      className={"row bg-grey-2 overflow-hidden" + (reverse ? " flex-wrap-reverse" : "")}
    >
      {isLeft ? (
        <div {...{ [V]: "" }} ref={imageRef} className={imageColClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...{ [V]: "" }} src={image} alt={"Ảnh " + title} className="section-image" />
        </div>
      ) : null}
      <div {...{ [V]: "" }} ref={textRef} className={textColClass + " col-12 flex"}>
        <div {...{ [V]: "" }} className="flex q-py-md q-px-xl items-center content-center">
          {title ? (
            <div {...{ [V]: "" }} className="w-100">
              <h2
                {...{ [V]: "" }}
                className="section-title text-uppercase text-weight-600 q-mb-md word-break"
              >
                {title}
              </h2>
            </div>
          ) : null}
          <div
            {...{ [V]: "" }}
            className="section-content word-break"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </div>
      </div>
      {isRight ? (
        <div {...{ [V]: "" }} ref={imageRef} className={imageColClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...{ [V]: "" }} src={image} alt="image" className="section-image" />
        </div>
      ) : null}
    </section>
  );
}
