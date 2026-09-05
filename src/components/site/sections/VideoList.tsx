"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import QBtn from "@/components/site/quasar/QBtn";
import { normalizedLink } from "@/lib/link";
import { useScreen } from "@/lib/screen";

/**
 * Port of nutdesign.vn's `VideoList.vue` (scope `data-v-2739319e`): the `/video` page grid of
 * YouTube embeds with a caption under each, followed by an optional "Kênh Youtube" button.
 *
 * Markup is a 1:1 reproduction of the original compiled render function, so every element carries
 * the `data-v-2739319e` scope attribute the vendored `src/styles/site.css` selects on (the grid
 * itself is `.block-video[data-v-2739319e]`). No CSS is added or imported here.
 *
 * Lazy loading, as in the original: a single `IntersectionObserver` with `rootMargin: "600px"`
 * observes every `.video-wrapper`. Until a wrapper comes within that margin it renders a
 * `.video-placeholder` div whose background is the video's YouTube `hqdefault.jpg` thumbnail; on the
 * first intersection the wrapper is unobserved and swapped for the real `<iframe class="video-iframe">`.
 * As in the original, each wrapper gets a runtime `data-idx` attribute that the observer callback
 * reads back to know which entry fired. The video id comes from `/youtube\.com\/embed\/([^?&/]+)/i`.
 *
 * Several CMS URLs carry a trailing space, so URLs are trimmed both before extracting the id and
 * before being used as the iframe `src`.
 */

const V = "data-v-2739319e";
const v = { [V]: "" };

export type VideoListVideo = { name: string; url: string };
export type VideoListButton = { name: string; slug: string };

export type VideoListProps = {
  videos?: VideoListVideo[];
  button?: VideoListButton | null;
};

/** The original component's `videos` default. */
const DEFAULT_VIDEOS: VideoListVideo[] = [
  { name: "Tên video 1", url: "https://www.youtube.com/embed/B78jOL-V3B4" },
  { name: "Tên video 2", url: "https://www.youtube.com/embed/YS3r93m_WJE" },
  { name: "Tên video 3", url: "https://www.youtube.com/embed/BRil7Ap2-Wk" },
  { name: "Tên video 4", url: "https://www.youtube.com/embed/s5KKkdVevDM" },
  { name: "Tên video 5", url: "https://www.youtube.com/embed/PJmhBuvyD-U" },
];

function extractVideoId(url = ""): string {
  const match = String(url || "")
    .trim()
    .match(/youtube\.com\/embed\/([^?&/]+)/i);
  return match?.[1] || "";
}

function placeholderStyle(video: VideoListVideo): CSSProperties {
  const id = extractVideoId(video.url);
  return id ? { backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` } : {};
}

export default function VideoList({ videos = DEFAULT_VIDEOS, button = null }: VideoListProps) {
  const { ltMd } = useScreen();

  const wrappers = useRef<(HTMLDivElement | null)[]>([]);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number(entry.target.getAttribute("data-idx"));
          setLoaded((prev) => (prev[index] ? prev : { ...prev, [index]: true }));
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "600px" },
    );

    wrappers.current.forEach((element, index) => {
      if (!element) return;
      element.setAttribute("data-idx", String(index));
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [videos.length]);

  const buttonHref = button ? normalizedLink(button.slug) : "#";

  return (
    <section {...v}>
      <div {...v} className="block-video q-mt-auto">
        {videos.map((video, index) => (
          <div key={index} {...v}>
            <div
              {...v}
              className="video-wrapper"
              ref={(element) => {
                wrappers.current[index] = element;
              }}
            >
              {loaded[index] ? (
                <iframe
                  {...v}
                  src={String(video.url || "").trim()}
                  className="video-iframe"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div {...v} className="video-placeholder" style={placeholderStyle(video)} />
              )}
            </div>
            <p
              {...v}
              className={
                "title text-center q-mt-md text-weight-600 text-uppercase" + (ltMd ? "" : " q-px-lg")
              }
            >
              {video.name}
            </p>
          </div>
        ))}
      </div>
      {button ? (
        <div {...v} className="text-center q-py-xl">
          <QBtn
            data-v={V}
            label={button.name}
            href={buttonHref}
            target="_blank"
            className="btn-dark font-size-20 q-py-none q-px-xl"
            dense
            rounded
          />
        </div>
      ) : null}
    </section>
  );
}
