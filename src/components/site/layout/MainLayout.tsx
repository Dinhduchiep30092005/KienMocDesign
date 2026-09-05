"use client";

import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import FloatingButtons from "./FloatingButtons";
import MobileBottomBar from "./MobileBottomBar";
import { useScreen } from "@/lib/screen";

/**
 * Port of MainLayout + QLayout/QPageContainer. Quasar writes inline styles that the ported CSS
 * relies on and that a static clone would otherwise miss:
 *   .q-layout         -> min-height: <viewport height>
 *   .q-page-container -> padding-top: <the header size Quasar latched>  (112px on desktop)
 *                        padding-bottom: <the mobile bottom bar's height>, below 600px
 * The viewport height and the bottom bar are measured; the desktop offset matches the constant
 * every nutdesign.vn page actually ships (see the note in `update` below).
 */
const DESKTOP_HEADER_OFFSET = 112;

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const headerRef = useRef<HTMLElement>(null);
  const bottomBarRef = useRef<HTMLElement>(null);
  const screen = useScreen();
  const [headerHeight, setHeaderHeight] = useState(DESKTOP_HEADER_OFFSET);
  const [bottomBarHeight, setBottomBarHeight] = useState(0);
  const [minHeight, setMinHeight] = useState<number | null>(null);

  useEffect(() => {
    // Bail out when nothing actually changed: the ResizeObserver below watches an element whose
    // size depends on this state, so an unconditional setState would re-render on every callback
    // and restart the scroll-reveal CSS animations of everything under the layout.
    const update = () => {
      setMinHeight((prev) => (prev === window.innerHeight ? prev : window.innerHeight));
      const bar = bottomBarRef.current;
      const barHeight = bar ? bar.offsetHeight : 0;
      setBottomBarHeight((prev) => (prev === barHeight ? prev : barHeight));
      const el = headerRef.current;
      if (!el) return;
      // On the desktop layout the live site's page container is offset by 112px, not by the
      // header's actual 120px: Quasar's QResizeObserver samples the header before
      // `MainLayout-*.css` raises the nav links to `line-height:120px`, so it latches the logo
      // block's 112px and never re-fires. Every page on nutdesign.vn loads with
      // `padding-top: 112px`, so the clone reproduces that measured value rather than the
      // header's box height, which would push everything below it down by 8px.
      const next = window.innerWidth >= 1024 ? DESKTOP_HEADER_OFFSET : el.offsetHeight;
      setHeaderHeight((prev) => (prev === next ? prev : next));
    };
    update();
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    if (headerRef.current) observer.observe(headerRef.current);
    if (bottomBarRef.current) observer.observe(bottomBarRef.current);
    return () => {
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [screen.ltSm]);

  return (
    <div
      className="q-layout q-layout--standard cl-color-primary"
      style={minHeight ? { minHeight: minHeight + "px" } : undefined}
    >
      <Header headerRef={headerRef} />
      <div
        className="q-page-container"
        style={{
          paddingTop: headerHeight + "px",
          paddingBottom: screen.ltSm ? bottomBarHeight + "px" : undefined,
        }}
      >
        {children}
        <Footer />
      </div>
      {screen.ltSm ? <MobileBottomBar barRef={bottomBarRef} /> : null}
      <FloatingButtons />
    </div>
  );
}
