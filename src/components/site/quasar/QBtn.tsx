import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Markup-compatible port of Quasar's QBtn. The class list, the `q-focus-helper` span and the
 * `q-btn__content` wrapper are reproduced exactly as the live site renders them, because the
 * ported stylesheet targets those class names.
 */
export type QBtnProps = {
  label?: string;
  children?: ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  design?: "standard" | "flat" | "unelevated" | "outline";
  rounded?: boolean;
  round?: boolean;
  dense?: boolean;
  noCaps?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  /** render as a next/link instead of a plain anchor */
  internal?: boolean;
  /** forwarded to the rendered <a>/<button>, for scroll-reveal refs */
  elementRef?: React.Ref<HTMLAnchorElement & HTMLButtonElement>;
  "data-v"?: string;
};

export function qBtnClasses({
  design = "standard",
  rounded,
  round,
  dense,
  noCaps,
  className,
}: Pick<QBtnProps, "design" | "rounded" | "round" | "dense" | "noCaps" | "className">) {
  return [
    "q-btn q-btn-item non-selectable no-outline",
    "q-btn--" + design,
    round ? "q-btn--round" : "q-btn--rectangle",
    rounded && !round ? "q-btn--rounded" : "",
    "q-btn--actionable q-focusable q-hoverable",
    noCaps ? "q-btn--no-uppercase" : "",
    dense ? "q-btn--dense" : "",
    className || "",
  ]
    .filter(Boolean)
    .join(" ");
}

export default function QBtn(props: QBtnProps) {
  const { label, children, href, target, rel, type, onClick, onMouseEnter, onMouseLeave, style, internal, elementRef } = props;
  const scope = props["data-v"];
  const scopeAttr = scope ? { [scope]: "" } : {};

  const inner = (
    <>
      <span className="q-focus-helper" />
      <span className="q-btn__content text-center col items-center q-anchor--skip justify-center row">
        {label !== undefined ? <span className="block">{label}</span> : children}
      </span>
    </>
  );

  const className = qBtnClasses(props);

  if (href !== undefined) {
    const shared = { className, tabIndex: 0, style, onMouseEnter, onMouseLeave, onClick, ref: elementRef, ...scopeAttr } as AnchorHTMLAttributes<HTMLAnchorElement>;
    if (internal && href.startsWith("/")) {
      return (
        <Link href={href} {...shared}>
          {inner}
        </Link>
      );
    }
    return (
      <a href={href} target={target} rel={rel} {...shared}>
        {inner}
      </a>
    );
  }

  const buttonProps = {
    className,
    type: type || "button",
    tabIndex: 0,
    onClick,
    onMouseEnter,
    onMouseLeave,
    style,
    ref: elementRef,
    ...scopeAttr,
  } as ButtonHTMLAttributes<HTMLButtonElement>;

  return <button {...buttonProps}>{inner}</button>;
}
