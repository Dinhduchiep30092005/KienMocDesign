"use client";

import { useState } from "react";
import Link from "next/link";
import QBtn from "../quasar/QBtn";
import QIcon from "../quasar/QIcon";
import QInput from "../quasar/QInput";
import { useScreen } from "@/lib/screen";
import { CONTACT_TYPE } from "@/lib/content";
import { useContactInfo, useFooter } from "../ContentProvider";

const V = "data-v-30f8b545";

/**
 * Port of FooterComponent. The contact lines come from the CMS contact-info snapshot minus the
 * `type: 4` map-url entry, exactly as the original filters them. The booking form posts nowhere:
 * the live endpoint is not part of the clone, so submitting only clears the fields.
 *
 * **Chữ và liên kết đọc từ `footer.json`**, trước đây ghi cứng ngay trong file này (hằng `MAP_LINK`
 * và mảng `SOCIALS`). Cùng cách làm với các nút liên hệ nổi: dữ liệu mặc định của file đúng bằng
 * những chuỗi từng ghi cứng, từng ký tự một, nên HTML sinh ra không đổi một byte nào — điều đó được
 * kiểm bằng phép so sánh nguyên văn khối `<footer>` trong `npm run check:e2e`.
 *
 * Chỉ **nội dung** ra ngoài. Bốn cột, tên lớp và biểu mẫu đặt lịch vẫn nằm ở đây: người biên tập
 * đổi được chữ, không đổi được markup — đúng ranh giới mà cả bản clone pixel-perfect dựa vào.
 *
 * Hai dòng có biểu tượng ở cột cuối cố tình là hai trường khác nhau chứ không phải một danh sách:
 * dòng đội ngũ là `<Link>`, dòng phụ trách là `<span>` không có liên kết. Gộp chúng lại sẽ cần một ô
 * bật/tắt "có phải liên kết không" — tức là cho người biên tập đổi thẻ HTML.
 */
export default function Footer() {
  const screen = useScreen();
  const [form, setForm] = useState({ name: "", email: "", phone: "", date: "" });
  const [sent, setSent] = useState(false);

  const footer = useFooter();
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
                {footer.brandHeading}
              </div>
              {lines.map((line) => (
                <div key={line.type} {...{ [V]: "" }} className="q-mb-sm">
                  {line.name}: {line.detail}
                </div>
              ))}
              <p {...{ [V]: "" }}>{footer.openingHours}</p>
            </div>
            <div {...{ [V]: "" }}>
              <QBtn
                design="unelevated"
                dense
                noCaps
                href={footer.mapHref}
                target="_blank"
                className="btn-dark q-px-lg q-mt-lg btn-map"
                data-v={V}
              >
                <QIcon name="map" className="on-left" data-v={V} />
                <span className="block">{footer.mapLabel}</span>
              </QBtn>
            </div>
          </div>

          <div {...{ [V]: "" }} className={"column " + (screen.ltMd ? "q-mb-xl" : "q-pr-lg")}>
            <div {...{ [V]: "" }} className={headingClass}>
              {footer.socialHeading}
            </div>
            <div {...{ [V]: "" }} className="column">
              <div {...{ [V]: "" }} className="row justify-start gap-2">
                {footer.socials.map((social) => (
                  <QBtn
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    className="bg-white text-white bg-black icon-social-network"
                    data-v={V}
                  >
                    <i {...{ [V]: "" }} className={social.icon} />
                  </QBtn>
                ))}
              </div>
            </div>
          </div>

          <div {...{ [V]: "" }} className={"column " + (screen.ltMd ? "q-mb-xl" : "")}>
            <div {...{ [V]: "" }} className={headingClass}>
              {footer.supportHeading}
            </div>
            {footer.supportLinks.map((link) => (
              <Link
                key={link.href}
                {...{ [V]: "" }}
                className="text-underline-none text-black"
                href={link.href}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div {...{ [V]: "" }} className="column block-contact">
            <div {...{ [V]: "" }} className={headingClass}>
              <div {...{ [V]: "" }}>{footer.bookingHeading}</div>
            </div>
            <div {...{ [V]: "" }}>
              <p {...{ [V]: "" }} className="q-mb-none">
                {footer.bookingIntro}
              </p>
              <div {...{ [V]: "" }}>
                <Link
                  {...{ [V]: "" }}
                  href={footer.teamLink.href}
                  className="text-black text-underline-none flex no-wrap items-center"
                >
                  <QIcon name="fas fa-user-friends" size="15px" data-v={V} />
                  <span {...{ [V]: "" }} className="q-ml-sm font-size-14">
                    {footer.teamLink.label}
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
                    {footer.directorLine}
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
        {footer.copyright}
      </div>
    </footer>
  );
}
