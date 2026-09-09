"use client";

import { useMemo, useState } from "react";

import { commitNote, sendJson } from "@/app/admin/admin-fetch";
import type { CommitResult, SyncLevel } from "@/lib/admin-types";
import { CONTACT_FIELDS, validateContactDrafts, type ContactDraft } from "@/lib/contact-schema";
import { CONTACT_TYPE } from "@/lib/content";
import {
  MAX_FLOATING_BUTTONS,
  nextButtonId,
  presentationOf,
  targetOf,
  validateFloatingButtons,
} from "@/lib/floating-buttons";
import type { FloatingButton } from "@/lib/types";

/**
 * Form Cài đặt: thông tin liên hệ và các nút liên hệ nổi ở cạnh phải màn hình.
 *
 * Mọi phép kiểm gọi thẳng hai module thuần (`contact-schema.ts`, `floating-buttons.ts`), đúng những
 * hàm mà endpoint ghi dùng. Không có bản kiểm riêng cho giao diện: hai bản sẽ lệch nhau, và bản
 * lỏng hơn là bản người dùng gặp — ô nhập báo xanh rồi bấm Lưu mới biết là sai.
 *
 * **Không có công tắc Hiện/Ẩn cho phần liên hệ**, dù dữ liệu có trường `isDisplay`: `Footer` in mọi
 * mục không phải bản đồ mà không đọc trường đó, `ContactMapSection` cũng không — nên công tắc ở đây
 * sẽ là một nút không làm gì. Giá trị sẵn có vẫn được chuyển tiếp nguyên vẹn khi ghi lại.
 */

type Props = {
  initialContact: ContactDraft[];
  initialButtons: FloatingButton[];
  /** Ảnh trong thư viện `/files` — thứ người biên tập tự tải lên. */
  mediaIcons: string[];
  /** Ảnh `/assets` của bản gốc; ba icon đang chạy nằm ở đây. */
  assetIcons: string[];
};

