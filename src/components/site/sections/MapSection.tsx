"use client";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { DEFAULT_MAP_URL } from "@/lib/content";

export type MapSectionProps = {
  mapUrl?: string;
  height?: string | number;
};

/**
 * Port of the original `MapSection.vue` — the Google Maps embed strip. This component had no
 * scoped stylesheet and therefore no `data-v-…` scope id, so none is emitted; it relies purely
 * on the global Quasar utility classes.
 */
export default function MapSection({
  mapUrl = DEFAULT_MAP_URL,
  height = 66,
}: MapSectionProps) {
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");

  return (
    <section ref={sectionRef} className="flex flex-center overflow-hidden">
      {mapUrl !== "" ? (
        <iframe
          src={mapUrl}
          width="100%"
          style={{ border: 0, height: height + "vh" }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : null}
    </section>
  );
}
