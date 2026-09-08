"use client";

import { useMemo, useState } from "react";

import {
  blockLabel,
  getBlockSchema,
  validateBlock,
  type ValidationContext,
} from "@/lib/blockSchemas";
import { richTextToPlain } from "@/lib/rich-text";
import type { BodyBlock } from "@/lib/types";

import FieldRenderer from "./FieldRenderer";
import { EditorAssetsProvider, type CatalogueItem, type MediaOption } from "./editor-assets";

/**
 * Trình sửa khối, bố cục 3 cột.
 *
 * Task 03 dựng **cột phải**: chọn một khối ở cột trái thì cột phải sinh đúng form của khối đó từ
 * `blockSchemas.ts`, sửa field nào là state cục bộ đổi ngay. Cột trái mới ở mức chọn khối, cột giữa
 * mới ở mức xem trang thật — kéo-thả, thêm/xoá khối và preview cập nhật theo thời gian thực là
 * Task 04, lưu xuống file là Task 05.
 *
 * Không có nút Lưu ở đây là có chủ đích: Task 05 mới là nơi có kiểm tra phía máy chủ, ghi file an
 * toàn và revalidate. Một nút Lưu dựng vội bây giờ sẽ ghi đè `body` mà không qua những thứ đó.
 */
export default function BlockEditor({
  slug,
  pageName,
  pageHref,
  initialBody,
  media,
  assetImages,
  catalogue,
}: {
  slug: string;
  pageName: string;
  pageHref: string;
  initialBody: BodyBlock[];
  media: MediaOption[];
  /**
   * Ảnh `/assets/…` của bản gốc. Chỉ dùng cho phần kiểm tra, không đưa vào bộ chọn ảnh: thư viện mà
   * người biên tập chọn từ đó là `/files`, còn đây là tài nguyên của bộ khung giao diện.
   */
  assetImages: string[];
  catalogue: CatalogueItem[];
}) {
  const [body, setBody] = useState<BodyBlock[]>(initialBody);
  const [selected, setSelected] = useState(initialBody.length > 0 ? 0 : -1);

  const block = selected >= 0 ? body[selected] : undefined;
  const schema = block ? getBlockSchema(block.name) : undefined;

  /**
   * Hai tập này là thứ chỉ nơi gọi mới biết, và là cách duy nhất bắt được hai lỗi âm thầm: ảnh đã bị
   * xoá khỏi thư viện (trang thật hiện ô vỡ) và bài viết đã bị xoá mà khối vẫn trỏ tới
   * (`resolveItems` bỏ qua id lạ, thẻ biến mất khỏi trang mà không báo gì).
   */
  const context = useMemo<ValidationContext>(
    () => ({
      images: new Set([...media.map((item) => item.url), ...assetImages]),
      refs: new Set(catalogue.map((item) => item.ref)),
    }),
    [media, assetImages, catalogue],
  );

  /**
   * Kiểm tra **mọi** khối, không chỉ khối đang chọn: một trang có tới 8 khối, và lỗi nằm ở khối
   * chưa mở thì người biên tập không có cách nào biết ngoài việc bấm thử từng cái. Cột trái vì thế
   * mang sẵn số lỗi của từng khối.
   */
  const allIssues = useMemo(
    () => body.map((entry) => validateBlock(entry.name, entry.props ?? {}, context)),
    [body, context],
  );

  const issues = selected >= 0 && allIssues[selected]
    ? allIssues[selected]
    : { errors: {}, warnings: {} };

  const totalErrors = useMemo(
    () => allIssues.reduce((sum, item) => sum + Object.keys(item.errors).length, 0),
    [allIssues],
  );

  const dirty = useMemo(() => JSON.stringify(body) !== JSON.stringify(initialBody), [body, initialBody]);

  /**
   * Ghi một field vào khối đang chọn. Trải `props` cũ trước để những khoá không có input —
   * `fontSizeTitle`, `childName` — không biến mất chỉ vì người biên tập sửa một field khác.
   */
  function setProp(key: string, value: unknown) {
    setBody((prev) =>
      prev.map((entry, index) =>
        index === selected ? { ...entry, props: { ...entry.props, [key]: value } } : entry,
      ),
    );
  }

  return (
    <EditorAssetsProvider media={media} catalogue={catalogue}>
      <div className="adm-editor">
        <header className="adm-editor__head">
          <div>
            <h1 className="adm-page-title">{pageName}</h1>
            <p className="adm-page-sub">
              <code className="adm-code">{slug}</code> · {body.length} khối ·{" "}
              <a href={pageHref} target="_blank" rel="noreferrer">
                Xem trang thật ↗
              </a>
            </p>
          </div>
          <div className="adm-editor__state">
            {totalErrors > 0 ? (
              <span className="adm-badge adm-badge--bad">
                {totalErrors} lỗi trên {allIssues.filter((i) => Object.keys(i.errors).length).length}{" "}
                khối
              </span>
            ) : null}
            {dirty ? (
              <>
                <span className="adm-badge adm-badge--warn">Có thay đổi chưa lưu</span>
                <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setBody(initialBody)}>
                  Đặt lại
                </button>
              </>
            ) : (
              <span className="adm-dim">Chưa có thay đổi</span>
            )}
          </div>
        </header>

        <div className="adm-editor__cols">
          <BlockList
            body={body}
            selected={selected}
            errorCounts={allIssues.map((item) => Object.keys(item.errors).length)}
            onSelect={setSelected}
          />

          <section className="adm-editor__preview">
            <div className="adm-editor__colhead">Xem trước</div>
            <iframe className="adm-editor__frame" src={pageHref} title="Xem trước trang" />
            <p className="adm-note">
              Khung này đang tải trang thật đã lưu. Cập nhật theo thời gian thực khi sửa field là
              phần việc của Task 04.
            </p>
          </section>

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
                      // nội dung chỉ được ghi vào lúc gắn vào DOM.
                      key={`${selected}-${field.key}`}
                      field={field}
                      value={block.props?.[field.key]}
                      path={field.key}
                      issues={issues}
                      onChange={(next) => setProp(field.key, next)}
                    />
                  ))
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </EditorAssetsProvider>
  );
}

