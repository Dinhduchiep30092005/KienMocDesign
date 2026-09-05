"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Minimal re-implementation of Vue's <Transition> class choreography, so ported components can keep
 * using the site's own transition CSS (`.header__menu-child-fade-enter-active` and friends) instead
 * of an approximation.
 */
export function useVueTransition(name: string, show: boolean, leaveMs: number) {
  const [mounted, setMounted] = useState(show);
  const [phase, setPhase] = useState<"from" | "to" | "leave">(show ? "to" : "from");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (show) {
      // Vue's <Transition> is inherently a sequence of class swaps over time; reproducing it
      // faithfully means driving state from the show/hide edge rather than from render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMounted(true);
      setPhase("from");
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPhase("to")));
      return () => cancelAnimationFrame(raf);
    }
    if (!mounted) return;
    setPhase("leave");
    timer.current = setTimeout(() => setMounted(false), leaveMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, leaveMs]);

  const className =
    phase === "from"
      ? `${name}-enter-active ${name}-enter-from`
      : phase === "to"
        ? `${name}-enter-active ${name}-enter-to`
        : `${name}-leave-active ${name}-leave-to`;

  return { mounted, transitionClass: className };
}
