"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectCoverflow, Navigation } from "swiper/modules";

import { useScreen } from "@/lib/screen";
import { DEFAULT_NO_IMAGE } from "@/lib/content";

/**
 * Port of nutdesign.vn's `BaseImageSwiper.vue` (scope `data-v-c9728ea4`): the full-bleed hero
 * carousel — one slide per view, centred, looping, with the coverflow effect used purely to scale
 * the active slide up.
 *
 * Swiper params, exactly as in the original render function:
 *   modules            [Navigation, Autoplay, EffectCoverflow]
 *   slidesPerView      1
 *   centeredSlides     true
 *   loop               true
 *   speed              1500
 *   navigation         true
 *   autoplay           { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }
 *   effect             "coverflow"
 *   coverflowEffect    { stretch: 0, rotate: 0, depth: 0, modifier: 1, scale: 1.2 }
 *   breakpoints        320:1, 480:1.3, 768:1, 1024:1
 *   class              "w-100 " + ($q.screen.lt.md ? "fullscreen-swiper-sm" : "fullscreen-swiper-lg")
 *
 * All styling comes from the vendored `src/styles/site.css` (Swiper's own CSS included), so this
 * file adds no CSS and imports none. The scope attribute sits on the `<section>`, on the Swiper
 * root (the scoped rules for `.swiper-button-next/-prev` are deep selectors on descendants) and on
 * every `<img>`.
 */

const V = "data-v-c9728ea4";

const BREAKPOINTS = {
  320: { slidesPerView: 1 },
  480: { slidesPerView: 1.3 },
  768: { slidesPerView: 1 },
  1024: { slidesPerView: 1 },
};

export type BaseImageSwiperImage = { backgroundImg: string };

export type BaseImageSwiperProps = {
  images?: BaseImageSwiperImage[];
};

const DEFAULT_IMAGES: BaseImageSwiperImage[] = [
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
];

export default function BaseImageSwiper({ images = DEFAULT_IMAGES }: BaseImageSwiperProps) {
  const { ltMd } = useScreen();

  return (
    <section {...{ [V]: "" }}>
      <Swiper
        {...{ [V]: "" }}
        modules={[Navigation, Autoplay, EffectCoverflow]}
        slidesPerView={1}
        centeredSlides
        loop
        autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        navigation
        speed={1500}
        effect="coverflow"
        className={"w-100 " + (ltMd ? "fullscreen-swiper-sm" : "fullscreen-swiper-lg")}
        breakpoints={BREAKPOINTS}
        coverflowEffect={{ stretch: 0, rotate: 0, depth: 0, modifier: 1, scale: 1.2 }}
      >
        {images.map((image, index) => (
          <SwiperSlide key={index}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              {...{ [V]: "" }}
              src={image.backgroundImg}
              className="slide-logo w-100 h-100"
              alt={"Ảnh " + index}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
