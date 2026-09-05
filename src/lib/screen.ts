"use client";

import { useEffect, useState } from "react";

/**
 * Quasar's `$q.screen` breakpoints, taken from the site's own CSS custom properties:
 * `--q-size-sm:600px; --q-size-md:1024px; --q-size-lg:1440px; --q-size-xl:1920px`.
 *
 * Components in the original branch on `lt.sm` (<600), `lt.md` (<1024) and `gt.sm` (>=600).
 * Server rendering has no width, so we start on the desktop branch — which is what the markup
 * snapshot of the live desktop site looks like — and correct on mount.
 */
export type Screen = {
  width: number;
  ltSm: boolean;
  ltMd: boolean;
  gtSm: boolean;
  /** false until the first client measurement, for suppressing hydration-sensitive branches */
  ready: boolean;
};

const DESKTOP: Screen = { width: 1440, ltSm: false, ltMd: false, gtSm: true, ready: false };

function measure(): Screen {
  const width = window.innerWidth;
  return { width, ltSm: width < 600, ltMd: width < 1024, gtSm: width >= 600, ready: true };
}

export function useScreen(): Screen {
  const [screen, setScreen] = useState<Screen>(DESKTOP);

  useEffect(() => {
    const update = () => setScreen(measure());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return screen;
}
