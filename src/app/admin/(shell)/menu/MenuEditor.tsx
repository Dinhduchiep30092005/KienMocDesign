"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
} from "@dnd-kit/core";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";

import { commitNote, sendJson } from "@/app/admin/admin-fetch";
import { buildMenu, SIDE_LEFT, SIDE_RIGHT } from "@/components/site/layout/menu";
import type { CommitResult, SyncLevel } from "@/lib/admin-types";
import {
  ALIGN_LEFT,
  ALIGN_RIGHT,
  assignmentsFrom,
  normalizeFlat,
  summarizeMenuChange,
  validateAssignments,
  type FlatNode,
} from "@/lib/menu-tree";
import type { ClientCategory } from "@/lib/types";

/**
 * Trình sửa menu header: một danh sách phẳng kéo-thả được, và bên phải là menu thật sẽ hiện ra.
 *
 * **Vì sao là danh sách phẳng chứ không phải cây lồng nhau.** Menu chỉ có hai tầng, và ở dạng phẳng
 * thì cha của một mục con là mục gốc gần nhất phía trên nó. Nhờ vậy vòng lặp cha-con **không diễn
 * đạt được** — không phải "kiểm rồi chặn" mà là không tồn tại — và một mục con không thể mồ côi.
 * (Endpoint vẫn kiểm vòng lặp: nó nhận `parentId` thật và ai cũng gọi thẳng được.)
 *
 * Kéo ngang để đổi cấp, đúng như một trình sửa menu thường làm. Kèm theo là hai nút mũi tên, không
 * phải để cho đẹp: cảm biến bàn phím của dnd-kit di chuyển theo trục dọc, nên nếu chỉ có kéo ngang
 * thì người dùng bàn phím không đổi cấp được.
 */

/** Kéo ngang quá nửa khoảng thụt là đổi cấp. Khớp với `--indent` trong CSS. */
const INDENT = 28;

type MenuRow = FlatNode & { align?: number };

type CategoryInfo = Pick<ClientCategory, "id" | "name" | "slug" | "backgroundImg" | "isDisplay">;

/** Số dòng thuộc về khối bắt đầu tại `index`: một mục gốc kéo theo các con của nó. */
function blockSize(rows: MenuRow[], index: number): number {
  if (rows[index].depth === 1) return 1;
  let size = 1;
  while (index + size < rows.length && rows[index + size].depth === 1) size += 1;
  return size;
}

/**
 * Di chuyển cả khối và đặt lại cấp cho dòng đầu khối.
 *
 * Kéo một mục gốc là kéo cả các mục con của nó. Cách kia — để mục con ở lại — nghĩa là chúng lặng
 * lẽ đổi sang làm con của mục gốc nào tình cờ nằm phía trên, thứ không ai định làm khi kéo.
 */
function moveBlock(
  rows: MenuRow[],
  fromId: number,
  overId: number,
  wantedDepth: number,
): MenuRow[] {
  const from = rows.findIndex((row) => row.id === fromId);
  if (from < 0) return rows;

  const size = blockSize(rows, from);
  const block = rows.slice(from, from + size);

  // Thả lên chính mục con của mình thì không có chỗ nào để đi.
  if (block.some((row) => row.id === overId)) return rows;

  const without = [...rows.slice(0, from), ...rows.slice(from + size)];
  const overIndex = without.findIndex((row) => row.id === overId);
  if (overIndex < 0) return rows;

  const insertAt = overIndex > from ? overIndex + 1 : overIndex;

  // Một mục gốc đang mang con thì không hạ xuống làm con được — như vậy là ba tầng, mà header chỉ
  // vẽ hai. Dòng đầu danh sách cũng luôn là mục gốc.
  const depth: 0 | 1 = size > 1 || insertAt === 0 || wantedDepth < 1 ? 0 : 1;

  const moved: MenuRow[] = [{ ...block[0], depth }, ...block.slice(1)];
  return normalizeFlat([...without.slice(0, insertAt), ...moved, ...without.slice(insertAt)]) as MenuRow[];
}

