"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QBtn from "@/components/site/quasar/QBtn";
import QIcon from "@/components/site/quasar/QIcon";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useVueTransition } from "@/components/site/layout/useVueTransition";
import { useCategories } from "@/components/site/ContentProvider";

const V = "data-v-cd40af63";

/** Quasar's QDialog `transitionDuration` default. */
const TRANSITION_MS = 300;

/**
 * Port of the original `ProjectFilter.vue` — the "Lọc dự án" button that ProjectSearch renders
 * between the banner and the project grid, plus the bottom-sheet QDialog it opens.
 *
 * The dialog is Quasar's QDialog with `position="bottom"`, `transition-show="slide-up"` and
 * `transition-hide="slide-down"`: its markup is reproduced by hand (portal into `<body>`, the
 * `q-dialog__backdrop` / `q-dialog__inner--bottom` / `q-card` triplet) and the enter/leave class
 * choreography is driven by `useVueTransition` against the site's own `q-transition--*` CSS, so
 * no new styles are needed. Escape and a backdrop click dismiss it, exactly as Quasar does, and
 * `q-body--dialog` locks body scroll while it is open.
 *
 * It carries ProjectSearch's `data-v-cd40af63` scope attribute because Vue passes the parent's
 * scope id down onto a child component's root element.
 */
export default function ProjectFilterDialog() {
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInRight");
  const [open, setOpen] = useState(false);
  const categories = useCategories();

  // The original fetched every category and kept the children of the one whose slug is `du-an`.
  const filterItems = useMemo(() => {
    const root = categories.find((c) => c.slug === "du-an");
    return root ? categories.filter((c) => c.parentId === root.id) : [];
  }, [categories]);

  const inner = useVueTransition(
    open ? "q-transition--slide-up" : "q-transition--slide-down",
    open,
    TRANSITION_MS,
  );
  const backdrop = useVueTransition("q-transition--fade", open, TRANSITION_MS);

  // Quasar flags the inner wrapper `--animating` for the duration of the show/hide transition;
  // the stylesheet keys the square bottom corners off its absence.
  const [animating, setAnimating] = useState(false);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setAnimating(true);
    const timer = setTimeout(() => setAnimating(false), TRANSITION_MS);
    return () => clearTimeout(timer);
  }, [open]);

  // `_e(true)` in the original: QDialog toggles `q-body--dialog` (overflow:hidden) on <body>.
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("q-body--dialog");
    return () => document.body.classList.remove("q-body--dialog");
  }, [open]);

  // `Z()` in the original: Esc dismisses a non-persistent dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const dialog =
    inner.mounted || backdrop.mounted ? (
      <div
        {...{ [V]: "" }}
        role="dialog"
        aria-modal="true"
        className="q-dialog fullscreen no-pointer-events q-dialog--modal no-scroll"
      >
        {backdrop.mounted ? (
          <div
            {...{ [V]: "" }}
            className={"q-dialog__backdrop fixed-full " + backdrop.transitionClass}
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
        ) : null}
        {inner.mounted ? (
          <div
            {...{ [V]: "" }}
            className={
              "q-dialog__inner flex no-pointer-events q-dialog__inner--minimized" +
              " q-dialog__inner--bottom fixed-bottom justify-center" +
              (animating ? " q-dialog__inner--animating" : "") +
              " " +
              inner.transitionClass
            }
            tabIndex={-1}
          >
            <div {...{ [V]: "" }} className="q-card bg-grey-1 q-pa-lg full-width">
              <div
                {...{ [V]: "" }}
                className="text-center q-mb-xl"
                onClick={() => setOpen(false)}
              >
                <QIcon
                  name="keyboard_arrow_down"
                  size="32px"
                  className="cursor-pointer"
                  data-v={V}
                />
              </div>
              <div {...{ [V]: "" }} className="elementor-container q-mx-auto">
                <div {...{ [V]: "" }} className="row q-col-gutter-md">
                  {filterItems.map((item) => (
                    <div {...{ [V]: "" }} className="col-12 col-md-3" key={item.id}>
                      <Link
                        {...{ [V]: "" }}
                        href={"/" + item.slug}
                        className="item-link flex items-center text-underline-none text-black"
                        onClick={() => setOpen(false)}
                      >
                        <QIcon name="adjust" size="14px" data-v={V} />
                        <span {...{ [V]: "" }} className="q-ml-sm">
                          {item.name}
                        </span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    ) : null;

  return (
    <section
      {...{ [V]: "" }}
      ref={sectionRef}
      className="fillter q-py-lg text-right project-fillter-box"
    >
      <QBtn
        design="flat"
        dense
        rounded
        className="btn-filter"
        onClick={() => setOpen(true)}
        data-v={V}
      >
        <span {...{ [V]: "" }} className="q-mr-md">
          Lọc dự án
        </span>
        <QIcon name="tune" size="20px" data-v={V} />
      </QBtn>
      {dialog && typeof document !== "undefined" ? createPortal(dialog, document.body) : null}
    </section>
  );
}
