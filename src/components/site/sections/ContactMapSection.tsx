"use client";

import ContactSection from "@/components/site/sections/ContactSection";
import MapSection from "@/components/site/sections/MapSection";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useMapUrl } from "@/components/site/ContentProvider";

const V = "data-v-d7b8ec3f";

export type ContactMapSectionProps = {
  titleForm?: string;
};

/**
 * Port of the original `ContactMapSection.vue` (scope id `data-v-d7b8ec3f`): a two-column grid
 * (`1fr 2fr`, collapsing to one column under 1024px) pairing the contact form with the map.
 * The original fetched `/public/contact-info` on mount to find the map URL; the clone reads the
 * same field out of the runtime snapshot via `useMapUrl` — the single source `MapSection` reads too.
 */
export default function ContactMapSection({
  titleForm = "Gửi mail cho chúng tôi",
}: ContactMapSectionProps) {
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const mapUrl = useMapUrl();

  return (
    <section {...{ [V]: "" }} ref={sectionRef}>
      <div {...{ [V]: "" }} className="block-contact-map">
        <ContactSection title={titleForm} />
        <MapSection mapUrl={mapUrl} height="60" />
      </div>
    </section>
  );
}
