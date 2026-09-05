"use client";

import { useEffect, useState } from "react";
import QBtn from "../quasar/QBtn";
import QIcon from "../quasar/QIcon";
import { useIntersectAnimate } from "../IntersectAnimate";

/**
 * Port of MainLayout's floating action stack. Each button carries the same staggered
 * `intersect-animate` entrance the original uses (fadeInRight at 0.2s / 0.3s / 0.5s), and the
 * back-to-top button appears once `window.scrollY > headerHeight + 100`, matching:
 *
 *   const onScroll = () => { show.value = window.scrollY > (header?.scrollHeight ?? 0) + 100 }
 */
export default function FloatingButtons() {
  const [showTop, setShowTop] = useState(false);
  const phoneRef = useIntersectAnimate<HTMLAnchorElement & HTMLButtonElement>("fadeInRight", "0.2s");
  const messageRef = useIntersectAnimate<HTMLAnchorElement & HTMLButtonElement>("fadeInRight", "0.3s");
  const zaloRef = useIntersectAnimate<HTMLAnchorElement & HTMLButtonElement>("fadeInRight", "0.5s");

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
      <QBtn round href="tel:0971126621" className="btn-phone" elementRef={phoneRef}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/ui/phone.svg" alt="Phone" />
      </QBtn>
      <QBtn
        round
        href="https://www.facebook.com/Nutdesign247"
        target="_blank"
        className="btn-message"
        elementRef={messageRef}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/ui/message.svg" alt="Message" />
      </QBtn>
      <QBtn
        round
        href="https://zalo.me/0971126621"
        target="_blank"
        className="btn-zalo"
        elementRef={zaloRef}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/zalo-D_eR5Onp.svg" alt="Zalo" />
      </QBtn>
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
