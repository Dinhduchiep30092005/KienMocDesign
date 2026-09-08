"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import QIcon from "@/components/site/quasar/QIcon";
import QImg from "@/components/site/quasar/QImg";
import QPagination from "@/components/site/quasar/QPagination";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { DEFAULT_NO_IMAGE } from "@/lib/content";
import { useResolveItems } from "@/components/site/ContentProvider";
import { useScreen } from "@/lib/screen";

/**
 * Port of the original `ListProject.vue` — scope id `data-v-21516fc6`, confirmed in the shipped
 * bundle as `gM = De(hM, [["__scopeId", "data-v-21516fc6"]])` right after `__name:"ListProject"`.
 *
 * The paginated 2-up project grid used by every sub-category page (`/chung-cu`, `/lien-ke`,
 * `/nha-pho`, `/duplex`, `/du-an-thuc-te`, `/hinh-anh-thiet-ke`).
 *
 * The source ships two mutually exclusive card branches and they are NOT the same markup:
 *  - `$q.screen.gt.sm` (>=600px): the whole card is one `router-link.project-card` holding the
 *    image plus a hover `div.overlay-custom` with a white chip, the white title and an `add` icon.
 *  - otherwise: a `router-link.project-card` holding `div.relative-position.cursor-pointer` around
 *    the image and a separate caption block below it with an outlined chip and the dark title.
 *
 * `projects` arrives as `["post-12", "cat-9", …]` ids which the original resolved through
 * `loadByIds` against the CMS; the clone resolves them synchronously via `resolveItems`.
 * `perPage` arrives as a *string* from the CMS ("12"), so it goes through `Number()` exactly as
 * the original's `computed(() => Number(props.perPage))` did.
 *
 * All styling comes from the vendored `src/styles/site.css`; this file adds no CSS.
 */

const V = "data-v-21516fc6";

export type ListProjectProps = {
  /** `["post-1", "cat-2", …]` ids, or already-resolved card objects. */
  projects?: string[] | object[];
  perPage?: string | number;
};

/**
 * Markup of Quasar's QChip in the two shapes this component uses. QChip's own class computed is
 * `"q-chip row inline no-wrap items-center" + (outline === false && color ? ` bg-${color}` : "")
 *  + (((outline && color) || textColor) ? ` text-${…} q-chip--colored` : "")
 *  + (outline ? " q-chip--outline" : "")`, with the user class merged after it. Neither call site
 * is clickable, selected, dense, square or sized, so every other branch is off.
 */
function Chip({ colorClass, className, children }: { colorClass: string; className: string; children: ReactNode }) {
  return (
    <div
      {...{ [V]: "" }}
      className={`q-chip row inline no-wrap items-center ${colorClass} q-chip--colored q-chip--outline ${className}`}
    >
      <div className="q-chip__content col row no-wrap items-center q-anchor--skip">{children}</div>
    </div>
  );
}

export default function ListProject({ projects = [], perPage = 6 }: ListProjectProps) {
  const screen = useScreen();
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const [page, setPage] = useState(1);
  const firstRender = useRef(true);

  const resolveItems = useResolveItems();
  const resolved = useMemo(() => resolveItems(projects), [resolveItems, projects]);

  // The original's loadByIds resets the pager whenever the `projects` prop changes.
  const [seenProjects, setSeenProjects] = useState(projects);
  if (seenProjects !== projects) {
    setSeenProjects(projects);
    setPage(1);
  }

  const size = Number(perPage);
  const maxPage = Math.ceil(resolved.length / size);
  const pageItems = resolved.slice((page - 1) * size, page * size);

  // The original watches the page ref and, after `nextTick`, scrolls back to the top.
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
      className={"project-box q-pt-md " + (screen.ltMd ? "q-px-md" : "q-px-xl")}
    >
      <div {...{ [V]: "" }} className="box-project">
        {pageItems.map((item) => (
          <div {...{ [V]: "" }} key={item.slug}>
            {screen.gtSm ? (
              <Link
                {...{ [V]: "" }}
                className="project-card relative-position cursor-pointer"
                href={"/" + item.slug}
              >
                <QImg
                  src={item.backgroundImg || DEFAULT_NO_IMAGE}
                  alt={"Ảnh " + item.name}
                  className="project-image full-width"
                  data-v={V}
                />
                <div
                  {...{ [V]: "" }}
                  className="overlay-custom absolute-full flex flex-center column text-center q-pa-xl"
                >
                  <Chip
                    colorClass="text-white"
                    className="text-weight-medium bg-white text-black lbl-project-pc"
                  >
                    {" DỰ ÁN "}
                  </Chip>
                  <div {...{ [V]: "" }} className="title-project text-uppercase text-white q-mb-md">
                    {item.name}
                  </div>
                  <QIcon name="add" size="24px" className="text-white" data-v={V} />
                </div>
              </Link>
            ) : (
              <Link {...{ [V]: "" }} className="project-card" href={"/" + item.slug}>
                <div {...{ [V]: "" }} className="relative-position cursor-pointer">
                  <QImg
                    src={item.backgroundImg || DEFAULT_NO_IMAGE}
                    alt={"Ảnh " + item.name}
                    className="project-image full-width"
                    data-v={V}
                  />
                </div>
                <div {...{ [V]: "" }} className="flex flex-center column text-center q-pa-md">
                  <Chip
                    colorClass="text-brown-10"
                    className="q-mb-md q-px-lg text-weight-medium lbl-project-sp"
                  >
                    {" DỰ ÁN "}
                  </Chip>
                  <div {...{ [V]: "" }} className="title-project text-uppercase q-mb-sm">
                    {item.name}
                  </div>
                </div>
              </Link>
            )}
          </div>
        ))}
      </div>
      {pageItems.length === 0 ? (
        <div {...{ [V]: "" }} className="text-center">
          {" "}
          Không có dự án nào được hiển thị.{" "}
        </div>
      ) : null}
      {pageItems.length > 0 ? (
        <div {...{ [V]: "" }} className="row justify-center q-mt-lg">
          <QPagination modelValue={page} max={maxPage} onChange={setPage} maxPages={5} />
        </div>
      ) : null}
    </section>
  );
}