export default function SettingsForm({
  initialContact,
  initialButtons,
  mediaIcons,
  assetIcons,
}: Props) {
  const [drafts, setDrafts] = useState<ContactDraft[]>(initialContact);
  const [buttons, setButtons] = useState<FloatingButton[]>(initialButtons);
  const [baseline] = useState({ drafts: initialContact, buttons: initialButtons });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ level: SyncLevel; text: string; details: string[] } | null>(
    null,
  );

  const knownIcons = useMemo(
    () => new Set([...mediaIcons, ...assetIcons]),
    [mediaIcons, assetIcons],
  );

  const contactIssues = useMemo(() => validateContactDrafts(drafts), [drafts]);
  const buttonIssues = useMemo(
    () => validateFloatingButtons(buttons, knownIcons),
    [buttons, knownIcons],
  );
  const errorCount = Object.keys(contactIssues).length + Object.keys(buttonIssues).length;

  const dirty = useMemo(
    () =>
      JSON.stringify(drafts) !== JSON.stringify(baseline.drafts) ||
      JSON.stringify(buttons) !== JSON.stringify(baseline.buttons),
    [drafts, buttons, baseline],
  );

  /* ---------------------------------------------------------------- thao tác */

  function updateContact(type: number, patch: Partial<ContactDraft>) {
    setDrafts((prev) => prev.map((draft) => (draft.type === type ? { ...draft, ...patch } : draft)));
  }

  function updateButton(index: number, patch: Partial<FloatingButton>) {
    setButtons((prev) => prev.map((button, i) => (i === index ? { ...button, ...patch } : button)));
  }

  function moveButton(index: number, delta: -1 | 1) {
    setButtons((prev) => {
      const to = index + delta;
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[to]] = [next[to], next[index]];
      return next;
    });
  }

  function addButton() {
    setButtons((prev) =>
      prev.length >= MAX_FLOATING_BUTTONS
        ? prev
        : [...prev, { id: nextButtonId(prev), title: "", href: "", icon: "" }],
    );
  }

  async function save() {
    setBusy(true);
    setNotice(null);

    const result = await sendJson<{ summary: string; commit: CommitResult }>(
      "/api/admin/settings",
      "PUT",
      { items: drafts, buttons },
    );

    setBusy(false);

    if (!result.ok) {
      setNotice({ level: "warn", text: result.error, details: result.messages });
      return;
    }

    const note = commitNote(result.commit);
    setNotice({
      level: result.commit.level,
      text:
        result.commit.level === "alert"
          ? "Đã lưu, NHƯNG thay đổi chưa lên remote — sẽ mất khi deploy lại."
          : `Đã lưu: ${result.summary}`,
      details: note ? [note] : [],
    });
  }

  /** Đúng chuỗi mà `Footer` in ra cho mỗi dòng: `{nhãn}: {giá trị}`. */
  const footerLines = drafts
    .filter((draft) => draft.type !== CONTACT_TYPE.mapUrl && draft.detail.trim())
    .map((draft) => `${draft.name}: ${draft.detail}`);

  return (
    <>
      <header className="adm-editor__head">
        <div>
          <h1 className="adm-page-title">Cài đặt</h1>
          <p className="adm-page-sub">
            Thông tin liên hệ ở chân trang, địa chỉ bản đồ, và các nút liên hệ nổi cạnh phải màn
            hình.
          </p>
        </div>
        <div className="adm-editor__state">
          {errorCount > 0 ? <span className="adm-badge adm-badge--bad">{errorCount} lỗi</span> : null}
          {dirty ? (
            <span className="adm-badge adm-badge--warn">Có thay đổi chưa lưu</span>
          ) : (
            <span className="adm-dim">Chưa có thay đổi</span>
          )}
          {dirty ? (
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              disabled={busy}
              onClick={() => {
                setDrafts(baseline.drafts);
                setButtons(baseline.buttons);
              }}
            >
              Đặt lại
            </button>
          ) : null}
          <button
            type="button"
            className="adm-btn"
            disabled={busy || !dirty || errorCount > 0}
            onClick={save}
          >
            {busy ? "Đang lưu…" : "Lưu cài đặt"}
          </button>
        </div>
      </header>

      {notice ? (
        <div
          className={
            notice.level === "alert"
              ? "adm-note adm-note--alert"
              : notice.level === "warn"
                ? "adm-note adm-note--warn"
                : "adm-note"
          }
          role={notice.level === "alert" ? "alert" : undefined}
        >
          <strong>{notice.text}</strong>
          {notice.details.length > 0 ? (
            <ul className="adm-stack" style={{ marginTop: 6 }}>
              {notice.details.map((line, index) => (
                <li key={index}>{line}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="adm-menu-cols">
        <section>
          <div className="adm-editor__colhead">Thông tin liên hệ</div>

          {CONTACT_FIELDS.map((field) => {
            const draft = drafts.find((item) => item.type === field.type);
            if (!draft) return null;

            const nameError = contactIssues[`${field.type}.name`];
            const detailError = contactIssues[`${field.type}.detail`];

            return (
              <fieldset key={field.type} className="adm-fieldset">
                <legend>{field.label}</legend>

                <div className={"adm-field" + (nameError ? " adm-field--bad" : "")}>
                  <label htmlFor={`name-${field.type}`}>Nhãn hiển thị</label>
                  <input
                    id={`name-${field.type}`}
                    className="adm-input"
                    value={draft.name}
                    onChange={(event) => updateContact(field.type, { name: event.target.value })}
                  />
                  {nameError ? <p className="adm-inline-error">{nameError}</p> : null}
                </div>

                <div className={"adm-field" + (detailError ? " adm-field--bad" : "")}>
                  <label htmlFor={`detail-${field.type}`}>Giá trị</label>
                  {field.multiline ? (
                    <textarea
                      id={`detail-${field.type}`}
                      className="adm-input adm-input--area"
                      rows={field.type === CONTACT_TYPE.mapUrl ? 4 : 2}
                      value={draft.detail}
                      placeholder={field.placeholder}
                      onChange={(event) => updateContact(field.type, { detail: event.target.value })}
                    />
                  ) : (
                    <input
                      id={`detail-${field.type}`}
                      className="adm-input"
                      value={draft.detail}
                      placeholder={field.placeholder}
                      onChange={(event) => updateContact(field.type, { detail: event.target.value })}
                    />
                  )}
                  {field.hint ? <p className="adm-field__hint">{field.hint}</p> : null}
                  {detailError ? <p className="adm-inline-error">{detailError}</p> : null}
                </div>
              </fieldset>
            );
          })}

          {/* ------------------------------------------------------ nút liên hệ nổi */}

          <div className="adm-editor__colhead" style={{ marginTop: 24 }}>
            Nút liên hệ nổi
          </div>
          <p className="adm-field__hint" style={{ marginBottom: 12 }}>
            Xếp từ dưới lên: mục đầu tiên nằm thấp nhất. Bấm vào nút trên site là mở thẳng liên kết.
          </p>

          {buttonIssues.all ? <p className="adm-inline-error">{buttonIssues.all}</p> : null}

          {buttons.map((button, index) => {
            const titleError = buttonIssues[`${index}.title`];
            const hrefError = buttonIssues[`${index}.href`];
            const iconError = buttonIssues[`${index}.icon`];

            return (
              <fieldset key={button.id} className="adm-fieldset">
                <legend>Icon {index + 1}</legend>

                <div className="adm-iconrow">
                  <div className="adm-iconrow__thumb">
                    {button.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={button.icon} alt="" />
                    ) : (
                      <span className="adm-dim">—</span>
                    )}
                  </div>

                  <div className="adm-iconrow__fields">
                    <div className={"adm-field" + (titleError ? " adm-field--bad" : "")}>
                      <label htmlFor={`btn-title-${button.id}`}>Tiêu đề</label>
                      <input
                        id={`btn-title-${button.id}`}
                        className="adm-input"
                        value={button.title}
                        placeholder="Zalo"
                        onChange={(event) => updateButton(index, { title: event.target.value })}
                      />
                      <p className="adm-field__hint">
                        Cũng là chữ thay thế của ảnh (thuộc tính <code className="adm-code">alt</code>).
                      </p>
                      {titleError ? <p className="adm-inline-error">{titleError}</p> : null}
                    </div>

                    <div className={"adm-field" + (hrefError ? " adm-field--bad" : "")}>
                      <label htmlFor={`btn-href-${button.id}`}>Liên kết</label>
                      <input
                        id={`btn-href-${button.id}`}
                        className="adm-input"
                        value={button.href}
                        placeholder="tel:0971126621"
                        onChange={(event) => updateButton(index, { href: event.target.value })}
                      />
                      <p className="adm-field__hint">
                        {targetOf(button.href)
                          ? "Liên kết ngoài — sẽ mở ở tab mới."
                          : "tel: gọi thẳng · mailto: mở thư · / là trang trong site."}
                      </p>
                      {hrefError ? <p className="adm-inline-error">{hrefError}</p> : null}
                    </div>

                    <div className={"adm-field" + (iconError ? " adm-field--bad" : "")}>
                      <label htmlFor={`btn-icon-${button.id}`}>Ảnh icon</label>
                      <select
                        id={`btn-icon-${button.id}`}
                        className="adm-select"
                        value={button.icon}
                        onChange={(event) => updateButton(index, { icon: event.target.value })}
                      >
                        <option value="">— chọn ảnh —</option>
                        {assetIcons.length > 0 ? (
                          <optgroup label="Ảnh của bản gốc">
                            {assetIcons.map((src) => (
                              <option key={src} value={src}>
                                {src}
                              </option>
                            ))}
                          </optgroup>
                        ) : null}
                        {mediaIcons.length > 0 ? (
                          <optgroup label="Thư viện ảnh">
                            {mediaIcons.map((src) => (
                              <option key={src} value={src}>
                                {src}
                              </option>
                            ))}
                          </optgroup>
                        ) : null}
                      </select>
                      <p className="adm-field__hint">
                        Cần ảnh khác thì tải lên ở màn hình Thư viện, rồi quay lại chọn ở đây.
                      </p>
                      {iconError ? <p className="adm-inline-error">{iconError}</p> : null}
                    </div>
                  </div>

                  <div className="adm-iconrow__tools">
                    <button
                      type="button"
                      className="adm-linkbtn"
                      onClick={() => moveButton(index, -1)}
                      disabled={index === 0}
                      title="Chuyển xuống dưới"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-linkbtn"
                      onClick={() => moveButton(index, 1)}
                      disabled={index === buttons.length - 1}
                      title="Chuyển lên trên"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-linkbtn adm-linkbtn--danger"
                      onClick={() => setButtons((prev) => prev.filter((_, i) => i !== index))}
                      title="Xoá icon này"
                    >
                      Xoá
                    </button>
                  </div>
                </div>
              </fieldset>
            );
          })}

          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            onClick={addButton}
            disabled={buttons.length >= MAX_FLOATING_BUTTONS}
          >
            + Thêm icon
          </button>
          {buttons.length >= MAX_FLOATING_BUTTONS ? (
            <p className="adm-field__hint">
              Đã đủ {MAX_FLOATING_BUTTONS} icon — thêm nữa thì icon trên cùng sẽ trôi ra khỏi màn
              hình trên máy có màn hình thấp.
            </p>
          ) : null}
        </section>

        <section>
          <div className="adm-editor__colhead">Chân trang sẽ hiện</div>
          {/*
            Chỉ hiện đúng chuỗi chữ mà `Footer` in ra, không dựng lại giao diện. Chân trang thật
            dùng bộ CSS gốc của site, thứ mà `/admin` cố ý không nạp (xem CLAUDE.md); vẽ một bản
            gần giống sẽ là một bản trông khác trang thật, tệ hơn là không vẽ.
          */}
          {footerLines.length === 0 ? (
            <p className="adm-dim">(chưa có dòng nào)</p>
          ) : (
            <ul className="adm-stack">
              {footerLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}

          <div className="adm-editor__colhead" style={{ marginTop: 18 }}>
            Bản đồ
          </div>
          <p className="adm-dim">
            {drafts.find((draft) => draft.type === CONTACT_TYPE.mapUrl)?.detail.trim()
              ? "Dùng địa chỉ đã nhập ở bên trái."
              : "Chưa nhập — khối bản đồ dùng địa chỉ mặc định của bản gốc."}
          </p>

          <div className="adm-editor__colhead" style={{ marginTop: 18 }}>
            Cột icon trên site
          </div>
          {/*
            Vẽ đúng thứ tự xếp chồng thật: mục cuối danh sách nằm cao nhất. `presentationOf` là hàm
            mà component thật dùng để tính chỗ đứng, nên con số `bottom` ở đây không phải phỏng đoán.
          */}
          <ul className="adm-iconstack">
            {[...buttons].reverse().map((button, i) => {
              const index = buttons.length - 1 - i;
              const { style } = presentationOf(index);
              return (
                <li key={button.id}>
                  <span className="adm-iconstack__thumb">
                    {button.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={button.icon} alt="" />
                    ) : null}
                  </span>
                  <span>
                    <strong>{button.title || "(chưa có tiêu đề)"}</strong>
                    <br />
                    <span className="adm-dim">{button.href || "(chưa có liên kết)"}</span>
                    {style ? <span className="adm-dim"> · bottom {style.bottom}</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="adm-note" style={{ marginTop: 14 }}>
            Ba icon đầu dùng đúng ba chỗ mà CSS của bản gốc đã định sẵn. Từ icon thứ tư, chỗ đứng
            được tính thêm và xếp chồng lên trên, tránh nút “lên đầu trang”.
          </div>
        </section>
      </div>
    </>
  );
}
