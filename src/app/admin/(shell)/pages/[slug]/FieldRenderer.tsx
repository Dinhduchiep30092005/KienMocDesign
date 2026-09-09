"use client";

import { useEffect, useRef, useState } from "react";

import {
  emptyObjectItem,
  normalizeValue,
  type FieldIssues,
  type FieldSchema,
} from "@/lib/blockSchemas";
import { richTextToPlain, sanitizeRichText } from "@/lib/rich-text";

import { useEditorAssets } from "./editor-assets";
import { ItemPickerDialog, MediaPickerDialog } from "./pickers";

/**
 * Yêu cầu "đưa tôi tới field này", do khung xem trước gửi lên khi người dùng bấm vào chữ hoặc ảnh.
 *
 * `nonce` đổi sau mỗi lần bấm, kể cả bấm lại đúng field cũ — nếu không, lần bấm thứ hai vào cùng
 * một tấm ảnh sẽ không mở lại được thư viện vì state không đổi.
 */
export type FocusRequest = { path: string; openPicker: boolean; nonce: number };

/**
 * Sinh ô nhập cho đúng một field theo schema.
 *
 * Không có kiểu nào ở đây cho phép sửa class name hay cấu trúc DOM: bản clone pixel-perfect, markup
 * thuộc về component, người biên tập chỉ đổi nội dung. Kiểu field lạ (không nên xảy ra) hiện thông
 * báo thay vì lặng lẽ bỏ qua — lặng lẽ bỏ qua là cách một field biến mất khỏi form mà không ai biết.
 */
export default function FieldRenderer({
  field,
  value,
  path,
  issues,
  focus,
  onChange,
}: {
  field: FieldSchema;
  value: unknown;
  /** Đường dẫn tới field, dùng tra lỗi: `title`, `slides.0.name`. */
  path: string;
  issues: FieldIssues;
  focus?: FocusRequest | null;
  onChange: (next: unknown) => void;
}) {
  const error = issues.errors[path];
  const warning = issues.warnings[path];
  const id = `f-${path.replace(/\./g, "-")}`;

  return (
    <div className={"adm-field adm-field--block" + (error ? " adm-field--bad" : "")}>
      <label htmlFor={id}>
        {field.label}
        {field.required ? <span className="adm-req"> *</span> : null}
      </label>
      {field.hint ? <p className="adm-field__hint">{field.hint}</p> : null}

      <FieldInput
        id={id}
        field={field}
        value={value}
        path={path}
        issues={issues}
        focus={focus}
        onChange={onChange}
      />

      {error ? <p className="adm-inline-error">{error}</p> : null}
      {/* Cảnh báo hiện cả khi có lỗi: hai thứ nói về hai chuyện khác nhau. */}
      {warning ? <p className="adm-inline-warn">{warning}</p> : null}
    </div>
  );
}

