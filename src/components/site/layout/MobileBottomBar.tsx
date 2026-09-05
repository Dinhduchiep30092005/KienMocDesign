"use client";

import QBtn from "../quasar/QBtn";
import QIcon from "../quasar/QIcon";

const MAP_LINK = "https://maps.app.goo.gl/ay4N3jnoJarhpFr18";

/**
 * Port of the QFooter/QToolbar bar MainLayout renders only below 600px (`$q.screen.lt.sm`):
 * a map link, the hotline, and a mail link, pinned to the bottom of the viewport.
 */
export default function MobileBottomBar({ barRef }: { barRef?: React.Ref<HTMLElement> }) {
  return (
    <footer
      ref={barRef}
      className="q-footer q-layout__section--marginal fixed-bottom bg-dark border-top"
    >
      <div className="q-toolbar row no-wrap items-center flex">
        <div className="col">
          <div className="text-center">
            <QBtn design="flat" href={MAP_LINK} target="_blank">
              <QIcon name="mdi-map-marker" size="18px" className="text-white" />
            </QBtn>
          </div>
        </div>
        <div className="col-8 border-left border-right">
          <QBtn design="flat" href="tel:0971126621" className="text-center w-100">
            <QIcon name="mdi-phone" size="18px" className="text-white rotate-270" />
            <span className="text-white q-ml-sm">097.112.66.21</span>
          </QBtn>
        </div>
        <div className="col">
          <div className="text-center">
            <QBtn design="flat" href="mailto:nutdesignhanoi@gmail.com" target="_blank">
              <QIcon name="mdi-chat" size="18px" className="text-white" />
            </QBtn>
          </div>
        </div>
      </div>
    </footer>
  );
}
