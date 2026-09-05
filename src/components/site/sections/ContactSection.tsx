"use client";

import { useState } from "react";
import QBtn from "@/components/site/quasar/QBtn";
import QIcon from "@/components/site/quasar/QIcon";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import { useScreen } from "@/lib/screen";

const V = "data-v-bcde9780";

export type ContactSectionProps = {
  title?: string;
  positionTitle?: string;
  dark?: boolean;
  fullWidthButton?: boolean;
};

type ContactForm = {
  name: string;
  phone: string;
  email: string;
  title: string;
  description: string;
  agree: boolean;
};

const EMPTY: ContactForm = {
  name: "",
  phone: "",
  email: "",
  title: "",
  description: "",
  agree: false,
};

/**
 * Port of the original `ContactSection.vue` (scope id `data-v-bcde9780`): the "Nhận giải pháp
 * thiết kế…" contact form, in its two layouts — `fullWidthButton` puts the consent checkbox on
 * its own row with a full-width submit underneath, otherwise checkbox and submit share a row.
 *
 * Submit is LOCAL ONLY: the original POSTed to `/public/contact` and raised a Quasar notify;
 * this clone has no backend, so the handler just `preventDefault`s and resets the fields. The
 * DOM is otherwise untouched — no extra markup, no new class names.
 */
export default function ContactSection({
  title = "Tiêu đề",
  positionTitle = "left",
  dark = false,
  fullWidthButton = true,
}: ContactSectionProps) {
  const screen = useScreen();
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const formWrapRef = useIntersectAnimate<HTMLDivElement>("fadeInUp");
  const [form, setForm] = useState<ContactForm>(EMPTY);

  const set = <K extends keyof ContactForm>(key: K, value: ContactForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setForm(EMPTY);
  };

  const sectionClass = [dark ? "bg-dark text-white" : "", screen.ltMd ? "q-pa-lg" : "q-pa-xl"]
    .filter(Boolean)
    .join(" ");

  const consent = (
    <>
      <input
        {...{ [V]: "", label: "" }}
        id="agree"
        type="checkbox"
        required
        checked={form.agree}
        onChange={(e) => set("agree", e.target.checked)}
      />
      <label {...{ [V]: "" }} className="inline" htmlFor="agree">
        {" Khi thực hiện hoạt động này đồng nghĩa với việc Quý khách đã đồng ý với Quy định & Điều khoản sử dụng trên trang của chúng tôi. "}
      </label>
    </>
  );

  return (
    <section {...{ [V]: "" }} ref={sectionRef} className={sectionClass}>
      <h2
        {...{ [V]: "" }}
        className={
          "heading-title relative-position text-uppercase text-weight-600 text-" + positionTitle
        }
      >
        {title}
      </h2>
      <div {...{ [V]: "" }} ref={formWrapRef}>
        <form {...{ [V]: "" }} className="q-form" onSubmit={onSubmit}>
          <div {...{ [V]: "" }} className="row q-col-gutter-md">
            <div {...{ [V]: "" }} className="col-12 col-md-6 col-lg-6">
              <input
                {...{ [V]: "" }}
                type="text"
                className="input-contact"
                id="fullName"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Tên quý khách *"
                spellCheck={false}
              />
            </div>
            <div {...{ [V]: "" }} className="col-12 col-md-6 col-lg-6">
              <input
                {...{ [V]: "" }}
                type="text"
                className="input-contact"
                id="phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="Số điện thoại *"
                spellCheck={false}
              />
            </div>
            <div {...{ [V]: "" }} className="col-12 col-md-12 col-lg-12">
              <input
                {...{ [V]: "" }}
                type="email"
                className="input-contact"
                required
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="Email *"
                spellCheck={false}
              />
            </div>
            <div {...{ [V]: "" }} className="col-12 col-sm-12">
              <input
                {...{ [V]: "" }}
                type="text"
                className="input-contact"
                id="title"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="Địa chỉ, khu vực, vị trí của công trình"
              />
            </div>
            <div {...{ [V]: "" }} className="col-12">
              <textarea
                {...{ [V]: "" }}
                spellCheck={false}
                id="description"
                name="description"
                className="input-contact"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Nội dung liên hệ"
                rows={4}
              />
            </div>
          </div>
          <div {...{ [V]: "" }} className="q-ml-none q-mt-md">
            {fullWidthButton ? (
              <div {...{ [V]: "" }}>{consent}</div>
            ) : (
              <div {...{ [V]: "" }}>
                <div {...{ [V]: "" }} className="row q-col-gutter-md items-baseline">
                  <div {...{ [V]: "" }} className="col-12 col-md-9">
                    {consent}
                  </div>
                  <div
                    {...{ [V]: "" }}
                    className={"col-12 col-md-3" + (screen.ltSm ? " full-width" : " text-right")}
                  >
                    <QBtn
                      data-v={V}
                      type="submit"
                      className={
                        "q-pa-sm" +
                        (screen.ltSm ? " full-width" : "") +
                        (dark ? " btn-light" : " btn-dark")
                      }
                      noCaps
                      design="unelevated"
                      dense
                    >
                      <div {...{ [V]: "" }} className="flex items-center q-px-lg">
                        <QIcon
                          data-v={V}
                          name="fa-regular fa-paper-plane"
                          size="18px"
                          className="q-mr-sm"
                        />
                        <span {...{ [V]: "" }}>Gửi đăng ký</span>
                      </div>
                    </QBtn>
                  </div>
                </div>
              </div>
            )}
          </div>
          {fullWidthButton ? (
            <div {...{ [V]: "" }} className="text-right">
              <QBtn
                data-v={V}
                type="submit"
                className={"q-pa-sm q-mt-md full-width" + (dark ? " btn-light" : " btn-dark")}
                noCaps
                design="unelevated"
                dense
              >
                <div {...{ [V]: "" }} className="flex items-center q-px-xl">
                  <QIcon
                    data-v={V}
                    name="fa-regular fa-paper-plane"
                    size="18px"
                    className="q-mr-sm"
                  />
                  <span {...{ [V]: "" }}>Gửi đăng ký</span>
                </div>
              </QBtn>
            </div>
          ) : null}
        </form>
      </div>
    </section>
  );
}
