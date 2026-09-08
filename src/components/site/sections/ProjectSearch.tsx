"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import QIcon from "@/components/site/quasar/QIcon";
import QImg from "@/components/site/quasar/QImg";
import QPagination from "@/components/site/quasar/QPagination";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import ProjectFilterDialog from "@/components/site/sections/ProjectFilterDialog";
import { DEFAULT_NO_IMAGE } from "@/lib/content";
import { useResolveItems } from "@/components/site/ContentProvider";
import { useScreen } from "@/lib/screen";

const V = "data-v-cd40af63";

export type ProjectSearchProps = {
  title?: string;
  content?: string;
  image?: string;
  height?: string | number;
  /** `["post-1", "cat-2", …]` ids, or already-resolved card objects. */
  projects?: string[] | object[];
  perPage?: string | number;
};

/** The original's `p()`: lowercase, strip diacritics, trim. */
function normalize(value: unknown) {
  return (value ?? "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Port of the original `ProjectSearch.vue` (scope id `data-v-cd40af63`): the `/du-an` hero banner
 * with its search field, the "Lọc dự án" bottom-sheet (`ProjectFilterDialog`), and the paginated
 * two-column project grid.
 *
 * Search: the query and every candidate's `name` and `slug` are normalised the way the original
 * did — lowercased, NFD-decomposed with the combining marks stripped, trimmed — so it matches
 * regardless of Vietnamese diacritics; a card survives when the normalised query is a substring of
 * either field, and an empty query keeps everything. Typing resets the page to 1.
 *
 * Pagination: `perPage` is coerced with `Number()` (the CMS sends it as a string), the page count
 * is `ceil(filtered.length / perPage)`, and the visible slice is `[(page-1)*perPage, page*perPage)`.
 * Changing page scrolls the window back to the top after the DOM updates, as the original's
 * `watch(page, async () => { await nextTick(); window.scrollTo(...) })` did.
 */
export default function ProjectSearch({
  title = "Tiêu Đề",
  content = "<p>Mô tả</p>",
  image = DEFAULT_NO_IMAGE,
  height = 72,
  projects = [],
  perPage = 6,
}: ProjectSearchProps) {
  const screen = useScreen();
  const bannerRef = useIntersectAnimate<HTMLDivElement>("fadeInUp");
  const projectRef = useIntersectAnimate<HTMLDivElement>("fadeInUp");

  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const firstRender = useRef(true);

  const resolveItems = useResolveItems();
  const resolved = useMemo(() => resolveItems(projects), [resolveItems, projects]);

  const filtered = useMemo(() => {
    const needle = normalize(query);
    if (!needle) return resolved;
    return resolved.filter(
      (item) => normalize(item?.name).includes(needle) || normalize(item?.slug).includes(needle),
    );
  }, [resolved, query]);

  const size = Number(perPage);
  const maxPage = Math.ceil(filtered.length / size);
  const pageItems = filtered.slice((page - 1) * size, (page - 1) * size + size);

  // The original watches `page` and, after `nextTick`, scrolls back to the top.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [page]);

  return (
    <section {...{ [V]: "" }}>
      <div
        {...{ [V]: "" }}
        ref={bannerRef}
        className="banner-box relative-position"
        style={{ height: height + "vh" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...{ [V]: "" }} src={image} alt="Banner" className="banner-image" />
        <div {...{ [V]: "" }} className="overlay-custom-banner absolute-full" />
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
          <div {...{ [V]: "" }} className="search-container">
            <div {...{ [V]: "" }} className="search-form__container">
              <div {...{ [V]: "" }} className="search-form__icon">
                <i {...{ [V]: "" }} className="fas fa-search" />
              </div>
              <input
                {...{ [V]: "" }}
                id="search-form"
                placeholder="Tìm kiếm..."
                className="search-form__input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <ProjectFilterDialog />

      <div
        {...{ [V]: "" }}
        ref={projectRef}
        className={"project-box q-pt-md" + (screen.ltMd ? " q-px-md" : " q-px-xl")}
      >
        {filtered.length > 0 ? (
          <div {...{ [V]: "" }} className="box-project">
            {pageItems.map((item) => (
              <div {...{ [V]: "" }} key={item.slug}>
                {screen.gtSm ? (
                  <Link
                    {...{ [V]: "" }}
                    href={"/" + item.slug}
                    className="project-card relative-position cursor-pointer"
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
                      <div
                        {...{ [V]: "" }}
                        className="q-chip row inline no-wrap items-center text-white q-chip--colored q-chip--outline text-weight-medium bg-white text-black lbl-project-pc"
                      >
                        <div className="q-chip__content col row no-wrap items-center q-anchor--skip">
                          {" "}
                          DỰ ÁN{" "}
                        </div>
                      </div>
                      <div
                        {...{ [V]: "" }}
                        className="title-project text-uppercase text-white q-mb-md"
                      >
                        {item.name}
                      </div>
                      <QIcon name="add" size="24px" className="text-white" data-v={V} />
                    </div>
                  </Link>
                ) : (
                  <Link {...{ [V]: "" }} href={"/" + item.slug} className="project-card">
                    <div {...{ [V]: "" }} className="relative-position cursor-pointer">
                      <QImg
                        src={item.backgroundImg || DEFAULT_NO_IMAGE}
                        alt={"Ảnh " + item.name}
                        className="project-image full-width"
                        data-v={V}
                      />
                    </div>
                    <div
                      {...{ [V]: "" }}
                      className="flex flex-center column text-center q-pa-md"
                    >
                      <div
                        {...{ [V]: "" }}
                        className="q-chip row inline no-wrap items-center text-brown-10 q-chip--colored q-chip--outline q-mb-md q-px-lg text-weight-medium lbl-project-sp"
                      >
                        <div className="q-chip__content col row no-wrap items-center q-anchor--skip">
                          {" "}
                          DỰ ÁN{" "}
                        </div>
                      </div>
                      <div {...{ [V]: "" }} className="title-project text-uppercase q-mb-sm">
                        {item.name}
                      </div>
                    </div>
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div {...{ [V]: "" }} className="text-center">
            Không có dự án nào được hiển thị.
          </div>
        )}
        {filtered.length > 0 ? (
          <div {...{ [V]: "" }} className="row justify-center q-mt-lg">
            <QPagination modelValue={page} max={maxPage} onChange={setPage} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
