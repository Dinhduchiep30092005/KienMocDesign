"use client";

import { useState } from "react";
import Link from "next/link";
import QBtn from "../quasar/QBtn";
import QIcon from "../quasar/QIcon";
import QInput from "../quasar/QInput";
import { useScreen } from "@/lib/screen";
import { CONTACT_TYPE } from "@/lib/content";
import { useContactInfo } from "../ContentProvider";

const V = "data-v-30f8b545";
const MAP_LINK = "https://maps.app.goo.gl/ay4N3jnoJarhpFr18";

const SOCIALS: [string, string][] = [
  ["https://www.facebook.com/Nutdesign247", "fab fa-facebook-f"],
  ["https://www.youtube.com/@nutdesign1795", "fab fa-youtube"],
  ["https://www.tiktok.com/@nutdesign", "fa-brands fa-tiktok"],
  ["https://www.behance.net/designnut1", "fa-brands fa-behance"],
];

/**
 * Port of FooterComponent. The contact lines come from the CMS contact-info snapshot minus the
 * `type: 4` map-url entry, exactly as the original filters them. The booking form posts nowhere:
 * the live endpoint is not part of the clone, so submitting only clears the fields.
 */
export default function Footer() {
  const screen = useScreen();
  const [form, setForm] = useState({ name: "", email: "", phone: "", date: "" });
  const [sent, setSent] = useState(false);

  const lines = useContactInfo().filter((c) => c.type !== CONTACT_TYPE.mapUrl);
  const headingClass =
    "heading-title text-weight-600 text-uppercase " + (screen.ltMd ? "q-mb-md" : "q-mb-lg");

  return (
    <footer {...{ [V]: "" }} className="relative-position bg-grey-4">
      <div {...{ [V]: "" }} className="block-footer flex">
        <div {...{ [V]: "" }} className="content-footer flex wrap w-100">
          <div {...{ [V]: "" }} className={"column " + (screen.ltMd ? "q-mb-xl q-pr-md" : "")}>
            <div {...{ [V]: "" }} className={"column justify-start " + (screen.ltMd ? "" : "q-pr-xl")}>
              <div {...{ [V]: "" }} className={headingClass}>
                Kiến Mộc Design
              </div>
              {lines.map((line) => (
                <div key={line.type} {...{ [V]: "" }} className="q-mb-sm">
                  {line.name}: {line.detail}
                </div>
              ))}
              <p {...{ [V]: "" }}>Thời gian mở cửa: 8h30 – 18h00 từ Thứ 2 đến Thứ 7</p>
            </div>
            <div {...{ [V]: "" }}>
              <QBtn
                design="unelevated"
                dense
                noCaps
                href={MAP_LINK}
                target="_blank"
                className="btn-dark q-px-lg q-mt-lg btn-map"
                data-v={V}
              >
                <QIcon name="map" className="on-left" data-v={V} />
                <span className="block">Kiến Mộc Design trên Google Map</span>
              </QBtn>
            </div>
          </div>

          <div {...{ [V]: "" }} className={"column " + (screen.ltMd ? "q-mb-xl" : "q-pr-lg")}>
            <div {...{ [V]: "" }} className={headingClass}>
              Thông tin liên hệ
            </div>
            <div {...{ [V]: "" }} className="column">
              <div {...{ [V]: "" }} className="row justify-start gap-2">
                {SOCIALS.map(([href, icon]) => (
                  <QBtn
                    key={href}
                    href={href}
                    target="_blank"
                    className="bg-white text-white bg-black icon-social-network"
                    data-v={V}
                  >
                    <i {...{ [V]: "" }} className={icon} />
                  </QBtn>
                ))}
              </div>
            </div>
          </div>

          <div {...{ [V]: "" }} className={"column " + (screen.ltMd ? "q-mb-xl" : "")}>
            <div {...{ [V]: "" }} className={headingClass}>
              Hỗ trợ khách hàng
            </div>
            <Link
              {...{ [V]: "" }}
              className="text-underline-none text-black"
              href="/chinh-sach-bao-mat-thong-tin"
            >
              Chính sách bảo mật thông tin
            </Link>
            <Link
              {...{ [V]: "" }}
              className="text-underline-none text-black"
              href="/quy-dinh-va-chinh-sach"
            >
              Quy định và chính sách
            </Link>
          </div>

          <div {...{ [V]: "" }} className="column block-contact">
            <div {...{ [V]: "" }} className={headingClass}>
              <div {...{ [V]: "" }}>Đặt lịch tư vấn</div>
            </div>
            <div {...{ [V]: "" }}>
              <p {...{ [V]: "" }} className="q-mb-none">
                Đặt lịch hẹn trực tiếp tại showroom để được các KTS Kiến Mộc Design tư vấn.
              </p>
              <div {...{ [V]: "" }}>
                <Link
                  {...{ [V]: "" }}
                  href="/doi-ngu-kien-truc-su"
                  className="text-black text-underline-none flex no-wrap items-center"
                >
                  <QIcon name="fas fa-user-friends" size="15px" data-v={V} />
                  <span {...{ [V]: "" }} className="q-ml-sm font-size-14">
                    Đội ngũ KTS nhiều năm kinh nghiệm
                  </span>
                </Link>
              </div>
              <div {...{ [V]: "" }}>
                <span
                  {...{ [V]: "" }}
                  className="text-black text-underline-none flex no-wrap items-center"
                >
                  <QIcon name="fas fa-user-tie" size="15px" data-v={V} />
                  <span {...{ [V]: "" }} className="q-ml-sm font-size-14">
                    KTS - TGĐ: Ngọc Tùng
                  </span>
                </span>
              </div>
            </div>

            <form
              {...{ [V]: "" }}
              className="q-form q-mt-md"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                setForm({ name: "", email: "", phone: "", date: "" });
              }}
            >
              <div {...{ [V]: "" }} className="row">
                <div {...{ [V]: "" }} className="col">
                  <QInput
                    label="Tên của quý khách *"
                    value={form.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    required
                    className="full-width"
                    data-v={V}
                  />
                </div>
              </div>
              <div {...{ [V]: "" }} className="row justify-between">
                <div {...{ [V]: "" }} className="col-6">
                  <QInput
                    label="Số điện thoại *"
                    type="tel"
                    value={form.phone}
                    onChange={(v) => setForm({ ...form, phone: v.replace(/[^0-9]/g, "") })}
                    required
                    className="full-width"
                    data-v={V}
                  />
                </div>
                <div {...{ [V]: "" }} className="col-5">
                  <QInput
                    label="Thời gian"
                    type="date"
                    value={form.date}
                    onChange={(v) => setForm({ ...form, date: v })}
                    data-v={V}
                  />
                </div>
              </div>
              <div {...{ [V]: "" }} className="row justify-between">
                <div {...{ [V]: "" }} className="col-6">
                  <QInput
                    label="Email *"
                    type="email"
                    value={form.email}
                    onChange={(v) => setForm({ ...form, email: v })}
                    required
                    className="full-width"
                    data-v={V}
                  />
                </div>
                <div {...{ [V]: "" }} className="col-5 flex justify-start">
                  <QBtn
                    design="flat"
                    dense
                    type="submit"
                    className="btn-submit text-uppercase q-pa-sm btn-contact-footer w-100 text-black"
                    data-v={V}
                  >
                    <QIcon
                      name="fa-regular fa-paper-plane"
                      size="18px"
                      className="q-mr-sm"
                      data-v={V}
                    />
                    <span {...{ [V]: "" }}>{sent ? "ĐÃ GỬI" : "ĐẶT LỊCH"}</span>
                  </QBtn>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div {...{ [V]: "" }} className="border-top text-center q-py-md font-size-14">
        2025 – Copyright by Kiến Mộc Design
      </div>
    </footer>
  );
}
