"use client";

import QIcon from "./QIcon";

/**
 * Markup-compatible port of Quasar's QPagination as the site configures it:
 * `direction-links`, `max-pages="5"`, `boundary-numbers="false"`, `rounded`,
 * `color="brown-10"`, `active-color="dark"`, class `paging`.
 */
const BTN_STYLE = { padding: "3px 2px", minWidth: "2em", minHeight: "0px" };

function btnClass(active: boolean, disabled: boolean) {
  return [
    "q-btn q-btn-item non-selectable no-outline",
    active ? "q-btn--standard" : "q-btn--flat",
    "q-btn--rectangle q-btn--rounded",
    active ? "bg-dark text-white" : "text-brown-10",
    disabled ? "disabled" : "q-btn--actionable q-focusable q-hoverable",
  ].join(" ");
}

/** Quasar's window calculation, reproduced: 5 slots total, ellipses consume a slot each. */
export function pageWindow(current: number, max: number, maxPages = 5) {
  if (max <= maxPages) return { from: 1, to: max, ellipsesStart: false, ellipsesEnd: false };
  let from = Math.max(1, Math.min(max - maxPages + 1, current - Math.floor(maxPages / 2)));
  let to = from + maxPages - 1;
  const ellipsesStart = from > 1;
  const ellipsesEnd = to < max;
  if (ellipsesStart) from += 1;
  if (ellipsesEnd) to -= 1;
  return { from, to, ellipsesStart, ellipsesEnd };
}

export default function QPagination({
  modelValue,
  max,
  onChange,
  maxPages = 5,
  className = "paging",
}: {
  modelValue: number;
  max: number;
  onChange: (page: number) => void;
  maxPages?: number;
  className?: string;
}) {
  const { from, to, ellipsesStart, ellipsesEnd } = pageWindow(modelValue, max, maxPages);

  const pageBtn = (page: number) => (
    <button
      key={"bpg" + page}
      type="button"
      tabIndex={0}
      className={btnClass(page === modelValue, false)}
      style={BTN_STYLE}
      onClick={() => onChange(page)}
    >
      <span className="q-focus-helper" />
      <span className="q-btn__content text-center col items-center q-anchor--skip justify-center row">
        <span className="block">{page}</span>
      </span>
    </button>
  );

  const ellipsisBtn = (key: string, target: number) => (
    <button
      key={key}
      type="button"
      tabIndex={0}
      className={btnClass(false, false)}
      style={BTN_STYLE}
      onClick={() => onChange(Math.min(Math.max(target, 1), max))}
    >
      <span className="q-focus-helper" />
      <span className="q-btn__content text-center col items-center q-anchor--skip justify-center row">
        <span className="block">…</span>
      </span>
    </button>
  );

  const arrow = (icon: string, target: number, disabled: boolean) => (
    <button
      type="button"
      tabIndex={disabled ? -1 : 0}
      disabled={disabled}
      className={btnClass(false, disabled)}
      style={BTN_STYLE}
      onClick={() => !disabled && onChange(target)}
    >
      <span className="q-focus-helper" />
      <span className="q-btn__content text-center col items-center q-anchor--skip justify-center row">
        <QIcon name={icon} />
      </span>
    </button>
  );

  const pages = [];
  for (let p = from; p <= to; p++) pages.push(pageBtn(p));

  return (
    <div className={["q-pagination row no-wrap items-center", className].filter(Boolean).join(" ")}>
      <div className="q-pagination__content row no-wrap items-center">
        {arrow("keyboard_arrow_left", modelValue - 1, modelValue <= 1)}
        {ellipsesStart ? ellipsisBtn("bes", from - 1) : null}
        <div className="q-pagination__middle row justify-center">{pages}</div>
        {ellipsesEnd ? ellipsisBtn("bee", to + 1) : null}
        {arrow("keyboard_arrow_right", modelValue + 1, modelValue >= max)}
      </div>
    </div>
  );
}
