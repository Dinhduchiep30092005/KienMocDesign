/**
 * Markup-compatible port of Quasar's QIcon for the two icon sets the site actually uses:
 * Font Awesome (`fas fa-…`, `fa-regular fa-…`) and Material Icons (a bare ligature name).
 */
export default function QIcon({
  name,
  size,
  className,
  onClick,
  "data-v": scope,
}: {
  name: string;
  size?: string;
  className?: string;
  onClick?: () => void;
  "data-v"?: string;
}) {
  const scopeAttr = scope ? { [scope]: "" } : {};
  const isFontAwesome = /(^|\s)(fa[srbl]?|fa-(solid|regular|brands|light))(\s|-)/.test(name);
  const isMdi = /^mdi-/.test(name);

  if (isFontAwesome || isMdi) {
    return (
      <i
        className={["q-icon", isMdi ? "mdi " + name : name, className].filter(Boolean).join(" ")}
        aria-hidden="true"
        style={size ? { fontSize: size } : undefined}
        onClick={onClick}
        {...scopeAttr}
      />
    );
  }

  return (
    <i
      className={["q-icon notranslate material-icons", className].filter(Boolean).join(" ")}
      aria-hidden="true"
      role="presentation"
      style={size ? { fontSize: size } : undefined}
      onClick={onClick}
      {...scopeAttr}
    >
      {name}
    </i>
  );
}
