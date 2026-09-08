"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useRef, useState } from "react";

import { blockLabel } from "@/lib/blockSchemas";
import { richTextToPlain } from "@/lib/rich-text";
import type { BodyBlock } from "@/lib/types";

/**
 * Cột trái: danh sách khối, kéo-thả đổi thứ tự, mỗi khối có menu Nhân bản / Ẩn / Xoá.
 *
 * Khoá của mỗi mục là một **id bền** do `BlockEditor` cấp, không phải chỉ số mảng. Kéo-thả mà khoá
 * là chỉ số thì React và dnd-kit nhìn thấy hai mục đổi nội dung cho nhau chứ không phải một mục
 * chuyển chỗ, và ô soạn thảo đang mở ở cột phải sẽ giữ nguyên nội dung cũ ở vị trí mới.
 */

/** Tóm tắt một dòng cho từng khối: lấy chữ đầu tiên tìm được trong props. */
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

export type BlockAction = "duplicate" | "toggle-hidden" | "delete";

function RowMenu({
  hidden,
  onAction,
}: {
  hidden: boolean;
  onAction: (action: BlockAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="adm-rowmenu" ref={ref}>
      <button
        type="button"
        className="adm-rowmenu__btn"
        aria-label="Tác vụ khác"
        aria-expanded={open}
        // Nút nằm trong một mục kéo-thả được: không chặn ở đây thì bấm menu bị hiểu là bắt đầu kéo.
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        ⋮
      </button>

      {open ? (
        <div className="adm-rowmenu__list" role="menu">
          {(
            [
              ["duplicate", "Nhân bản"],
              ["toggle-hidden", hidden ? "Hiện lại" : "Ẩn khối"],
              ["delete", "Xoá…"],
            ] as [BlockAction, string][]
          ).map(([action, label]) => (
            <button
              type="button"
              key={action}
              role="menuitem"
              className={"adm-rowmenu__item" + (action === "delete" ? " adm-rowmenu__item--danger" : "")}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onAction(action);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Row({
  id,
  block,
  position,
  selected,
  errorCount,
  onSelect,
  onAction,
}: {
  id: string;
  block: BodyBlock;
  position: number;
  selected: boolean;
  errorCount: number;
  onSelect: () => void;
  onAction: (action: BlockAction) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const summary = summarize(block);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={"adm-blockrow" + (isDragging ? " adm-blockrow--dragging" : "")}
    >
      <div
        className={
          "adm-blockitem" +
          (selected ? " adm-blockitem--on" : "") +
          (block.hidden ? " adm-blockitem--off" : "")
        }
        onClick={onSelect}
        {...attributes}
        {...listeners}
        data-block-index={position}
      >
        <span className="adm-blockitem__num">{position + 1}</span>
        <span className="adm-blockitem__body">
          <span className="adm-blockitem__name">
            {blockLabel(block.name)}
            {block.hidden ? <span className="adm-blockitem__tag">đang ẩn</span> : null}
          </span>
          {summary ? <span className="adm-blockitem__sub">{summary}</span> : null}
        </span>
        {errorCount ? (
          <span className="adm-blockitem__bad" title={`${errorCount} lỗi`}>
            {errorCount}
          </span>
        ) : null}
        <RowMenu hidden={Boolean(block.hidden)} onAction={onAction} />
      </div>
    </li>
  );
}

export default function BlockList({
  body,
  ids,
  selected,
  errorCounts,
  onSelect,
  onReorder,
  onAction,
  onAdd,
}: {
  body: BodyBlock[];
  /** Id bền của từng khối, cùng thứ tự với `body`. */
  ids: string[];
  selected: number;
  errorCounts: number[];
  onSelect: (index: number) => void;
  onReorder: (from: number, to: number) => void;
  onAction: (index: number, action: BlockAction) => void;
  onAdd: () => void;
}) {
  const sensors = useSensors(
    // Phải kéo 5px mới tính là kéo, nếu không thì mọi cú bấm chọn khối đều thành một thao tác kéo.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from >= 0 && to >= 0) onReorder(from, to);
  }

  return (
    <section className="adm-editor__list">
      <div className="adm-editor__colhead">
        Các khối
        <button type="button" className="adm-colhead__btn" onClick={onAdd}>
          + Thêm khối
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol className="adm-blocklist">
            {body.map((block, index) => (
              <Row
                key={ids[index]}
                id={ids[index]}
                block={block}
                position={index}
                selected={index === selected}
                errorCount={errorCounts[index] ?? 0}
                onSelect={() => onSelect(index)}
                onAction={(action) => onAction(index, action)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      {body.length === 0 ? (
        <p className="adm-note">Trang chưa có khối nào. Bấm “+ Thêm khối”.</p>
      ) : null}
    </section>
  );
}
