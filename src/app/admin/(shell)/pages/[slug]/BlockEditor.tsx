"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { DraftRecord, SyncLevel } from "@/lib/admin-types";
import {
  defaultProps,
  getBlockSchema,
  validateBlock,
  type ValidationContext,
} from "@/lib/blockSchemas";
import type { PreviewMessage } from "@/lib/preview-protocol";
import type { BodyBlock } from "@/lib/types";

import AddBlockPanel from "./AddBlockPanel";
import BlockList, { type BlockAction } from "./BlockList";
import FieldRenderer, { type FocusRequest } from "./FieldRenderer";
import HistoryPanel from "./HistoryPanel";
import PreviewPane from "./PreviewPane";
import { EditorAssetsProvider, type CatalogueItem, type MediaOption } from "./editor-assets";
import {
  commitNote,
  discardDraft,
  formatWhen,
  publish,
  restoreVersion,
  saveDraft,
  type SaveResult,
} from "./save-actions";

/**
 * Trình sửa khối, bố cục 3 cột: danh sách khối · xem trước · thuộc tính.
 *
 * Ba cột dùng chung đúng một cặp state — `selected` (khối) và `focus` (field) — nên mọi đường đi
 * đều quy về một chỗ: bấm ở cột trái, bấm trong khung xem trước, hay nhận thông điệp từ khung đều
 * chỉ là ba cách đặt cùng hai giá trị đó. Viết hai luồng riêng cho hai chiều là cách chắc chắn nhất
 * để chúng lệch nhau sau vài lần sửa.
 *
 * Ghi xuống đĩa đi qua `save-actions.ts`, và **mốc so sánh là `baseline`, không phải `initialBody`**.
 * `initialBody` là ảnh chụp lúc máy chủ dựng trang; sau một lần lưu thành công thì nội dung mới mới
 * là "chưa có thay đổi", còn giữ mốc cũ thì trình sửa báo "có thay đổi chưa lưu" mãi mãi. `baseline`
 * được đặt lại bằng đúng thứ máy chủ trả về — không phải thứ vừa gửi đi — nên nó là nội dung thật
 * sự nằm trên đĩa.
 */
