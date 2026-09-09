"use client";

import { useMemo, useState } from "react";

import { commitNote, sendJson } from "@/app/admin/admin-fetch";
import type { CommitResult, SyncLevel } from "@/lib/admin-types";
import {
  CONTACT_FIELDS,
  validateContactDrafts,
  type ContactDraft,
} from "@/lib/contact-schema";
import { CONTACT_TYPE } from "@/lib/content";

/**
 * Form sửa thông tin liên hệ — nguồn của chân trang và khối bản đồ.
 *
 * Phép kiểm gọi thẳng `validateContactDrafts` của `contact-schema.ts`, đúng hàm mà endpoint ghi
 * dùng. Không có bản kiểm riêng cho giao diện: hai bản sẽ lệch nhau, và bản lỏng hơn sẽ là bản
 * người dùng gặp — ô nhập báo xanh rồi bấm Lưu mới biết là sai.
 *
 * **Không có công tắc Hiện/Ẩn**, dù dữ liệu có trường `isDisplay`. `Footer` in mọi mục không phải
 * bản đồ mà không đọc trường đó, còn `ContactMapSection` cũng không — nên một công tắc ở đây sẽ là
 * một nút bấm không làm gì cả. Giá trị sẵn có vẫn được chuyển tiếp nguyên vẹn khi ghi lại.
 */

export default function SettingsForm({ initial }: { initial: ContactDraft[] }) {
  const [drafts, setDrafts] = useState<ContactDraft[]>(initial);
  const [baseline] = useState<ContactDraft[]>(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ level: SyncLevel; text: string; details: string[] } | null>(
    null,
  );

  const issues = useMemo(() => validateContactDrafts(drafts), [drafts]);
  const hasErrors = Object.keys(issues).length > 0;

  const dirty = useMemo(
    () => JSON.stringify(drafts) !== JSON.stringify(baseline),
    [drafts, baseline],
  );

  function update(type: number, patch: Partial<ContactDraft>) {
    setDrafts((prev) => prev.map((draft) => (draft.type === type ? { ...draft, ...patch } : draft)));
  }

  async function save() {
    setBusy(true);
    setNotice(null);

    const result = await sendJson<{ summary: string; commit: CommitResult }>(
      "/api/admin/settings",
      "PUT",
      { items: drafts },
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
            Thông tin liên hệ hiện ở chân trang mọi trang, và địa chỉ bản đồ dùng cho khối bản đồ.
          </p>
        </div>
        <div className="adm-editor__state">
          {hasErrors ? (
            <span className="adm-badge adm-badge--bad">{Object.keys(issues).length} lỗi</span>
          ) : null}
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
              onClick={() => setDrafts(baseline)}
            >
              Đặt lại
            </button>
          ) : null}
          <button
            type="button"
            className="adm-btn"
            disabled={busy || !dirty || hasErrors}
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
          {CONTACT_FIELDS.map((field) => {
            const draft = drafts.find((item) => item.type === field.type);
            if (!draft) return null;

            const nameError = issues[`${field.type}.name`];
            const detailError = issues[`${field.type}.detail`];

            return (
              <fieldset key={field.type} className="adm-fieldset">
                <legend>{field.label}</legend>

                <div className={"adm-field" + (nameError ? " adm-field--bad" : "")}>
                  <label htmlFor={`name-${field.type}`}>Nhãn hiển thị</label>
                  <input
                    id={`name-${field.type}`}
                    className="adm-input"
                    value={draft.name}
                    onChange={(event) => update(field.type, { name: event.target.value })}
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
                      onChange={(event) => update(field.type, { detail: event.target.value })}
                    />
                  ) : (
                    <input
                      id={`detail-${field.type}`}
                      className="adm-input"
                      value={draft.detail}
                      placeholder={field.placeholder}
                      onChange={(event) => update(field.type, { detail: event.target.value })}
                    />
                  )}
                  {field.hint ? <p className="adm-field__hint">{field.hint}</p> : null}
                  {detailError ? <p className="adm-inline-error">{detailError}</p> : null}
                </div>
              </fieldset>
            );
          })}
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

          <div className="adm-note" style={{ marginTop: 14 }}>
            Thông tin này nằm trong layout, nên sửa xong là mọi trang đều đổi theo.
          </div>
        </section>
      </div>
    </>
  );
}
