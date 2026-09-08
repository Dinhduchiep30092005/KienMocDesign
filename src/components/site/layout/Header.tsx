"use client";

import { Fragment, useCallback, useRef, useState } from "react";
import Link from "next/link";
import QBtn from "../quasar/QBtn";
import QImg from "../quasar/QImg";
import MobileHeader from "./MobileHeader";
import { buildMenu, SIDE_RIGHT, type MenuEntry } from "./menu";
import { useVueTransition } from "./useVueTransition";
import { useScreen } from "@/lib/screen";
import { useCategories } from "../ContentProvider";

const V = "data-v-3d049e95";
export const LOGO_SRC = "/assets/logo-kienmoc.png";

/**
 * Port of HeaderComponent. Fixed, 120 px tall, `bg-dark-95` (rgba(8,8,8,.85)); it does not react to
 * scrolling on the original either. Hovering a top-level item with children opens a full-width
 * panel; leaving it closes after 250 ms, exactly as the original's timeout.
 */
export default function Header({ headerRef }: { headerRef?: React.Ref<HTMLElement> }) {
  const categories = useCategories();
  const menu = buildMenu(categories);
  const screen = useScreen();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = useCallback((entry: MenuEntry) => {
    if (timer.current) clearTimeout(timer.current);
    setOpenKey(entry.childrens && entry.childrens.length ? entry.key : null);
  }, []);

  const scheduleClose = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpenKey(null), 250);
  }, []);

  const cancelClose = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const left = menu.filter((m) => m.side !== SIDE_RIGHT);
  const right = menu.filter((m) => m.side === SIDE_RIGHT);
  const groups = menu.find((m) => m.key === openKey)?.childrens || [];
  const { mounted, transitionClass } = useVueTransition("header__menu-child-fade", Boolean(openKey) && groups.length > 0, 500);

  const navBtn = (entry: MenuEntry) => (
    <QBtn
      key={entry.key}
      design="flat"
      internal
      href={entry.slug}
      label={entry.label}
      className="header__menu-link-pc text-white inline-block q-px-lg q-py-none"
      data-v={V}
      onMouseEnter={() => (entry.childrens ? open(entry) : setOpenKey(null))}
      onMouseLeave={() => entry.childrens && scheduleClose()}
    />
  );

  return (
    <header
      ref={headerRef}
      {...{ [V]: "" }}
      className={[
        "q-header q-layout__section--marginal fixed-top text-white",
        screen.ltMd ? "bg-color-unset" : "bg-dark-95",
      ].join(" ")}
    >
      {screen.ltMd ? (
        <MobileHeader menu={menu} />
      ) : (
        <div {...{ [V]: "" }} className="header__menu--pc">
          <div {...{ [V]: "" }} className="row justify-between items-center q-px-xl q-mx-xl">
            <div {...{ [V]: "" }} className="header__menu-left-pc flex justify-start">
              {left.map(navBtn)}
            </div>
            <Link
              {...{ [V]: "" }}
              className="column items-center logo-scale text-underline-none text-white"
              href="/"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...{ [V]: "" }} src={LOGO_SRC} alt="Logo Kiến Mộc Design" className="img-logo" />
            </Link>
            <div {...{ [V]: "" }} className="header__menu-right-pc flex justify-end">
              {right.map(navBtn)}
            </div>
          </div>
        </div>
      )}

      {mounted && !screen.ltMd ? (
        <div
          {...{ [V]: "" }}
          className={`header__menu-child--fullwidth header__border-top--light bg-dark-95 text-white ${transitionClass}`}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div {...{ [V]: "" }} className="q-py-xl q-px-xl q-mx-xl">
            <div {...{ [V]: "" }} className="row justify-between">
              {groups.map((group, index) => (
                <Fragment key={"child-" + index}>
                  {group.col ? (
                    <div {...{ [V]: "" }} className={index === 0 ? "w-20 q-pl-md" : "w-10"}>
                      <div {...{ [V]: "" }} className="header__menu-col-pc">
                        {group.col.map((link) => (
                          <div key={link.slug} {...{ [V]: "" }} className="header__menu-item-pc">
                            <QBtn
                              design="flat"
                              internal
                              href={link.slug}
                              label={link.label}
                              className="text-white q-pa-none header__menu-child-link-pc"
                              data-v={V}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {group.categories ? (
                    <div {...{ [V]: "" }} style={{ width: `${group.categories.length * 20}%` }}>
                      <div {...{ [V]: "" }} className="flex justify-end q-mr-md">
                        {group.categories.map((link, i) => (
                          <div
                            key={link.label + i}
                            {...{ [V]: "" }}
                            style={{ width: 100 / group.categories!.length + "%" }}
                          >
                            <Link
                              {...{ [V]: "" }}
                              className="text-underline-none q-ml-xl block text-white"
                              href={link.slug}
                            >
                              {link.img ? <QImg src={link.img} data-v={V} /> : null}
                              <div {...{ [V]: "" }} className="q-mt-lg text-uppercase">
                                {link.label}
                              </div>
                            </Link>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="q-layout__shadow absolute-full overflow-hidden no-pointer-events" />
    </header>
  );
}