/* ------------------------------------------------------------------ một dòng */

function Row({
  row,
  info,
  onAlign,
  onIndent,
  canIndent,
}: {
  row: MenuRow;
  info: CategoryInfo | undefined;
  onAlign: (align: number | undefined) => void;
  onIndent: (delta: 1 | -1) => void;
  canIndent: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
  });

  const isRoot = row.depth === 0;

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        marginLeft: row.depth * INDENT,
      }}
      className={"adm-menurow" + (isDragging ? " adm-menurow--dragging" : "")}
    >
      <button
        type="button"
        className="adm-menurow__grip"
        aria-label={`Kéo để sắp xếp ${info?.name ?? row.id}`}
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>

      <div className="adm-menurow__main">
        <strong>{info?.name ?? `#${row.id}`}</strong>
        <code className="adm-code">{info?.slug}</code>
        {info?.isDisplay === false ? <span className="adm-badge adm-badge--warn">Đang ẩn</span> : null}
      </div>

      {/*
        Cùng một trường `align`, hai ý nghĩa tuỳ theo cấp — đó là cách bản gốc dùng nó, không phải
        do màn hình này bịa ra: `buildMenu` đọc nó thành bên trái/phải cho mục gốc, và thành
        "thẻ ảnh hay dòng chữ" cho mục con. Nhãn vì thế phải đổi theo cấp, nếu không thì người dùng
        chọn "Bên phải" cho một mục con và không hiểu vì sao nó thành một tấm ảnh.
      */}
      <label className="adm-menurow__align">
        <span className="adm-visually-hidden">
          {isRoot ? "Vị trí trên header" : "Kiểu hiển thị trong menu con"}
        </span>
        <select
          className="adm-select"
          value={row.align ?? ""}
          onChange={(event) => onAlign(event.target.value ? Number(event.target.value) : undefined)}
        >
          {isRoot ? (
            <>
              <option value="">Tự động</option>
              <option value={ALIGN_LEFT}>Bên trái logo</option>
              <option value={ALIGN_RIGHT}>Bên phải logo</option>
            </>
          ) : (
            <>
              <option value="">Dòng chữ</option>
              <option value={ALIGN_LEFT}>Dòng chữ</option>
              <option value={ALIGN_RIGHT}>Thẻ ảnh</option>
            </>
          )}
        </select>
      </label>

      <div className="adm-menurow__tools">
        <button
          type="button"
          className="adm-linkbtn"
          onClick={() => onIndent(-1)}
          disabled={isRoot}
          title="Đưa ra thành mục gốc (xuống dưới các mục cùng cấp, để chúng ở lại với mục cha cũ)"
        >
          ←
        </button>
        <button
          type="button"
          className="adm-linkbtn"
          onClick={() => onIndent(1)}
          disabled={!isRoot || !canIndent}
          title="Thụt vào thành mục con"
        >
          →
        </button>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ trình sửa */

