"use client";

/**
 * Markup-compatible port of Quasar's QInput in the one configuration the site uses:
 * `dense` + floating `label`, standard design. `q-field--float` is added while the field holds a
 * value, which is what lifts the label — same as the original.
 */
export default function QInput({
  label,
  value,
  onChange,
  type = "text",
  required,
  className,
  "data-v": scope,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  className?: string;
  "data-v"?: string;
}) {
  const scopeAttr = scope ? { [scope]: "" } : {};
  const filled = value !== "" || type === "date";

  return (
    <label
      {...scopeAttr}
      className={[
        "q-field row no-wrap items-start q-field--standard q-input q-field--labeled q-field--dense",
        filled ? "q-field--float" : "",
        className || "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="q-field__inner relative-position col self-stretch">
        <div className="q-field__control relative-position row no-wrap">
          <div className="q-field__control-container col relative-position row no-wrap q-anchor--skip">
            <input
              className="q-field__native q-placeholder"
              type={type}
              value={value}
              required={required}
              onChange={(e) => onChange(e.target.value)}
            />
            <div className="q-field__label no-pointer-events absolute ellipsis">{label}</div>
          </div>
        </div>
      </div>
    </label>
  );
}