export default function BlockEditor({
  slug,
  apiBase,
  previewPath,
  pageName,
  pageHref,
  initialBody,
  initialDraft,
  media,
  assetImages,
  catalogue,
  inheritedMapUrl,
}: {
  /** Chỉ để hiện ra cho người biên tập nhận ra mình đang ở đâu. */
  slug: string;
  /**
   * Tiền tố endpoint ghi: `/api/admin/pages/<slug>` hoặc `/api/admin/projects/<id>`.
   *
   * Trang danh mục và trang chi tiết dự án là cùng một việc — một mảng khối được kiểm tra rồi ghi
   * xuống JSON — nên chúng dùng chung trình sửa này, chung `save-actions` và chung handler ở
   * `block-routes.ts`. Thứ duy nhất khác nhau là ghi vào đâu, và nó nằm gọn trong hai prop này.
   */
  apiBase: string;
  /** Route xem trước tương ứng. */
  previewPath: string;
  pageName: string;
  pageHref: string;
  /** Nội dung đang mở: bản nháp nếu trang có nháp, không thì bản đã xuất bản. */
  initialBody: BodyBlock[];
  initialDraft: DraftRecord | null;
  media: MediaOption[];
  /**
   * Ảnh `/assets/…` của bản gốc. Chỉ dùng cho phần kiểm tra, không đưa vào bộ chọn ảnh: thư viện mà
   * người biên tập chọn từ đó là `/files`, còn đây là tài nguyên của bộ khung giao diện.
   */
  assetImages: string[];
  catalogue: CatalogueItem[];
  /** Địa chỉ bản đồ ở màn hình Cài đặt, hiện mờ trong ô `mapUrl` để trống. Chỉ để xem. */
  inheritedMapUrl: string;
}) {
  const [body, setBody] = useState<BodyBlock[]>(initialBody);
  const [selected, setSelected] = useState(initialBody.length > 0 ? 0 : -1);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [adding, setAdding] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);

  /* ---------------------------------------------------------------- trạng thái lưu */

  /** Nội dung đang nằm trên đĩa. Xem chú thích đầu component về việc vì sao không dùng `initialBody`. */
  const [baseline, setBaseline] = useState<BodyBlock[]>(initialBody);
  const [draft, setDraft] = useState<DraftRecord | null>(initialDraft);
  const [busy, setBusy] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [notice, setNotice] = useState<{
    level: SyncLevel;
    text: string;
    details: string[];
  } | null>(null);

  /**
   * Id bền cho từng khối, song song với `body`.
   *
   * Kéo-thả cần một khoá không đổi khi mục chuyển chỗ. Dùng chỉ số mảng làm khoá thì React thấy hai
   * mục đổi nội dung cho nhau chứ không thấy một mục di chuyển, và ô soạn thảo đang mở ở cột phải —
   * vốn là `contentEditable` không kiểm soát — sẽ giữ lại nội dung của khối cũ.
   */
  // Bộ đếm khởi tạo bằng số khối ban đầu, và id ban đầu tính thẳng từ chỉ số: đọc `ref.current`
  // ngay trong thân render là thứ React không bảo đảm chạy đúng một lần.
  const nextId = useRef(initialBody.length);
  const [ids, setIds] = useState<string[]>(() => initialBody.map((_, index) => `b${index}`));
  const newId = () => `b${nextId.current++}`;

  const block = selected >= 0 ? body[selected] : undefined;
  const schema = block ? getBlockSchema(block.name) : undefined;

  const context = useMemo<ValidationContext>(
    () => ({
      images: new Set([...media.map((item) => item.url), ...assetImages]),
      refs: new Set(catalogue.map((item) => item.ref)),
    }),
    [media, assetImages, catalogue],
  );

  const allIssues = useMemo(
    () => body.map((entry) => validateBlock(entry.name, entry.props ?? {}, context)),
    [body, context],
  );

  const issues =
    selected >= 0 && allIssues[selected] ? allIssues[selected] : { errors: {}, warnings: {} };

  const totalErrors = useMemo(
    () => allIssues.reduce((sum, item) => sum + Object.keys(item.errors).length, 0),
    [allIssues],
  );

  const dirty = useMemo(
    () => JSON.stringify(body) !== JSON.stringify(baseline),
    [body, baseline],
  );

  /**
   * Trang có bản nháp chưa xuất bản.
   *
   * Khác `dirty`: `dirty` là "khác với thứ trên đĩa", còn cái này là "thứ trên đĩa khác với thứ đang
   * công khai". Đóng tab rồi mở lại thì `dirty` về false nhưng trang vẫn đang có nháp.
   */
  const hasDraft = draft?.status === "draft";

  /* ---------------------------------------------------------------- thao tác trên khối */

  function setProp(key: string, value: unknown) {
    setBody((prev) =>
      prev.map((entry, index) =>
        index === selected ? { ...entry, props: { ...entry.props, [key]: value } } : entry,
      ),
    );
  }

  function reorder(from: number, to: number) {
    const move = <T,>(list: T[]) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    };
    setBody(move);
    setIds(move);
    // Khối đang chọn phải đi theo chỗ mới của nó, không ở lại vị trí cũ.
    setSelected((current) => (current === from ? to : current));
  }

  function runAction(index: number, action: BlockAction) {
    if (action === "delete") {
      setPendingDelete(index);
      return;
    }

    if (action === "duplicate") {
      setBody((prev) => [
        ...prev.slice(0, index + 1),
        // Bản sao sâu: hai khối dùng chung một object `props` thì sửa cái này đổi luôn cái kia.
        structuredClone(prev[index]),
        ...prev.slice(index + 1),
      ]);
      setIds((prev) => [...prev.slice(0, index + 1), newId(), ...prev.slice(index + 1)]);
      setSelected(index + 1);
      return;
    }

    setBody((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, hidden: !entry.hidden } : entry)),
    );
  }

  function confirmDelete() {
    const index = pendingDelete;
    if (index === null) return;
    setBody((prev) => prev.filter((_, i) => i !== index));
    setIds((prev) => prev.filter((_, i) => i !== index));
    setSelected((current) => {
      if (body.length <= 1) return -1;
      return current > index ? current - 1 : Math.min(current, body.length - 2);
    });
    setPendingDelete(null);
  }

  function addBlock(name: string) {
    // Chèn ngay sau khối đang chọn: thêm khối gần như luôn là "thêm vào chỗ tôi đang đứng".
    const at = selected >= 0 ? selected + 1 : body.length;
    setBody((prev) => [
      ...prev.slice(0, at),
      { name, props: defaultProps(name) },
      ...prev.slice(at),
    ]);
    setIds((prev) => [...prev.slice(0, at), newId(), ...prev.slice(at)]);
    setSelected(at);
    setAdding(false);
  }

  function reset() {
    setBody(baseline);
    setIds(baseline.map(() => newId()));
    setSelected(baseline.length > 0 ? 0 : -1);
  }

  /* ---------------------------------------------------------------- lưu · xuất bản · khôi phục */

  /**
   * Một chỗ duy nhất nhận kết quả của cả bốn lệnh ghi.
   *
   * Nội dung mới lấy từ `result.body` — thứ máy chủ **đã ghi** — chứ không phải từ `body` đang có
   * trong tay: hai bên trùng nhau ở lần lưu bình thường, nhưng "Khôi phục" trả về nội dung hoàn
   * toàn khác, và tin vào bản trong tay ở nhánh đó là hiện một đằng lưu một nẻo.
   */
  function applyResult(result: SaveResult, okText: string) {
    setBusy(false);

    if (!result.ok) {
      // Nội dung bị từ chối: khó chịu nhưng không mất gì, nên đây là cảnh báo vàng chứ không đỏ.
      setNotice({ level: "warn", text: result.error, details: result.messages });
      return;
    }

    setBody(result.body);
    setBaseline(result.body);
    setDraft(result.draft);

    // Số khối đổi (khôi phục một bản có ít/nhiều khối hơn) thì id cũ không còn ứng với khối nào.
    if (result.body.length !== ids.length) {
      setIds(result.body.map(() => newId()));
      setSelected(result.body.length > 0 ? 0 : -1);
    } else if (selected >= result.body.length) {
      setSelected(result.body.length > 0 ? 0 : -1);
    }

    const note = commitNote(result.commit);
    const level = result.commit.level;
    setNotice({
      level,
      // Lưu xong mà chưa lên được remote thì câu đầu tiên phải nói điều đó, không phải "đã lưu".
      text:
        level === "alert"
          ? `${okText}, NHƯNG thay đổi chưa lên remote — sẽ mất khi deploy lại.`
          : `${okText}: ${result.summary}`,
      details: note ? [note] : [],
    });
  }

  async function run(action: () => Promise<SaveResult>, okText: string) {
    setBusy(true);
    setNotice(null);
    applyResult(await action(), okText);
  }

  /* ---------------------------------------------------------------- đồng bộ với khung xem trước */

  const onPreviewMessage = useCallback((message: PreviewMessage) => {
    if (message.type !== "select-field") return;
    setSelected(message.blockId);
    if (message.fieldPath) {
      // `nonce` để lần bấm thứ hai vào **cùng** một field vẫn là một yêu cầu mới.
      setFocus({ path: message.fieldPath, openPicker: message.isImage, nonce: Date.now() });
    }
  }, []);

  // Đưa ô nhập tương ứng vào tầm nhìn và làm nó sáng lên một nhịp, để thấy rõ đang sửa cái gì.
  useEffect(() => {
    if (!focus) return;
    const id = `f-${focus.path.replace(/\./g, "-")}`;
    const input = document.getElementById(id);
    const field = input?.closest(".adm-field");
    if (!field) return;

    field.scrollIntoView({ behavior: "smooth", block: "center" });
    if (input instanceof HTMLElement) input.focus({ preventScroll: true });

    field.classList.add("adm-field--focus");
    const timer = window.setTimeout(() => field.classList.remove("adm-field--focus"), 1200);
    return () => window.clearTimeout(timer);
  }, [focus]);

  return (
    <EditorAssetsProvider media={media} catalogue={catalogue} inheritedMapUrl={inheritedMapUrl}>
      <div className="adm-editor">
        <header className="adm-editor__head">
          <div>
            <h1 className="adm-page-title">{pageName}</h1>
            <p className="adm-page-sub">
              <code className="adm-code">{slug}</code> · {body.length} khối ·{" "}
              <a href={pageHref} target="_blank" rel="noreferrer">
                Xem trang thật ↗
              </a>
              {draft ? (
                <>
                  {" · "}
                  <span className="adm-dim">
                    {hasDraft ? "Nháp lưu lúc " : "Sửa lần cuối "}
                    {formatWhen(draft.updatedAt)} bởi {draft.updatedBy}
                  </span>
                </>
              ) : null}
            </p>
          </div>
          <div className="adm-editor__state">
            {totalErrors > 0 ? (
              <span className="adm-badge adm-badge--bad">
                {totalErrors} lỗi trên {allIssues.filter((i) => Object.keys(i.errors).length).length}{" "}
                khối
              </span>
            ) : null}

            {hasDraft ? (
              <span className="adm-badge adm-badge--warn">Nháp chưa xuất bản</span>
            ) : (
              <span className="adm-badge adm-badge--ok">Đã xuất bản</span>
            )}

            {dirty ? <span className="adm-badge adm-badge--warn">Thay đổi chưa lưu</span> : null}

            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              disabled={busy}
              onClick={() => setHistoryOpen(true)}
            >
              Bản trước
            </button>

            {dirty ? (
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                disabled={busy}
                onClick={reset}
              >
                Đặt lại
              </button>
            ) : null}

            {hasDraft ? (
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                disabled={busy}
                onClick={() => run(() => discardDraft(apiBase), "Đã bỏ bản nháp")}
              >
                Bỏ nháp
              </button>
            ) : null}

            {/*
              Lưu nháp bị khoá khi còn lỗi, y như Xuất bản. Máy chủ chặn cả hai như nhau (xem
              `saveDraftAction`), nên cho bấm được ở đây chỉ đổi một nút xám thành một thông báo lỗi.
            */}
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              disabled={busy || !dirty || totalErrors > 0}
              onClick={() => run(() => saveDraft(apiBase, body), "Đã lưu nháp")}
            >
              Lưu nháp
            </button>

            <button
              type="button"
              className="adm-btn"
              disabled={busy || totalErrors > 0 || (!dirty && !hasDraft)}
              onClick={() => run(() => publish(apiBase, body), "Đã xuất bản")}
            >
              {busy ? "Đang xử lý…" : "Xuất bản"}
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

        <div className="adm-editor__cols">
          <BlockList
            body={body}
            ids={ids}
            selected={selected}
            errorCounts={allIssues.map((item) => Object.keys(item.errors).length)}
            onSelect={setSelected}
            onReorder={reorder}
            onAction={runAction}
            onAdd={() => setAdding(true)}
          />

          <PreviewPane
            previewPath={previewPath}
            body={body}
            selected={selected}
            onPreviewMessage={onPreviewMessage}
          />

          <section className="adm-editor__props">
            <div className="adm-editor__colhead">Thuộc tính khối</div>

            {!block ? (
              <p className="adm-dim">Trang này chưa có khối nào.</p>
            ) : !schema ? (
              <p className="adm-inline-error">
                Khối <code className="adm-code">{block.name}</code> chưa có schema, không sinh được
                form. Bổ sung vào <code className="adm-code">src/lib/blockSchemas.ts</code>.
              </p>
            ) : (
              <>
                <div className="adm-editor__propshead">
                  <strong>{schema.label}</strong>
                  <p className="adm-dim">{schema.description}</p>
                </div>

                {schema.fields.length === 0 ? (
                  <p className="adm-dim">Khối này không có thuộc tính nào để sửa.</p>
                ) : (
                  schema.fields.map((field) => (
                    <FieldRenderer
                      // Đổi khối phải dựng lại ô soạn thảo: vùng contentEditable là uncontrolled,
                      // nội dung chỉ được ghi vào lúc gắn vào DOM. Khoá theo id bền chứ không theo
                      // chỉ số, để kéo-thả không làm nội dung ở lại vị trí cũ.
                      key={`${ids[selected]}-${field.key}`}
                      field={field}
                      value={block.props?.[field.key]}
                      path={field.key}
                      issues={issues}
                      focus={focus}
                      onChange={(next) => setProp(field.key, next)}
                    />
                  ))
                )}
              </>
            )}
          </section>
        </div>

        {adding ? <AddBlockPanel onPick={addBlock} onClose={() => setAdding(false)} /> : null}

        {historyOpen ? (
          <HistoryPanel
            apiBase={apiBase}
            busy={busy}
            onClose={() => setHistoryOpen(false)}
            onRestore={(index) => {
              setHistoryOpen(false);
              run(() => restoreVersion(apiBase, index), "Đã khôi phục vào bản nháp");
            }}
          />
        ) : null}

        {pendingDelete !== null ? (
          <div className="adm-modal" role="dialog" aria-modal="true">
            <div className="adm-modal__box">
              <div className="adm-modal__head">
                <strong>Xoá khối này?</strong>
              </div>
              <p>
                Khối <strong>{getBlockSchema(body[pendingDelete]?.name)?.label ?? "?"}</strong> ở vị
                trí {pendingDelete + 1} sẽ bị bỏ khỏi trang. Chưa ghi xuống file cho tới khi bấm lưu.
              </p>
              <div className="adm-modal__actions">
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => setPendingDelete(null)}
                >
                  Huỷ
                </button>
                <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete}>
                  Xoá khối
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </EditorAssetsProvider>
  );
}
