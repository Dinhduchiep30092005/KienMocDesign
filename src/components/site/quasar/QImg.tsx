"use client";

import { useState } from "react";

/**
 * Markup-compatible port of Quasar's QImg in its settled (loaded) state, which is what the ported
 * stylesheet is written against. The original swaps between two `q-img__container` layers while a
 * new src loads; a static clone only ever needs the resolved layer.
 *
 * The part that matters for layout is the **filler**: QImg's first child is a spacer div whose
 * `padding-bottom` encodes the aspect ratio, and it is what gives the component height, because the
 * real `<img>` is `absolute-full` inside `q-img__container`. Quasar takes that ratio from the
 * `ratio` prop when given and otherwise from the image's own `naturalWidth / naturalHeight` once it
 * loads (`ratioStyle` reading the `naturalRatio` ref). Until then it uses QImg's `initialRatio`
 * default, which the bundle defines as `QT = 1.7778` (16:9). Without the filler,
 * `.project-image{height:100%}` cards collapse to nothing — so the ratio is tracked the same way.
 */
/** QImg's `initialRatio` default, verbatim from the site's bundle (`QT=1.7778`). */
const INITIAL_RATIO = 1.7778;

export default function QImg({
  src,
  alt,
  className,
  ratio,
  "data-v": scope,
}: {
  src: string;
  alt?: string;
  className?: string;
  ratio?: number;
  "data-v"?: string;
}) {
  const scopeAttr = scope ? { [scope]: "" } : {};
  const [naturalRatio, setNaturalRatio] = useState<number>(INITIAL_RATIO);
  const effectiveRatio = ratio && ratio > 0 ? ratio : naturalRatio;


  return (
    <div
      className={["q-img q-img--menu", className].filter(Boolean).join(" ")}
      role="img"
      aria-label={alt}
      {...scopeAttr}
    >
      <div
        key="filler"
        style={effectiveRatio ? { paddingBottom: `${100 / effectiveRatio}%` } : undefined}
      />
      <div className="q-img__container absolute-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="q-img__image q-img__image--with-transition q-img__image--loaded"
          src={src}
          alt={alt}
          loading="lazy"
          aria-hidden="true"
          draggable={false}
          onLoad={(event) => {
            const img = event.currentTarget;
            if (img.naturalHeight > 0) {
              const next = img.naturalWidth / img.naturalHeight;
              setNaturalRatio((prev) => (prev === next ? prev : next));
            }
          }}
        />
      </div>
      <div className="q-img__content absolute-full q-anchor--skip" />
    </div>
  );
}
