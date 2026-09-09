"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { commitNote, sendJson } from "@/app/admin/admin-fetch";
import type { CommitResult } from "@/lib/admin-types";
import {
  MAX_SOCIALS,
  MAX_SUPPORT_LINKS,
  SOCIAL_ICONS,
  emptySupportLink,
  nextSocialId,
  validateFooter,
} from "@/lib/footer";
import type { FooterContent } from "@/lib/types";

/**
 * Ô nhập một dòng (hoặc một khối) kèm chỗ hiện lỗi.
 *
 * Khai báo ở **ngoài** `FooterEditor`, không phải bên trong. Một component định nghĩa trong thân
 * component cha là một kiểu component **mới sau mỗi lần render**: React thấy kiểu khác thì tháo cây
 * cũ và dựng lại, nên ô nhập mất focus sau đúng một ký tự vừa gõ. Đây là lỗi chỉ lộ ra khi dùng
 * thật chứ không lộ ra ở `tsc` hay ở lint.
 */
function TextField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  multiline,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  hint?: string;
  error?: string;
  multiline?: boolean;
}) {
  return (
    <div className={"adm-field" + (error ? " adm-field--bad" : "")}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          className="adm-input adm-input--area"
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input id={id} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint ? <p className="adm-field__hint">{hint}</p> : null}
      {error ? <p className="adm-inline-error">{error}</p> : null}
    </div>
  );
}

/**
 * Form sửa chân trang.
 *
 * Kiểm tra ngay khi gõ bằng **đúng hàm** mà endpoint dùng (`validateFooter`), nên thứ hiện ra dưới ô
 * nhập là thứ máy chủ sẽ nói. Bản ở đây chỉ để tiện; hàng rào thật vẫn ở phía máy chủ, vì bản luật
 * trong trình duyệt là bản đã tải về từ lúc nào không biết.
 *
 * Biểu tượng mạng xã hội là ô **chọn**, không phải ô gõ: giá trị của nó là tên lớp CSS, và cho gõ
 * tay ở đây là cho người biên tập đổi markup — xem `SOCIAL_ICONS` trong `lib/footer.ts`.
 */
