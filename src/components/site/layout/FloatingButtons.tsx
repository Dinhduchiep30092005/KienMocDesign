"use client";

import { useEffect, useState } from "react";

import { presentationOf, targetOf } from "@/lib/floating-buttons";
import type { FloatingButton } from "@/lib/types";

import { useFloatingButtons } from "../ContentProvider";
import { useIntersectAnimate } from "../IntersectAnimate";
import QBtn from "../quasar/QBtn";
import QIcon from "../quasar/QIcon";

/**
 * Port of MainLayout's floating action stack. Each button carries the same staggered
 * `intersect-animate` entrance the original uses (fadeInRight at 0.2s / 0.3s / 0.5s), and the
 * back-to-top button appears once `window.scrollY > headerHeight + 100`, matching:
 *
 *   const onScroll = () => { show.value = window.scrollY > (header?.scrollHeight ?? 0) + 100 }
 *
 * The three contact buttons used to be hardcoded here. They now come from
 * `src/data/floating-buttons.json` so `/admin/settings` can edit them and add more — see
 * `lib/floating-buttons.ts` for why a fourth button needs one inline `bottom` and why that is not
 * a breach of the no-new-CSS rule. With the default data this renders byte-for-byte what the
 * hardcoded version did: same order, same classes, same `alt` text, `target="_blank"` on exactly
 * the two external links, and no `style` attribute on the first three.
 *
 * The back-to-top button stays hardcoded: it is behaviour, not a contact link, and it has nothing
 * an editor would want to change.
 */

/**
 * One button, as its own component so `useIntersectAnimate` is called once per render of it.
 *
 * The hook cannot be called inside the parent's `.map()` — the number of buttons comes from data,
 * and a hook count that varies with data is exactly what the rules of hooks forbid.
 */
function FloatingContactButton({ button, index }: { button: FloatingButton; index: number }) {
  const { className, style, delay } = presentationOf(index);
  const ref = useIntersectAnimate<HTMLAnchorElement & HTMLButtonElement>("fadeInRight", delay);

  return (
    <QBtn
      round
      href={button.href}
      target={targetOf(button.href)}
      className={className}
      style={style}
      elementRef={ref}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={button.icon} alt={button.title} />
    </QBtn>
  );
}

export default function FloatingButtons() {
  const buttons = useFloatingButtons();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const header = document.querySelector("header");
      const h = header ? header.scrollHeight : 0;
      setShowTop(window.scrollY > h + 100);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div>
      {buttons.map((button, index) => (
        <FloatingContactButton key={button.id} button={button} index={index} />
      ))}
      {showTop ? (
        <QBtn
          round
          className="btn-back-to-top bg-grey-4"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <QIcon name="keyboard_double_arrow_up" />
        </QBtn>
      ) : null}
    </div>
  );
}