function FieldInput({
  id,
  field,
  value,
  path,
  issues,
  focus,
  onChange,
}: {
  id: string;
  field: FieldSchema;
  value: unknown;
  path: string;
  issues: FieldIssues;
  focus?: FocusRequest | null;
  onChange: (next: unknown) => void;
}) {
  switch (field.type) {
    case "text":
      return <TextInput id={id} field={field} value={value} onChange={onChange} />;

    case "link":
      return (
        <input
          id={id}
          className="adm-input"
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder ?? "du-an/ten-du-an hoặc https://…"}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "number":
      return <NumberInput id={id} field={field} value={value} onChange={onChange} />;

    case "switch":
      return <SwitchInput id={id} value={Boolean(value)} onChange={onChange} />;

    case "select":
      return (
        <select
          id={id}
          className="adm-select"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">(mặc định)</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );

    case "richtext":
      return <RichTextInput id={id} value={typeof value === "string" ? value : ""} onChange={onChange} />;

    case "image":
      return (
        <ImageInput
          value={typeof value === "string" ? value : ""}
          // Bấm vào ảnh trong khung xem trước mở thẳng thư viện, không bắt đi vòng qua nút "Đổi ảnh".
          openNonce={focus?.path === path && focus.openPicker ? focus.nonce : 0}
          onChange={onChange}
        />
      );

    case "imageList":
      return <ImageListInput field={field} value={value} onChange={onChange} />;

    case "itemPicker":
      return <ItemPickerInput value={value} onChange={onChange} />;

    case "objectList":
      return (
        <ObjectListInput
          field={field}
          value={value}
          path={path}
          issues={issues}
          focus={focus}
          onChange={onChange}
        />
      );

    default:
      return <p className="adm-inline-error">Kiểu field chưa được hỗ trợ.</p>;
  }
}

/* ------------------------------------------------------------------ số */

function NumberInput({
  id,
  field,
  value,
  onChange,
}: {
  id: string;
  field: Extract<FieldSchema, { type: "number" }>;
  value: unknown;
  onChange: (next: unknown) => void;
}) {
  return (
    <span className="adm-number">
      <input
        id={id}
        className="adm-input"
        type="number"
        inputMode="numeric"
        min={field.min}
        max={field.max}
        placeholder={field.placeholder}
        value={value === null || value === undefined ? "" : String(value)}
        // `normalizeValue` là chỗ duy nhất quyết định lưu "12" hay 12, theo `emit` của từng block.
        onChange={(e) => onChange(normalizeValue(field, e.target.value))}
      />
      {field.unit ? <span className="adm-number__unit">{field.unit}</span> : null}
    </span>
  );
}

/* ------------------------------------------------------------------ chữ */

/**
 * Ô chữ một hoặc nhiều dòng.
 *
 * Phần đáng nói là `inheritsFromSettings`: với ô kiểu đó, để trống **không** phải là bỏ trống mà là
 * "dùng giá trị chung ở màn hình Cài đặt". Nhìn vào một ô rỗng thì không thể biết điều đó, nên giá
 * trị đang thực sự kế thừa được hiện mờ ngay trong ô làm placeholder, kèm một dòng nói rõ nó đến
 * từ đâu. Giá trị kế thừa chỉ để nhìn: nó không nằm trong `value` và không đi qua `onChange`, nên
 * không có đường nào để nó lọt vào props và dựng lại nguồn sự thật thứ hai.
 */
function TextInput({
  id,
  field,
  value,
  onChange,
}: {
  id: string;
  field: Extract<FieldSchema, { type: "text" }>;
  value: unknown;
  onChange: (next: unknown) => void;
}) {
  const { inheritedMapUrl } = useEditorAssets();
  const text = typeof value === "string" ? value : "";

  const inherited = field.inheritsFromSettings ? inheritedMapUrl : "";
  const placeholder = inherited && !text ? inherited : field.placeholder;

  return (
    <>
      {field.multiline ? (
        <textarea
          id={id}
          className="adm-input adm-input--area"
          value={text}
          placeholder={placeholder}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          id={id}
          className="adm-input"
          value={text}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {field.inheritsFromSettings && !text ? (
        <p className="adm-field__hint">
          {inherited
            ? "Đang lấy theo Cài đặt chung (địa chỉ hiện mờ ở trên)."
            : "Cài đặt chung chưa có địa chỉ bản đồ — khối này sẽ không hiện gì."}
        </p>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ bật/tắt */

function SwitchInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: boolean;
  onChange: (next: unknown) => void;
}) {
  // Chữ nằm **ngoài** nút, như `PageVisibilityToggle` ở bảng Trang: `.adm-switch` là cái pill và
  // bị khoá cứng 34x18px, nên một nhãn đặt bên trong sẽ tràn khỏi viền và đè lên knob.
  return (
    <span className="adm-switch-cell">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={value}
        className={"adm-switch" + (value ? " adm-switch--on" : "")}
        onClick={() => onChange(!value)}
      >
        <span className="adm-switch__knob" />
      </button>
      <span className="adm-switch__text">{value ? "Bật" : "Tắt"}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ soạn thảo nội dung */

const RICH_TOOLS: { command: string; label: string; title: string }[] = [
  { command: "bold", label: "B", title: "Đậm" },
  { command: "italic", label: "I", title: "Nghiêng" },
  { command: "underline", label: "U", title: "Gạch chân" },
  { command: "insertUnorderedList", label: "•", title: "Danh sách" },
  { command: "removeFormat", label: "⌫", title: "Xoá định dạng" },
];

/**
 * Ô soạn thảo HTML.
 *
 * Vùng soạn là `contentEditable` chứ không phải `<textarea>` chứa thẻ: yêu cầu của Task 03 là không
 * cho sửa cấu trúc thô. Vẫn có nút "HTML" để xem và sửa mã khi cần cứu một đoạn nội dung cũ.
 *
 * Vùng soạn là uncontrolled — React ghi `innerHTML` một lần lúc gắn vào DOM, sau đó để trình duyệt
 * tự quản. Ghi lại `innerHTML` sau mỗi phím sẽ nhảy con trỏ về đầu. Vì thế `BlockEditor` truyền
 * `key` theo block đang chọn, để đổi block là dựng lại ô soạn với nội dung mới.
 *
 * Làm sạch chạy hai lúc: khi dán (thứ nguy hiểm luôn đến từ clipboard) và khi rời ô — không chạy
 * theo từng phím, vì đặt lại `innerHTML` giữa lúc gõ cũng làm nhảy con trỏ.
 */
function RichTextInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (next: unknown) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value ?? "";
    }
    // Cố ý chỉ chạy lúc gắn vào DOM: xem doc comment ở trên.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (source) {
    return (
      <div className="adm-rich">
        <div className="adm-rich__bar">
          <button type="button" className="adm-rich__tool adm-rich__tool--on" onClick={() => setSource(false)}>
            HTML
          </button>
        </div>
        <textarea
          id={id}
          className="adm-input adm-input--area adm-rich__source"
          rows={8}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onChange(sanitizeRichText(e.target.value))}
        />
      </div>
    );
  }

  return (
    <div className="adm-rich">
      <div className="adm-rich__bar">
        {RICH_TOOLS.map((tool) => (
          <button
            key={tool.command}
            type="button"
            className="adm-rich__tool"
            title={tool.title}
            // Giữ con trỏ trong vùng soạn: nút nhận focus thì lệnh định dạng không biết áp vào đâu.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              // execCommand đã bị đánh dấu deprecated nhưng vẫn là cách duy nhất mọi trình duyệt
              // đều làm được định dạng inline mà không phải kéo cả một thư viện editor vào admin.
              document.execCommand(tool.command);
              if (ref.current) onChange(ref.current.innerHTML);
            }}
          >
            {tool.label}
          </button>
        ))}
        <button type="button" className="adm-rich__tool adm-rich__tool--right" onClick={() => setSource(true)}>
          HTML
        </button>
      </div>

      <div
        id={id}
        ref={ref}
        className="adm-rich__area"
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        onBlur={(e) => {
          const clean = sanitizeRichText((e.target as HTMLDivElement).innerHTML);
          (e.target as HTMLDivElement).innerHTML = clean;
          onChange(clean);
        }}
        onPaste={(e) => {
          e.preventDefault();
          const html = e.clipboardData.getData("text/html");
          const text = e.clipboardData.getData("text/plain");
          document.execCommand("insertHTML", false, html ? sanitizeRichText(html) : text);
          if (ref.current) onChange(ref.current.innerHTML);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ ảnh */

function ImageInput({
  value,
  openNonce,
  onChange,
}: {
  value: string;
  /** Khác 0 và khác lần trước = có yêu cầu mở thư viện từ khung xem trước. */
  openNonce: number;
  onChange: (next: unknown) => void;
}) {
  const [manualOpen, setManualOpen] = useState(false);
  const [dismissed, setDismissed] = useState(0);

  /**
   * Trạng thái mở là **dẫn xuất**, không phải một `useState` được một effect bật lên: một yêu cầu
   * từ khung xem trước mang `nonce` mới, và nonce đó chưa bị đóng thì hộp thoại đang mở. Đẩy qua
   * effect sẽ tốn thêm một lượt render và làm hộp thoại nháy một nhịp mới hiện.
   */
  const open = manualOpen || (openNonce > 0 && openNonce !== dismissed);

  const close = () => {
    setManualOpen(false);
    setDismissed(openNonce);
  };

  return (
    <div className="adm-imagefield">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="adm-imagefield__thumb" src={value} alt="" />
      ) : (
        <span className="adm-imagefield__thumb adm-imagefield__thumb--empty">Chưa có</span>
      )}
      <span className="adm-imagefield__side">
        <code className="adm-code">{value || "(trống)"}</code>
        <span className="adm-imagefield__tools">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setManualOpen(true)}>
            {value ? "Đổi ảnh" : "Chọn ảnh"}
          </button>
          {value ? (
            <button type="button" className="adm-linkbtn adm-linkbtn--danger" onClick={() => onChange("")}>
              Bỏ ảnh
            </button>
          ) : null}
        </span>
      </span>

      {open ? (
        <MediaPickerDialog current={value} onPick={(url) => onChange(url)} onClose={close} />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ danh sách ảnh */

function ImageListInput({
  field,
  value,
  onChange,
}: {
  field: Extract<FieldSchema, { type: "imageList" }>;
  value: unknown;
  onChange: (next: unknown) => void;
}) {
  const list = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
  const [open, setOpen] = useState(false);

  function update(next: Record<string, unknown>[]) {
    onChange(next);
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  }

  return (
    <div className="adm-imagelist">
      <ul className="adm-imagelist__grid">
        {list.map((item, index) => {
          const url = typeof item?.[field.itemKey] === "string" ? (item[field.itemKey] as string) : "";
          return (
            <li key={index} className="adm-imagelist__cell">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" loading="lazy" />
              <span className="adm-imagelist__tools">
                <button type="button" className="adm-linkbtn" onClick={() => move(index, -1)} disabled={index === 0}>
                  ←
                </button>
                <button
                  type="button"
                  className="adm-linkbtn"
                  onClick={() => move(index, 1)}
                  disabled={index === list.length - 1}
                >
                  →
                </button>
                <button
                  type="button"
                  className="adm-linkbtn adm-linkbtn--danger"
                  onClick={() => update(list.filter((_, i) => i !== index))}
                >
                  ✕
                </button>
              </span>
            </li>
          );
        })}
      </ul>

      <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setOpen(true)}>
        Thêm ảnh
      </button>

      {open ? (
        <MediaPickerDialog
          current=""
          // Phần tử mới chỉ có đúng khoá ảnh; `childName` của CMS chỉ tồn tại trên ảnh cũ và được
          // giữ nguyên vì các phần tử cũ không bị dựng lại.
          onPick={(url) => update([...list, { [field.itemKey]: url }])}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ chọn bài viết / chuyên mục */

function ItemPickerInput({ value, onChange }: { value: unknown; onChange: (next: unknown) => void }) {
  const { catalogue } = useEditorAssets();
  const [open, setOpen] = useState(false);

  const refs = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  const names = refs.map((ref) => catalogue.find((item) => item.ref === ref)?.name ?? ref);

  return (
    <div className="adm-itemfield">
      {refs.length === 0 ? (
        <p className="adm-dim">Chưa chọn mục nào.</p>
      ) : (
        <ul className="adm-chips">
          {names.slice(0, 6).map((name, index) => (
            <li key={refs[index]} className="adm-chip">
              {name}
            </li>
          ))}
          {names.length > 6 ? <li className="adm-chip adm-chip--more">+{names.length - 6} mục</li> : null}
        </ul>
      )}

      <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setOpen(true)}>
        Chọn nội dung ({refs.length})
      </button>

      {open ? (
        <ItemPickerDialog selected={refs} onChange={(next) => onChange(next)} onClose={() => setOpen(false)} />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ danh sách đối tượng */

function itemTitle(
  field: Extract<FieldSchema, { type: "objectList" }>,
  item: Record<string, unknown>,
  index: number,
): string {
  const raw = field.itemLabelKey ? item?.[field.itemLabelKey] : undefined;
  const text = typeof raw === "string" ? richTextToPlain(raw) : "";
  return text ? (text.length > 48 ? text.slice(0, 48) + "…" : text) : `Mục ${index + 1}`;
}

function ObjectListInput({
  field,
  value,
  path,
  issues,
  focus,
  onChange,
}: {
  field: Extract<FieldSchema, { type: "objectList" }>;
  value: unknown;
  path: string;
  issues: FieldIssues;
  focus?: FocusRequest | null;
  onChange: (next: unknown) => void;
}) {
  // `button` là một đối tượng đơn (hoặc null), không phải mảng — bản gốc lưu như vậy.
  if (field.single) {
    const item = value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;

    if (!item) {
      return (
        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          onClick={() => onChange(emptyObjectItem(field.fields))}
        >
          {field.addLabel ?? "Thêm"}
        </button>
      );
    }

    return (
      <div className="adm-objitem">
        <div className="adm-objitem__head">
          <strong>{field.label}</strong>
          <button type="button" className="adm-linkbtn adm-linkbtn--danger" onClick={() => onChange(null)}>
            Bỏ
          </button>
        </div>
        {field.fields.map((sub) => (
          <FieldRenderer
            key={sub.key}
            field={sub}
            value={item[sub.key]}
            path={`${path}.${sub.key}`}
            issues={issues}
            focus={focus}
            onChange={(next) => onChange({ ...item, [sub.key]: next })}
          />
        ))}
      </div>
    );
  }

  const list = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="adm-objlist">
      {list.map((item, index) => (
        <div key={index} className="adm-objitem">
          <div className="adm-objitem__head">
            <strong>{itemTitle(field, item, index)}</strong>
            <span className="adm-objitem__tools">
              <button type="button" className="adm-linkbtn" onClick={() => move(index, -1)} disabled={index === 0}>
                ↑
              </button>
              <button
                type="button"
                className="adm-linkbtn"
                onClick={() => move(index, 1)}
                disabled={index === list.length - 1}
              >
                ↓
              </button>
              <button
                type="button"
                className="adm-linkbtn adm-linkbtn--danger"
                onClick={() => onChange(list.filter((_, i) => i !== index))}
              >
                Xoá
              </button>
            </span>
          </div>

          {field.fields.map((sub) => (
            <FieldRenderer
              key={sub.key}
              field={sub}
              value={item[sub.key]}
              path={`${path}.${index}.${sub.key}`}
              issues={issues}
              focus={focus}
              // Trải `item` trước: mọi khoá CMS gửi kèm mà form không hiển thị (`childName`) phải
              // còn nguyên sau khi sửa một field khác.
              onChange={(next) =>
                onChange(list.map((entry, i) => (i === index ? { ...entry, [sub.key]: next } : entry)))
              }
            />
          ))}
        </div>
      ))}

      <button
        type="button"
        className="adm-btn adm-btn--ghost"
        onClick={() => onChange([...list, emptyObjectItem(field.fields)])}
      >
        {field.addLabel ?? "Thêm mục"}
      </button>
    </div>
  );
}
