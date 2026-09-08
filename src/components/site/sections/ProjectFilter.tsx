"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import QBtn from "@/components/site/quasar/QBtn";
import QIcon from "@/components/site/quasar/QIcon";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useCategories } from "@/components/site/ContentProvider";
import { categoryHref } from "@/lib/link";

/**
 * Port of the original `ProjectFilter.vue`.
 *
 * **Scope id: none.** The spec sheet guessed `data-v-cd40af63`, but that id belongs to
 * `ProjectSearch` (its CSS file is the banner + search-form + project-grid block). In the shipped
 * bundle the component object `sy = { __name: "ProjectFilter", setup(e){…} }` is exported directly
 * as `ZM = Object.freeze(… { default: sy } …)` with **no** `De(sy, [["__scopeId", …]])` wrapper,
 * so the SFC had an unscoped `<style>` and none of its elements carry a `data-v-*` attribute.
 * Matching that, `.project-fillter-box`, `.btn-filter` and `.item-link` appear unscoped in
 * `src/styles/site.css`.
 *
 * Behaviour: a right-aligned "Lọc dự án" button that opens a bottom-positioned QDialog listing the
 * children of the `du-an` category. The original fetched them with `fetchCategory()` and filtered
 * `parentId === (category with slug "du-an").id`; the clone does the same against the snapshotted
 * `categories` payload.
 *
 * The dialog is a markup-compatible port of QDialog with `position="bottom"`,
 * `transition-show="slide-up"`, `transition-hide="slide-down"` and `class="no-scroll"`: it renders
 * through a `#q-portal--dialog--N` element appended to `<body>`, emits
 * `q-dialog fullscreen no-pointer-events q-dialog--modal no-scroll` on the root, the
 * `q-dialog__backdrop fixed-full` layer and the
 * `q-dialog__inner … q-dialog__inner--minimized q-dialog__inner--bottom fixed-bottom justify-center`
 * shell (Quasar's own `GM.bottom` position classes), plus the body scroll-lock classes.
 *
 * All styling comes from the vendored `src/styles/site.css`; this file adds no CSS.
 */

let portalUid = 0;

/** Vue transition phases, so the Quasar `q-transition--*` keyframe classes actually apply. */
type Phase = "closed" | "enterFrom" | "enterTo" | "open" | "leaveFrom" | "leaveTo";

const DURATION = 300;

function transitionClass(showName: string, hideName: string, phase: Phase) {
  switch (phase) {
    case "enterFrom":
      return ` q-transition--${showName}-enter-active q-transition--${showName}-enter-from`;
    case "enterTo":
      return ` q-transition--${showName}-enter-active q-transition--${showName}-enter-to`;
    case "leaveFrom":
      return ` q-transition--${hideName}-leave-active q-transition--${hideName}-leave-from`;
    case "leaveTo":
      return ` q-transition--${hideName}-leave-active q-transition--${hideName}-leave-to`;
    default:
      return "";
  }
}

export type ProjectFilterProps = Record<string, never>;

export default function ProjectFilter() {
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInRight");
  const [phase, setPhase] = useState<Phase>("closed");
  const containerRef = useRef<HTMLElement | null>(null);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const isOpen = phase !== "closed";
  const categories = useCategories();

  // `fetchCategory()` -> find the "du-an" root -> keep its direct children, in API order.
  const items = useMemo(() => {
    const root = categories.find((c) => c.slug === "du-an");
    if (!root) return [];
    return categories.filter((c) => c.parentId === root.id);
  }, [categories]);

  const show = useCallback(() => {
    if (containerRef.current === null) {
      const el = document.createElement("div");
      el.id = "q-portal--dialog--" + ++portalUid;
      document.body.appendChild(el);
      containerRef.current = el;
      setContainer(el);
    }
    setPhase("enterFrom");
  }, []);

  const hide = useCallback(() => {
    setPhase((current) =>
      current === "enterFrom" || current === "enterTo" || current === "open" ? "leaveFrom" : current,
    );
  }, []);

  // Drive the phase machine: two frames to let the "-from" class paint, then the CSS duration.
  useEffect(() => {
    if (phase === "enterFrom" || phase === "leaveFrom") {
      const next: Phase = phase === "enterFrom" ? "enterTo" : "leaveTo";
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setPhase(next));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    if (phase === "enterTo" || phase === "leaveTo") {
      const next: Phase = phase === "enterTo" ? "open" : "closed";
      const timer = window.setTimeout(() => setPhase(next), DURATION);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase]);

  // Quasar's `q-body--dialog` marker plus its `preventBodyScroll` lock.
  useEffect(() => {
    if (!isOpen) return undefined;
    const body = document.body;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const prevLeft = body.style.left;
    const prevTop = body.style.top;
    body.classList.add("q-body--dialog");
    body.style.left = `-${scrollX}px`;
    body.style.top = `-${scrollY}px`;
    body.classList.add("q-body--prevent-scroll");
    return () => {
      body.classList.remove("q-body--dialog");
      body.classList.remove("q-body--prevent-scroll");
      body.style.left = prevLeft;
      body.style.top = prevTop;
      window.scrollTo(scrollX, scrollY);
    };
  }, [isOpen]);

  // QDialog closes on Escape unless `persistent` / `no-esc-dismiss`, neither of which is set here.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, hide]);

  useEffect(
    () => () => {
      containerRef.current?.remove();
      containerRef.current = null;
    },
    [],
  );

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      className="q-dialog fullscreen no-pointer-events q-dialog--modal no-scroll"
    >
      <div
        className={"q-dialog__backdrop fixed-full" + transitionClass("fade", "fade", phase)}
        aria-hidden="true"
        tabIndex={-1}
        onClick={hide}
      />
      <div
        className={
          "q-dialog__inner flex no-pointer-events q-dialog__inner--minimized q-dialog__inner--bottom fixed-bottom justify-center" +
          transitionClass("slide-up", "slide-down", phase)
        }
        tabIndex={-1}
      >
        <div className="q-card bg-grey-1 q-pa-lg full-width">
          <div className="text-center q-mb-xl">
            {/* QIcon with an `onClick`; the port's QIcon takes no handler, so its exact
                material-ligature markup is inlined here. */}
            <i
              className="q-icon notranslate material-icons cursor-pointer"
              aria-hidden="true"
              role="presentation"
              style={{ fontSize: "32px" }}
              onClick={hide}
            >
              keyboard_arrow_down
            </i>
          </div>
          <div className="elementor-container q-mx-auto">
            <div className="row q-col-gutter-md">
              {items.map((item) => (
                <div className="col-12 col-md-3" key={item.id}>
                  <Link
                    className="item-link flex items-center text-underline-none text-black"
                    href={categoryHref(item.slug)}
                    onClick={hide}
                  >
                    <QIcon name="adjust" size="14px" />
                    <span className="q-ml-sm">{item.name}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section ref={sectionRef} className="fillter q-py-lg text-right project-fillter-box">
      <QBtn design="flat" dense rounded className="btn-filter" onClick={show}>
        <span className="q-mr-md">Lọc dự án</span>
        <QIcon name="tune" size="20px" />
      </QBtn>
      {isOpen && container ? createPortal(dialog, container) : null}
    </section>
  );
}
