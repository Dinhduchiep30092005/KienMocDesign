"use client";

import { useState } from "react";

/**
 * Markup-compatible port of Quasar's QImg in its settled (loaded) state, which is what the ported
 * stylesheet is written against. The original swaps between two `q-img__container` layers while a
 * new src loads; a static clone only ever needs the resolved layer.
 *
 * The part that matters for layout is the **filler**: QImg's first child is a spacer div whose
 * `padding-bottom` encodes the aspect ratio, and it is what gives the component height, because the
 * real `<img>` is `absolute-full` inside `q-img__container`. Quasar takes that ratio from the
 * `ratio` prop when given and otherwise from the image's own `naturalWidth / naturalHeight` once it
 * loads (`ratioStyle` reading the `naturalRatio` ref). Until then it uses QImg's `initialRatio`
 * default, which the bundle defines as `QT = 1.7778` (16:9). Without the filler,
 * `.project-image{height:100%}` cards collapse to nothing — so the ratio is tracked the same way.
 */
/** QImg's `initialRatio` default, verbatim from the site's bundle (`QT=1.7778`). */
const INITIAL_RATIO = 1.7778;

export default function QImg({
  src,
  alt,
  className,
  ratio,
  fit,
  position,
  "data-v": scope,
}: {
  src: string;
  alt?: string;
  className?: string;
  ratio?: number;
  /**
   * `object-fit` của thẻ `<img>` bên trong, đúng như prop `fit` của QImg.
   *
   * Bản gốc **luôn** đặt `objectFit`/`objectPosition` inline, kể cả khi dùng giá trị mặc định
   * (`"cover"` / `"50% 50%"`). Bản port này chỉ phát ra khi nơi gọi truyền vào, và đó là chủ ý:
   * mọi nơi gọi sẵn có đang render **không** có thuộc tính `style`, các trang ấy đã được đối chiếu
   * số đo với bản gốc và khớp, nên bật mặc định lên sẽ sửa HTML của toàn bộ trang để đổi lấy một
   * thứ không ai nhìn thấy — đồng thời có nguy cơ đè lên `object-fit` mà stylesheet đã vendor đang
   * đặt cho vài ảnh. Nơi nào bản gốc nói rõ `fit` thì truyền vào, và HTML ra giống hệt.
   */
  fit?: string;
  position?: string;
  "data-v"?: string;
}) {
  const scopeAttr = scope ? { [scope]: "" } : {};
  const [naturalRatio, setNaturalRatio] = useState<number>(INITIAL_RATIO);
  const effectiveRatio = ratio && ratio > 0 ? ratio : naturalRatio;


  return (
    <div
      className={["q-img q-img--menu", className].filter(Boolean).join(" ")}
      role="img"
      aria-label={alt}
      {...scopeAttr}
    >
      <div
        key="filler"
        style={effectiveRatio ? { paddingBottom: `${100 / effectiveRatio}%` } : undefined}
      />
      <div className="q-img__container absolute-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="q-img__image q-img__image--with-transition q-img__image--loaded"
          src={src}
          alt={alt}
          style={
            fit || position
              ? {
                  objectFit: fit as React.CSSProperties["objectFit"],
                  objectPosition: position ?? "50% 50%",
                }
              : undefined
          }
          loading="lazy"
          aria-hidden="true"
          draggable={false}
          onLoad={(event) => {
            const img = event.currentTarget;
            if (img.naturalHeight > 0) {
              const next = img.naturalWidth / img.naturalHeight;
              setNaturalRatio((prev) => (prev === next ? prev : next));
            }
          }}
        />
      </div>
      <div className="q-img__content absolute-full q-anchor--skip" />
    </div>
  );
}