export default function FooterEditor({ initial }: { initial: FooterContent }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [footer, setFooter] = useState<FooterContent>(initial);
  const [saved, setSaved] = useState<FooterContent>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [commit, setCommit] = useState<CommitResult | null>(null);

  const issues = useMemo(() => validateFooter(footer), [footer]);
  const dirty = useMemo(
    () => JSON.stringify(footer) !== JSON.stringify(saved),
    [footer, saved],
  );

  function patch(change: Partial<FooterContent>) {
    setFooter((previous) => ({ ...previous, ...change }));
  }

  /**
   * Nối một ô chữ của `footer` vào `TextField`.
   *
   * Là **hàm thường trả về JSX**, không phải một component: gọi `text(...)` thì kiểu component mà
   * React nhìn thấy vẫn là `TextField` khai báo ở ngoài, nên cây không bị dựng lại sau mỗi lần gõ.
   * Viết thành `<Field …/>` mới là chỗ sinh ra lỗi mất focus.
   */
  function text(
    name: keyof FooterContent & string,
    label: string,
    options: { hint?: string; multiline?: boolean } = {},
  ) {
    const value = footer[name];
    if (typeof value !== "string") return null;
    return (
      <TextField
        id={`footer-${name}`}
        label={label}
        value={value}
        onChange={(next) => patch({ [name]: next } as Partial<FooterContent>)}
        error={issues[name]}
        hint={options.hint}
        multiline={options.multiline}
      />
    );
  }

  async function save() {
    setBusy(true);
    setError(null);
    setMessage(null);

    const result = await sendJson<{ footer: FooterContent; summary: string; commit: CommitResult }>(
      "/api/admin/footer",
      "PUT",
      { footer },
    );
    setBusy(false);

    if (!result.ok) {
      setError([result.error, ...result.messages].filter(Boolean).join(" · "));
      return;
    }

    setFooter(result.footer);
    setSaved(result.footer);
    setCommit(result.commit);
    setMessage(result.summary === "Không có thay đổi" ? "Không có gì để lưu." : result.summary);
    startTransition(() => router.refresh());
  }

  const blocked = Object.keys(issues).length > 0;

  return (
    <>
      {error ? <div className="adm-error">{error}</div> : null}
      {message ? (
        <div className="adm-note">
          Đã lưu: {message} {commit ? commitNote(commit) : null}
        </div>
      ) : null}

      {/* ------------------------------------------------ cột 1 */}
      <fieldset className="adm-fieldset">
        <legend>Cột 1 — thương hiệu và bản đồ</legend>
        {text("brandHeading", "Tiêu đề cột")}
        {text("openingHours", "Dòng giờ mở cửa", { hint: "Hiện ngay dưới các dòng thông tin liên hệ. Để trống thì không hiện dòng nào." })}
        {text("mapLabel", "Chữ trên nút bản đồ")}
        {text("mapHref", "Liên kết bản đồ", { hint: "Địa chỉ chia sẻ của Google Maps. Khác với bản đồ nhúng ở màn hình Cài đặt." })}
      </fieldset>

      {/* ------------------------------------------------ cột 2 */}
      <fieldset className="adm-fieldset">
        <legend>Cột 2 — mạng xã hội</legend>
        {text("socialHeading", "Tiêu đề cột")}

        {issues.socials ? <p className="adm-inline-error">{issues.socials}</p> : null}

        <div className="adm-objlist">
          {footer.socials.map((social, index) => {
            const at = (field: string) => issues[`socials.${index}.${field}`];
            return (
              <div className="adm-objitem" key={social.id}>
                <div className="adm-objitem__head">
                  <strong>Biểu tượng {index + 1}</strong>
                  <div className="adm-objitem__tools">
                    <button
                      type="button"
                      className="adm-linkbtn"
                      disabled={index === 0}
                      onClick={() => {
                        const next = [...footer.socials];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        patch({ socials: next });
                      }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-linkbtn"
                      disabled={index === footer.socials.length - 1}
                      onClick={() => {
                        const next = [...footer.socials];
                        [next[index], next[index + 1]] = [next[index + 1], next[index]];
                        patch({ socials: next });
                      }}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-linkbtn adm-linkbtn--danger"
                      onClick={() =>
                        patch({ socials: footer.socials.filter((_, i) => i !== index) })
                      }
                    >
                      Xoá
                    </button>
                  </div>
                </div>

                <div className={"adm-field" + (at("icon") ? " adm-field--bad" : "")}>
                  <label htmlFor={`social-icon-${social.id}`}>Biểu tượng</label>
                  <select
                    id={`social-icon-${social.id}`}
                    className="adm-select"
                    value={social.icon}
                    onChange={(e) => {
                      const next = [...footer.socials];
                      next[index] = { ...social, icon: e.target.value };
                      patch({ socials: next });
                    }}
                  >
                    {/* Giá trị hiện tại không nằm trong danh sách (dữ liệu cũ) vẫn phải chọn được,
                        nếu không thì mở form ra là đã âm thầm đổi mất biểu tượng. */}
                    {SOCIAL_ICONS.some((icon) => icon.value === social.icon) ? null : (
                      <option value={social.icon}>{social.icon} (không rõ)</option>
                    )}
                    {SOCIAL_ICONS.map((icon) => (
                      <option key={icon.value} value={icon.value}>
                        {icon.label}
                      </option>
                    ))}
                  </select>
                  {at("icon") ? <p className="adm-inline-error">{at("icon")}</p> : null}
                </div>

                <div className={"adm-field" + (at("href") ? " adm-field--bad" : "")}>
                  <label htmlFor={`social-href-${social.id}`}>Liên kết</label>
                  <input
                    id={`social-href-${social.id}`}
                    className="adm-input"
                    value={social.href}
                    onChange={(e) => {
                      const next = [...footer.socials];
                      next[index] = { ...social, href: e.target.value };
                      patch({ socials: next });
                    }}
                  />
                  {at("href") ? <p className="adm-inline-error">{at("href")}</p> : null}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          disabled={footer.socials.length >= MAX_SOCIALS}
          onClick={() =>
            patch({
              socials: [
                ...footer.socials,
                { id: nextSocialId(footer.socials), href: "https://", icon: SOCIAL_ICONS[0].value },
              ],
            })
          }
        >
          + Thêm biểu tượng
        </button>
      </fieldset>

      {/* ------------------------------------------------ cột 3 */}
      <fieldset className="adm-fieldset">
        <legend>Cột 3 — hỗ trợ khách hàng</legend>
        {text("supportHeading", "Tiêu đề cột")}

        {issues.supportLinks ? <p className="adm-inline-error">{issues.supportLinks}</p> : null}

        <div className="adm-objlist">
          {footer.supportLinks.map((link, index) => {
            const at = (field: string) => issues[`supportLinks.${index}.${field}`];
            return (
              <div className="adm-objitem" key={index}>
                <div className="adm-objitem__head">
                  <strong>{link.label || `Liên kết ${index + 1}`}</strong>
                  <div className="adm-objitem__tools">
                    <button
                      type="button"
                      className="adm-linkbtn"
                      disabled={index === 0}
                      onClick={() => {
                        const next = [...footer.supportLinks];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        patch({ supportLinks: next });
                      }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-linkbtn"
                      disabled={index === footer.supportLinks.length - 1}
                      onClick={() => {
                        const next = [...footer.supportLinks];
                        [next[index], next[index + 1]] = [next[index + 1], next[index]];
                        patch({ supportLinks: next });
                      }}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-linkbtn adm-linkbtn--danger"
                      onClick={() =>
                        patch({ supportLinks: footer.supportLinks.filter((_, i) => i !== index) })
                      }
                    >
                      Xoá
                    </button>
                  </div>
                </div>

                <div className={"adm-field" + (at("label") ? " adm-field--bad" : "")}>
                  <label htmlFor={`support-label-${index}`}>Nhãn</label>
                  <input
                    id={`support-label-${index}`}
                    className="adm-input"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...footer.supportLinks];
                      next[index] = { ...link, label: e.target.value };
                      patch({ supportLinks: next });
                    }}
                  />
                  {at("label") ? <p className="adm-inline-error">{at("label")}</p> : null}
                </div>

                <div className={"adm-field" + (at("href") ? " adm-field--bad" : "")}>
                  <label htmlFor={`support-href-${index}`}>Đường dẫn</label>
                  <input
                    id={`support-href-${index}`}
                    className="adm-input"
                    value={link.href}
                    onChange={(e) => {
                      const next = [...footer.supportLinks];
                      next[index] = { ...link, href: e.target.value };
                      patch({ supportLinks: next });
                    }}
                  />
                  {at("href") ? <p className="adm-inline-error">{at("href")}</p> : null}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          disabled={footer.supportLinks.length >= MAX_SUPPORT_LINKS}
          onClick={() => patch({ supportLinks: [...footer.supportLinks, emptySupportLink()] })}
        >
          + Thêm liên kết
        </button>
      </fieldset>

      {/* ------------------------------------------------ cột 4 */}
      <fieldset className="adm-fieldset">
        <legend>Cột 4 — đặt lịch tư vấn</legend>
        {text("bookingHeading", "Tiêu đề cột")}
        {text("bookingIntro", "Đoạn giới thiệu", { multiline: true })}

        <div className={"adm-field" + (issues["teamLink.label"] ? " adm-field--bad" : "")}>
          <label htmlFor="footer-team-label">Dòng đội ngũ — chữ</label>
          <input
            id="footer-team-label"
            className="adm-input"
            value={footer.teamLink.label}
            onChange={(e) => patch({ teamLink: { ...footer.teamLink, label: e.target.value } })}
          />
          {issues["teamLink.label"] ? (
            <p className="adm-inline-error">{issues["teamLink.label"]}</p>
          ) : null}
        </div>

        <div className={"adm-field" + (issues["teamLink.href"] ? " adm-field--bad" : "")}>
          <label htmlFor="footer-team-href">Dòng đội ngũ — đường dẫn</label>
          <input
            id="footer-team-href"
            className="adm-input"
            value={footer.teamLink.href}
            onChange={(e) => patch({ teamLink: { ...footer.teamLink, href: e.target.value } })}
          />
          {issues["teamLink.href"] ? (
            <p className="adm-inline-error">{issues["teamLink.href"]}</p>
          ) : null}
        </div>

        {text("directorLine", "Dòng phụ trách", { hint: "Dòng này không có liên kết, đúng như bản gốc." })}
      </fieldset>

      {/* ------------------------------------------------ dải cuối */}
      <fieldset className="adm-fieldset">
        <legend>Dải cuối trang</legend>
        {text("copyright", "Dòng bản quyền")}
      </fieldset>

      <div className="adm-toolbar">
        <button type="button" className="adm-btn" disabled={busy || blocked} onClick={() => void save()}>
          {busy ? "Đang lưu…" : "Lưu chân trang"}
        </button>
        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          disabled={busy || !dirty}
          onClick={() => {
            setFooter(saved);
            setError(null);
            setMessage(null);
          }}
        >
          Hoàn tác
        </button>
        <span className="adm-dim">
          {blocked
            ? "Còn ô chưa hợp lệ — sửa xong mới lưu được."
            : dirty
              ? "Có thay đổi chưa lưu."
              : "Chưa có thay đổi."}
        </span>
        {pending ? <span className="adm-dim">Đang cập nhật…</span> : null}
      </div>
    </>
  );
}