/** Tóm tắt một dòng cho từng khối trong danh sách: lấy chữ đầu tiên tìm được trong props. */
function summarize(block: BodyBlock): string {
  const props = block.props ?? {};
  for (const key of ["title", "titleForm", "name", "content"]) {
    const value = props[key];
    if (typeof value === "string" && value.trim()) {
      const text = richTextToPlain(value);
      if (text) return text.length > 60 ? text.slice(0, 60) + "…" : text;
    }
  }
  return "";
}

function BlockList({
  body,
  selected,
  errorCounts,
  onSelect,
}: {
  body: BodyBlock[];
  selected: number;
  /** Số lỗi của từng khối, cùng thứ tự với `body`. */
  errorCounts: number[];
  onSelect: (index: number) => void;
}) {
  return (
    <section className="adm-editor__list">
      <div className="adm-editor__colhead">Các khối</div>
      <ol className="adm-blocklist">
        {body.map((block, index) => {
          const summary = summarize(block);
          return (
            <li key={`${block.name}-${index}`}>
              <button
                type="button"
                className={"adm-blockitem" + (index === selected ? " adm-blockitem--on" : "")}
                onClick={() => onSelect(index)}
              >
                <span className="adm-blockitem__num">{index + 1}</span>
                <span className="adm-blockitem__body">
                  <span className="adm-blockitem__name">{blockLabel(block.name)}</span>
                  {summary ? <span className="adm-blockitem__sub">{summary}</span> : null}
                </span>
                {errorCounts[index] ? (
                  <span className="adm-blockitem__bad" title={`${errorCounts[index]} lỗi`}>
                    {errorCounts[index]}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="adm-note">Kéo-thả đổi thứ tự, thêm và xoá khối sẽ có ở Task 04.</p>
    </section>
  );
}
