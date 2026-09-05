"use client";

import QBtn from "@/components/site/quasar/QBtn";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useScreen } from "@/lib/screen";
import { normalizedLink } from "@/lib/link";

const V = "data-v-618820db";

export type IntroSectionProps = {
  title?: string;
  content?: string;
  maxWidth?: string | number;
  button?: { name?: string; slug?: string } | null;
  dark?: boolean;
  /**
   * The CMS sends this on several pages, but the original SFC never declared it — so it lands in
   * `attrs` and is ignored. Accepted here purely to mirror that, never applied.
   */
  fontSizeTitle?: string | number;
};

/**
 * Port of the original `IntroSection.vue` (scope id `data-v-618820db`): the centred
 * heading + rich-text block used for the "Câu chuyện thương hiệu" / "Quy trình làm việc"
 * style intros, with an optional dark variant and an optional CTA button.
 */
export default function IntroSection({
  title = "Tiêu đề",
  content = "Mô tả",
  maxWidth = 900,
  button = null,
  dark = false,
}: IntroSectionProps) {
  const screen = useScreen();
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const href = normalizedLink(button?.slug);

  const sectionClass = [dark ? "bg-dark-custom text-white" : "", screen.ltMd ? "q-px-md" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <section {...{ [V]: "" }} ref={sectionRef} className={sectionClass}>
      <div {...{ [V]: "" }} className="block-intro">
        <div
          {...{ [V]: "" }}
          className="q-mx-auto"
          style={{ maxWidth: screen.ltMd ? "100%" : maxWidth + "px" }}
        >
          <h2
            {...{ [V]: "" }}
            className="heading-title text-weight-600 text-uppercase text-center word-break"
          >
            {title}
          </h2>
          <div
            {...{ [V]: "" }}
            className="content-html q-pb-md word-break"
            dangerouslySetInnerHTML={{ __html: content }}
          />
          {button ? (
            <div {...{ [V]: "" }} className="text-center rounded-borders">
              <QBtn
                data-v={V}
                className={
                  "q-mt-md q-px-xl bg-white text-black " + (dark ? "btn-light" : "btn-dark")
                }
                rounded
                internal
                href={href}
                label={button.name}
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
