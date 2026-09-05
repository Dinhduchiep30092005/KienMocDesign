"use client";

import { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import type { Swiper as SwiperClass } from "swiper";

import QBtn from "@/components/site/quasar/QBtn";
import { normalizedLink } from "@/lib/link";
import { useScreen } from "@/lib/screen";

/**
 * Port of nutdesign.vn's `VideoFeatureSlider.vue` (scope `data-v-36040653`): the homepage strip of
 * three YouTube embeds — a three-column `row` on desktop, a looping Swiper with custom bullet
 * pagination below `lt.md` (<1024) — followed by an optional "Xem thêm" button.
 *
 * Markup is a 1:1 reproduction of the original compiled render function, so every element carries
 * the `data-v-36040653` scope attribute the vendored `src/styles/site.css` selects on. The scoped
 * bullet rules are deep selectors (`[data-v-36040653] .custom-bullet`), so the attribute also sits
 * on the `<Swiper>` root and on the external pagination container. No CSS is added or imported
 * here — Swiper's own stylesheet is already inside `src/styles/site.css`.
 *
 * YouTube behaviour, as in the original:
 *  - every embed URL gets `enablejsapi=1` appended (`&` or `?` depending on the existing query),
 *    plus an `origin` parameter. `origin` is only known in the browser, so it is added after mount
 *    to keep the server-rendered `src` and the first client render identical (no hydration warning);
 *  - `https://www.youtube.com/iframe_api` is injected once, under the id `youtube-iframe-api`;
 *  - once `window.YT.Player` exists (re-checked on the original's 500 ms retry loop, first attempt
 *    1000 ms after mount) a `YT.Player` is attached to each `#youtube-iframe-<index>`. Its
 *    `onStateChange` stops the Swiper autoplay while a video plays (state 1) and restarts it when
 *    the video is paused or ends (states 2 and 0).
 *
 * The external pagination node is captured with a callback ref into state, so the element exists
 * before Swiper is told to render bullets into it; the destroy/init/render/update dance mirrors the
 * original `onSwiper` handler.
 */

const V = "data-v-36040653";
const v = { [V]: "" };

type YTStateChangeEvent = { data: number };

type YTPlayerConstructor = new (
  element: string | HTMLElement,
  options: { events: { onStateChange: (event: YTStateChangeEvent) => void } },
) => unknown;

declare global {
  interface Window {
    YT?: { Player?: YTPlayerConstructor };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export type VideoFeatureSliderButton = { name: string; slug: string };
export type VideoFeatureSliderVideo = { url: string };

export type VideoFeatureSliderProps = {
  button?: VideoFeatureSliderButton | null;
  videoUrls?: VideoFeatureSliderVideo[];
};

/** The original component's `videoUrls` default. */
const DEFAULT_VIDEO_URLS: VideoFeatureSliderVideo[] = [
  { url: "https://www.youtube.com/embed/OVJeh6ZMgEU" },
  { url: "https://www.youtube.com/embed/ph_NupZDYeE" },
  { url: "https://www.youtube.com/embed/OVJeh6ZMgEU" },
];

/** `enablejsapi=1` (+ `origin`) appended to an embed URL, as the original's `r()` helper does. */
function withApi(rawUrl: string, origin: string): string {
  const url = String(rawUrl || "").trim();
  const base = url.includes("?") ? url + "&enablejsapi=1" : url + "?enablejsapi=1";
  return origin ? base + "&origin=" + encodeURIComponent(origin) : base;
}

export default function VideoFeatureSlider({
  button = null,
  videoUrls = DEFAULT_VIDEO_URLS,
}: VideoFeatureSliderProps) {
  const { ltMd } = useScreen();

  const [origin, setOrigin] = useState("");
  const [paginationEl, setPaginationEl] = useState<HTMLDivElement | null>(null);
  // `swiperReady` only exists to re-run the pagination effect once the instance appears; the
  // instance itself lives in a ref, because Swiper is an imperative object we mutate.
  const [swiperReady, setSwiperReady] = useState(false);
  const swiperRef = useRef<SwiperClass | null>(null);

  useEffect(() => {
    // `origin` is only knowable in the browser, and the iframe src must match between the server
    // render and the first client render, so it is filled in after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  // The original's `onSwiper`: point the pagination at the external node, then rebuild it.
  useEffect(() => {
    const instance = swiperRef.current;
    if (!instance || !paginationEl || instance.destroyed) return;
    const params = instance.params.pagination;
    if (params && typeof params !== "boolean") params.el = paginationEl;
    instance.pagination.destroy();
    instance.pagination.init();
    instance.pagination.render();
    instance.pagination.update();
  }, [swiperReady, paginationEl]);

  // Load the YouTube IFrame API once and attach a player per slide iframe.
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onStateChange = (event: YTStateChangeEvent) => {
      const instance = swiperRef.current;
      if (!instance || instance.destroyed) return;
      if (event.data === 1) instance.autoplay?.stop();
      else if (event.data === 2 || event.data === 0) instance.autoplay?.start();
    };

    const attachPlayers = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        const Player = window.YT?.Player;
        if (typeof Player === "undefined") {
          // "YouTube API chưa sẵn sàng, thử lại sau 500ms..."
          timer = setTimeout(attachPlayers, 500);
          return;
        }
        videoUrls.forEach((_video, index) => {
          const id = `youtube-iframe-${index}`;
          if (document.getElementById(id)) new Player(id, { events: { onStateChange } });
        });
      }, 1000);
    };

    if (document.getElementById("youtube-iframe-api")) {
      attachPlayers();
    } else {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      const first = document.getElementsByTagName("script")[0];
      if (first && first.parentNode) first.parentNode.insertBefore(script, first);
      else document.head.appendChild(script);
      window.onYouTubeIframeAPIReady = () => {
        if (!cancelled) attachPlayers();
      };
    }

    return () => {
      cancelled = true;
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [videoUrls, ltMd]);

  const buttonHref = button ? normalizedLink(button.slug) : "#";

  return (
    <section {...v} className="q-pa-sm items-center">
      {ltMd ? (
        <div {...v}>
          <Swiper
            {...v}
            onSwiper={(instance) => {
                swiperRef.current = instance;
                setSwiperReady(true);
              }}
            modules={[Navigation, Pagination, Autoplay]}
            loop
            speed={1000}
            autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            pagination={{
              clickable: true,
              el: paginationEl,
              bulletClass: "custom-bullet",
              bulletActiveClass: "custom-bullet-active",
            }}
          >
            {videoUrls.map((video, index) => (
              <SwiperSlide key={index}>
                <div {...v} className="video-wrapper overflow-hidden">
                  <iframe
                    {...v}
                    id={`youtube-iframe-${index}`}
                    src={withApi(video.url, origin)}
                    frameBorder="0"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          <div {...v} ref={setPaginationEl} className="custom-pagination q-mt-md" />
        </div>
      ) : (
        <div {...v} className="row q-mb-xl">
          {videoUrls.map((video, index) => (
            <div {...v} key={index} className="q-pa-sm col-12 col-md-4">
              <div {...v} className="video-wrapper overflow-hidden">
                <iframe
                  {...v}
                  className="w-full aspect-video"
                  src={withApi(video.url, origin)}
                  title="Video giới thiệu"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ))}
        </div>
      )}
      {button ? (
        <div {...v} className="text-center q-mb-xl">
          <QBtn
            data-v={V}
            rounded
            className="q-mt-md q-px-xl btn-dark text-uppercase"
            label={button.name}
            href={buttonHref}
            internal={buttonHref.startsWith("/")}
          />
        </div>
      ) : null}
    </section>
  );
}
