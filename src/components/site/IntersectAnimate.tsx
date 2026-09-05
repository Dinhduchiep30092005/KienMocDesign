"use client";

import { useEffect, useRef } from "react";

/**
 * Port of the site's `v-intersect-animate` directive, byte for byte in behaviour:
 *
 *   mounted(el, binding) {
 *     const { animation = "fadeInLeft", delay = "0s", threshold = 0 } = binding.value || {};
 *     el.style.setProperty("animation-delay", delay);
 *     el.style.setProperty("animation-fill-mode", "both");
 *     const io = new IntersectionObserver(([e], obs) => {
 *       if (e.isIntersecting) { el.classList.add(animation); obs.unobserve(el); }
 *     }, { threshold });
 *     io.observe(el);
 *   }
 *
 * It adds a bare `fadeInUp` / `fadeInLeft` / `fadeInRight` class once, on first intersection.
 * Before that the element is fully visible — the animation is an entrance flourish, not a reveal.
 */
export function useIntersectAnimate<T extends HTMLElement>(
  animation = "fadeInLeft",
  delay = "0s",
  threshold = 0,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("animation-delay", delay);
    el.style.setProperty("animation-fill-mode", "both");
    const observer = new IntersectionObserver(
      ([entry], obs) => {
        if (entry.isIntersecting) {
          el.classList.add(animation);
          obs.unobserve(el);
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [animation, delay, threshold]);

  return ref;
}
