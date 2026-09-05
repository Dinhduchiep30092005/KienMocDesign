"use client";

import { useState } from "react";
import Link from "next/link";
import QBtn from "../quasar/QBtn";
import QIcon from "../quasar/QIcon";
import type { MenuEntry } from "./menu";

const V = "data-v-ccd8944f";
const LOGO_SRC = "/assets/logo-kienmoc.png";

/**
 * Port of HeaderMobile (rendered below 1024 px). The Quasar QDrawer is reproduced with the class
 * list Quasar itself computes below the breakpoint — `q-drawer q-drawer--left fixed
 * q-drawer--on-top q-drawer--mobile q-drawer--top-padding` — so the vendored stylesheet does the
 * work: `.q-drawer{top:0;bottom:0}` plus the `.fixed` utility make it viewport-tall (it must NOT be
 * merely `absolute`, or it would collapse to the header's height), `.q-drawer--on-top` gives it
 * z-index 3000, and the scoped `[data-v-ccd8944f] .q-drawer{transition:all .6s ease!important}`
 * drives the slide. `.header__menu-list-sp{opacity:0}` → `.active{opacity:1}` fades the list in.
 */
export default function MobileHeader({ menu }: { menu: MenuEntry[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  /** Closing the drawer also collapses any open group, as the original's drawer does. */
  const close = () => {
    setOpen(false);
    setExpanded(null);
  };

  return (
    <div {...{ [V]: "" }} className="header__menu-sp">
      <div {...{ [V]: "" }} className="flex items-center justify-between q-px-lg bg-dark-95">
        <QBtn design="flat" dense round className="text-white" data-v={V} onClick={() => setOpen(true)}>
          <QIcon name={open ? "mdi-menu-open" : "mdi-menu"} className="text-white" data-v={V} />
          <span {...{ [V]: "" }} className="q-ml-sm">
            Menu
          </span>
        </QBtn>
        <Link
          {...{ [V]: "" }}
          className="column items-center logo-scale text-underline-none text-white"
          href="/"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...{ [V]: "" }} src={LOGO_SRC} alt="Logo Kiến Mộc Design" className="img-logo-sp" />
        </Link>
        <div {...{ [V]: "" }} className="header__menu-link-sp">
          <QBtn
            design="flat"
            internal
            href="/du-an"
            label="Dự án"
            className="text-white font-size-16"
            data-v={V}
          />
        </div>
      </div>

      <div
        className="q-drawer__backdrop fixed-full"
        aria-hidden="true"
        onClick={close}
        style={{
          backgroundColor: open ? "rgba(0,0,0,0.4)" : "transparent",
          pointerEvents: open ? "all" : "none",
        }}
      />
      <aside
        {...{ [V]: "" }}
        className="q-drawer q-drawer--left fixed q-drawer--on-top q-drawer--mobile q-drawer--top-padding bg-dark text-white"
        style={{
          width: "100vw",
          transform: open ? "translateX(0)" : "translateX(-100%)",
        }}
        aria-hidden={!open}
      >
        <div
          {...{ [V]: "" }}
          className="bg-header-dark row justify-center items-center q-px-md relative-position q-sticky"
        >
          <QBtn
            design="flat"
            round
            className="header__close-btn text-white absolute"
            data-v={V}
            onClick={close}
          >
            <QIcon name="mdi-close" className={open ? "active" : undefined} data-v={V} />
          </QBtn>
          <Link {...{ [V]: "" }} href="/" className="column items-center logo-scale text-underline-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...{ [V]: "" }} src={LOGO_SRC} alt="Logo Kiến Mộc Design" className="img-logo-sp" />
          </Link>
          <div {...{ [V]: "" }} className="header__menu-link-sp" />
        </div>

        <div
          {...{ [V]: "" }}
          className={`q-list header__menu-list-sp no-scrollbar q-mt-md${open ? " active" : ""}`}
        >
          {menu.map((entry) =>
            entry.childrens ? (
              !expanded || expanded === entry.key ? (
                <div key={entry.key} {...{ [V]: "" }} className="q-expansion-item q-item-type">
                  <div className="q-expansion-item__container relative-position">
                    <div
                      className="q-item q-item-type row no-wrap q-item--clickable q-link cursor-pointer text-white text-center text-uppercase font-size-18 text-weight-600"
                      role="button"
                      tabIndex={0}
                      onClick={() => setExpanded(expanded === entry.key ? null : entry.key)}
                    >
                      <div className="q-item__section column q-item__section--main justify-center">
                        {entry.label}
                      </div>
                      <div
                        className={`q-item__section column q-item__section--side justify-center custom-expansion-icon${expanded === entry.key ? " active" : ""}`}
                      >
                        <QIcon name={expanded === entry.key ? "mdi-close" : "mdi-chevron-down"} />
                      </div>
                    </div>
                    {expanded === entry.key ? (
                      <div className="q-expansion-item__content relative-position">
                        <div {...{ [V]: "" }} className="column q-pa-xs">
                          {entry.childrens.map((group, gi) => (
                            <div key={"grp-" + gi} {...{ [V]: "" }} className="col column">
                              {(group.col || group.categories || []).map((link) => (
                                <QBtn
                                  key={link.slug}
                                  design="flat"
                                  internal
                                  href={link.slug}
                                  label={link.label}
                                  className="header__menu-item-sp"
                                  data-v={V}
                                />
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null
            ) : (
              <div key={entry.key} {...{ [V]: "" }} className="q-item q-py-xs">
                <QBtn
                  design="flat"
                  internal
                  href={entry.slug}
                  label={entry.label}
                  className={`icon-none text-white text-center text-uppercase font-size-18 text-weight-600${expanded ? " hidden" : ""}`}
                  data-v={V}
                />
              </div>
            ),
          )}
        </div>

        <div {...{ [V]: "" }} className="absolute-bottom flex justify-center q-py-md">
          <QBtn
            design="flat"
            className="text-white"
            href="https://www.youtube.com/@nutdesign1795"
            target="_blank"
            data-v={V}
          >
            <QIcon name="mdi-youtube" size="24px" data-v={V} />
          </QBtn>
          <QBtn
            design="flat"
            className="text-white"
            href="https://www.facebook.com/Nutdesign247"
            target="_blank"
            data-v={V}
          >
            <QIcon name="mdi-facebook" size="24px" data-v={V} />
          </QBtn>
          <QBtn
            design="flat"
            className="text-white"
            href="https://www.tiktok.com/@nutdesignhanoi"
            target="_blank"
            data-v={V}
          >
            <QIcon name="fa-brands fa-tiktok" size="20px" data-v={V} />
          </QBtn>
        </div>
      </aside>
    </div>
  );
}