export default function MenuEditor({
  categories,
  initialRows,
}: {
  categories: CategoryInfo[];
  /** Danh sách phẳng dựng sẵn ở máy chủ bằng `flattenMenu`, kèm `align` hiện tại của từng mục. */
  initialRows: MenuRow[];
}) {
  const infoById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );

  const [rows, setRows] = useState<MenuRow[]>(initialRows);
  const [baseline] = useState<MenuRow[]>(initialRows);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ level: SyncLevel; text: string; details: string[] } | null>(
    null,
  );
  const [offsetX, setOffsetX] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const assignments = useMemo(
    () => assignmentsFrom(rows, (id) => rows.find((row) => row.id === id)?.align),
    [rows],
  );

  /** Menu thật sẽ hiện ra — dựng bằng chính `buildMenu` của header, không phải bản mô phỏng. */
  const preview = useMemo(() => {
    const previewCategories: ClientCategory[] = assignments.flatMap((item) => {
      const info = infoById.get(item.id);
      return info ? [{ ...info, ...item }] : [];
    });
    return buildMenu(previewCategories);
  }, [assignments, infoById]);

  const errors = useMemo(
    () => validateAssignments(assignments, categories),
    [assignments, categories],
  );

  const dirty = useMemo(
    () => JSON.stringify(rows) !== JSON.stringify(baseline),
    [rows, baseline],
  );

  /* ---------------------------------------------------------------- thao tác */

  function setAlign(id: number, align: number | undefined) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, align } : row)));
  }

  /**
   * Đổi cấp một dòng — đường đi bằng nút bấm của cùng thao tác kéo ngang.
   *
   * **Đưa ra làm mục gốc (←) phải kéo theo một bước di chuyển, không chỉ đổi cấp tại chỗ.** Trong
   * danh sách phẳng, cha của một mục con là mục gốc gần nhất phía trên nó; nên nếu chỉ hạ cấp tại
   * chỗ, mọi mục em còn lại của nó bỗng nằm dưới một mục gốc mới và lặng lẽ đổi cha. Đưa CHUNG CƯ
   * ra khỏi DỰ ÁN sẽ biến LIỀN KỀ, NHÀ PHỐ, DUPLEX… thành con của CHUNG CƯ — điều không ai định
   * làm — và vì một mục gốc đang mang con thì không hạ xuống lại được, nút → tắt luôn: thao tác
   * trông như đảo ngược được nhưng thật ra không.
   *
   * Nên nó đi xuống dưới hết các mục em: các em ở lại với cha cũ, còn nó thành một mục gốc không
   * con — và vì thế bấm → là quay lại làm con của đúng mục cha đó. Đổi lại nó về cuối danh sách
   * con thay vì đúng chỗ cũ, và đó là điều bắt buộc chứ không phải cẩu thả: muốn vừa là mục gốc
   * vừa nằm phía trên các em cũ thì trong dạng phẳng không diễn đạt được.
   */
  function indent(id: number, delta: 1 | -1) {
    setRows((prev) => {
      const index = prev.findIndex((row) => row.id === id);
      if (index < 0) return prev;

      if (delta === 1) {
        // Một mục gốc đang mang con thì không hạ xuống làm con được — xem `moveBlock`.
        if (index === 0 || blockSize(prev, index) > 1) return prev;
        return normalizeFlat(
          prev.map((row, i) => (i === index ? { ...row, depth: 1 } : row)),
        ) as MenuRow[];
      }

      if (prev[index].depth === 0) return prev;

      // Cuối khối con mà nó đang thuộc về: dòng đầu tiên phía dưới không còn là mục con.
      let end = index + 1;
      while (end < prev.length && prev[end].depth === 1) end += 1;

      const rest = [...prev.slice(0, index), ...prev.slice(index + 1)];
      // Bỏ chính nó ra rồi thì cuối khối lùi một dòng.
      const insertAt = end - 1;
      const moved: MenuRow = { ...prev[index], depth: 0 };

      return normalizeFlat([
        ...rest.slice(0, insertAt),
        moved,
        ...rest.slice(insertAt),
      ]) as MenuRow[];
    });
  }

  function onDragStart() {
    setOffsetX(0);
  }

  function onDragMove(event: DragMoveEvent) {
    setOffsetX(event.delta.x);
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const wanted = Math.round(offsetX / INDENT);
    setOffsetX(0);
    if (!over) return;

    setRows((prev) =>
      over.id === active.id
        ? // Thả tại chỗ nhưng đã kéo ngang: chỉ đổi cấp.
          (normalizeFlat(
            prev.map((row, index) =>
              row.id === active.id
                ? {
                    ...row,
                    depth: (index > 0 && wanted >= 1 && blockSize(prev, index) === 1 ? 1 : 0) as 0 | 1,
                  }
                : row,
            ),
          ) as MenuRow[])
        : moveBlock(prev, Number(active.id), Number(over.id), wanted),
    );
  }

  async function save() {
    setBusy(true);
    setNotice(null);

    const result = await sendJson<{ summary: string; commit: CommitResult }>(
      "/api/admin/menu",
      "PUT",
      { items: assignments.map((item) => ({ ...item, parentId: item.parentId ?? null, align: item.align ?? null })) },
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
          ? `Đã lưu menu, NHƯNG thay đổi chưa lên remote — sẽ mất khi deploy lại.`
          : `Đã lưu menu: ${result.summary}`,
      details: note ? [note] : [],
    });
    // Không đặt lại `baseline`: giữ nguyên để nút "Đặt lại" vẫn đưa về trạng thái lúc mở trang, và
    // dấu "có thay đổi chưa lưu" biến mất nhờ `router.refresh` khi người dùng rời trang.
  }

  const summary = summarizeMenuChange(categories, assignments);

  return (
    <>
      <header className="adm-editor__head">
        <div>
          <h1 className="adm-page-title">Menu</h1>
          <p className="adm-page-sub">
            Kéo để đổi thứ tự, kéo sang phải để thành mục con. Menu header chỉ hiện hai tầng.
          </p>
        </div>
        <div className="adm-editor__state">
          {errors.length > 0 ? (
            <span className="adm-badge adm-badge--bad">{errors.length} lỗi</span>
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
              onClick={() => setRows(baseline)}
            >
              Đặt lại
            </button>
          ) : null}
          <button
            type="button"
            className="adm-btn"
            disabled={busy || !dirty || errors.length > 0}
            onClick={save}
          >
            {busy ? "Đang lưu…" : "Lưu menu"}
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

      {errors.length > 0 ? (
        <div className="adm-note adm-note--warn">
          <strong>Chưa lưu được:</strong>
          <ul className="adm-stack" style={{ marginTop: 6 }}>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="adm-menu-cols">
        <section>
          <div className="adm-editor__colhead">Thứ tự và phân cấp</div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToParentElement]}
            onDragStart={onDragStart}
            onDragMove={onDragMove}
            onDragEnd={onDragEnd}
          >
            <SortableContext items={rows.map((row) => row.id)} strategy={verticalListSortingStrategy}>
              <ul className="adm-menulist">
                {rows.map((row, index) => (
                  <Row
                    key={row.id}
                    row={row}
                    info={infoById.get(row.id)}
                    onAlign={(align) => setAlign(row.id, align)}
                    onIndent={(delta) => indent(row.id, delta)}
                    canIndent={index > 0 && blockSize(rows, index) === 1}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
          <p className="adm-dim" style={{ marginTop: 10 }}>
            {summary}
          </p>
        </section>

        <section>
          <div className="adm-editor__colhead">Menu sẽ hiện ra</div>
          <div className="adm-menu-preview">
            {[SIDE_LEFT, SIDE_RIGHT].map((side) => (
              <div key={side}>
                <div className="adm-menu-preview__side">
                  {side === SIDE_LEFT ? "Bên trái logo" : "Bên phải logo"}
                </div>
                {preview.filter((entry) => entry.side === side).length === 0 ? (
                  <p className="adm-dim">(trống)</p>
                ) : (
                  <ul className="adm-stack">
                    {preview
                      .filter((entry) => entry.side === side)
                      .map((entry) => (
                        <li key={entry.key}>
                          <strong>{entry.label}</strong>
                          {entry.childrens?.map((group, index) => (
                            <ul key={index} className="adm-menu-preview__sub">
                              {(group.col ?? []).map((link) => (
                                <li key={link.slug}>{link.label}</li>
                              ))}
                              {(group.categories ?? []).map((link) => (
                                <li key={link.slug}>
                                  {link.label} <span className="adm-dim">(thẻ ảnh)</span>
                                </li>
                              ))}
                            </ul>
                          ))}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <div className="adm-note" style={{ marginTop: 14 }}>
            Khung này dựng bằng đúng hàm mà header dùng, nên nó không phải bản mô phỏng — trang ẩn
            không xuất hiện ở đây cũng đúng như trên site.
          </div>
        </section>
      </div>
    </>
  );
}
