"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useIntersectAnimate } from "@/components/site/IntersectAnimate";
import QBtn from "@/components/site/quasar/QBtn";
import QCarousel from "@/components/site/quasar/QCarousel";
import QDialog from "@/components/site/quasar/QDialog";
import QIcon from "@/components/site/quasar/QIcon";
import QImg from "@/components/site/quasar/QImg";
import { DEFAULT_NO_IMAGE } from "@/lib/content";
import { useScreen } from "@/lib/screen";

const V = "data-v-325ff704";

export type GalleryImage = { backgroundImg?: string; alt?: string };

export type GallerySliderProps = {
  images?: GalleryImage[];
  gap?: number | string;
  baseRow?: number | string;
  landscapeThreshold?: number;
  colsLg?: number;
  colsMd?: number;
  colsSm?: number;
};

const DEFAULT_IMAGES: GalleryImage[] = [
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
  { backgroundImg: DEFAULT_NO_IMAGE },
];

/**
 * Port của `GallerySlider.vue` (scope id `data-v-325ff704`): lưới ảnh kiểu mosaic của trang chi tiết
 * dự án, cộng một lightbox toàn màn hình mở ra khi bấm vào ô ảnh.
 *
 * **Lưới không phải lưới cố định — mỗi ô chiếm bao nhiêu cột/hàng được tính từ tỉ lệ *thật* của ảnh,
 * và tỉ lệ ấy chỉ biết được sau khi ảnh tải xong.** Bản gốc nạp từng ảnh bằng `new Image()` rồi đọc
 * `naturalWidth/naturalHeight`; ảnh lỗi thì coi tỉ lệ bằng 1. Vì vậy lưới **tự sắp lại một nhịp**
 * khi ảnh về — đó là hành vi của bản gốc chứ không phải lỗi cần chữa. Trước khi có số đo, mọi ô đều
 * là 1×1, và đó cũng đúng là thứ máy chủ dựng ra: lần render đầu ở trình duyệt khớp với HTML đã
 * gửi, nên không có lệch hydrate.
 *
 * Các phép tính được giữ nguyên từng bước của bản gốc (xem spec để biết công thức đầy đủ). Điểm dễ
 * nhầm nhất: `rowSpan` chia cho `baseRow + gap` chứ không phải `baseRow`, vì mỗi hàng ngầm còn kéo
 * theo một khoảng `gap`.
 *
 * **`rowHeight` trong dữ liệu CMS không phải `baseRow`.** 33 trang gửi `rowHeight: 100`, nhưng
 * component gốc khai báo `baseRow` và không hề đọc `rowHeight` — nên bản gốc vẫn dựng lưới với
 * `baseRow = 10`. Đây là khoá đi kèm mà không component nào dùng, cùng loại với `fontSizeTitle`;
 * nó được giữ nguyên trong dữ liệu và cố ý **không** có ô nhập trong admin.
 *
 * `ResizeObserver` chỉ ghi state khi bề rộng thật sự đổi. Ghi vô điều kiện ở đây sẽ khiến component
 * render lại liên tục và khởi động lại mọi hiệu ứng cuộn phía dưới nó.
 */
export default function GallerySlider({
  images = DEFAULT_IMAGES,
  gap = 8,
  baseRow = 10,
  landscapeThreshold = 1.15,
  colsLg = 8,
  colsMd = 6,
  colsSm = 2,
}: GallerySliderProps) {
  const screen = useScreen();
  const sectionRef = useIntersectAnimate<HTMLElement>("fadeInUp");
  const gridRef = useRef<HTMLDivElement>(null);

  // Khoá theo đường dẫn ảnh chứ không theo chỉ số như bản gốc. Bản gốc phải xoá sạch bảng tỉ lệ mỗi
  // lần `images` đổi vì chỉ số 0 của danh sách mới là một ảnh khác; khoá theo `src` thì mục cũ chỉ
  // đơn giản không còn ai đọc tới, nên không cần bước xoá — và cùng một ảnh xuất hiện hai chỗ thì
  // chỉ phải đo một lần. Kết quả dựng ra không khác.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [gridWidth, setGridWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const cols = screen.ltSm ? colsSm : screen.ltMd ? colsMd : colsLg;
  const gapPx = Number(gap) || 0;
  const rowPx = Number(baseRow) || 10;

  // Đo tỉ lệ thật của từng ảnh, đúng cách bản gốc làm: nạp ảnh rồi đọc kích thước tự nhiên.
  useEffect(() => {
    const loaders: HTMLImageElement[] = [];
    images.forEach((entry) => {
      const src = entry?.backgroundImg;
      if (!src) return;
      const img = new Image();
      const store = (ratio: number) =>
        setRatios((prev) => (prev[src] ? prev : { ...prev, [src]: ratio }));
      img.onload = () => {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        store(w > 0 && h > 0 ? w / h : 1);
      };
      // Ảnh hỏng vẫn phải có tỉ lệ, nếu không ô sẽ mắc kẹt ở kích thước khởi tạo.
      img.onerror = () => store(1);
      img.src = src;
      loaders.push(img);
    });
    return () => {
      loaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [images]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    // Không gọi `measure()` thẳng ở đây: `ResizeObserver` tự phát một lần ngay khi bắt đầu quan
    // sát, nên lần đo đầu đã có sẵn — mà gọi tay thì lại là một lần `setState` đồng bộ trong effect.
    const measure = () => {
      const next = el.clientWidth || 0;
      // Bỏ qua khi không đổi: xem doc comment ở đầu file.
      setGridWidth((prev) => (prev === next ? prev : next));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cols]);

  const itemStyle = useCallback(
    (i: number): React.CSSProperties => {
      const ratio = ratios[images[i]?.backgroundImg ?? ""] || 1;
      const wanted = cols <= 2 ? 1 : ratio >= landscapeThreshold ? 2 : 1;
      const colSpan = Math.min(wanted, cols);
      const track = (gridWidth - gapPx * (cols - 1)) / cols;
      const colWidth = track > 0 ? track : 0;
      const itemWidth = colWidth * colSpan + gapPx * (colSpan - 1);
      const unit = rowPx + gapPx;
      const rowSpan = Math.max(Math.ceil((itemWidth / ratio + gapPx) / (unit || 1)), 1);
      return { gridColumnEnd: `span ${colSpan}`, gridRowEnd: `span ${rowSpan}` };
    },
    [cols, gapPx, gridWidth, images, landscapeThreshold, ratios, rowPx],
  );

  const gridStyle = useMemo<React.CSSProperties>(
    () => ({
      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      gridAutoRows: `${rowPx}px`,
      gap: `${gapPx}px`,
    }),
    [cols, gapPx, rowPx],
  );

  const step = (delta: number) => {
    if (images.length === 0) return;
    setIndex((prev) => (prev + delta + images.length) % images.length);
  };

  const current = images[index];

  return (
    <section
      {...{ [V]: "" }}
      ref={sectionRef}
      className={"q-py-lg " + (screen.ltMd ? "q-px-md" : "q-px-xl")}
    >
      <div {...{ [V]: "" }} ref={gridRef} className="mosaic-grid" style={gridStyle}>
        {images.map((entry, i) => (
          <div
            {...{ [V]: "" }}
            key={i}
            className="mosaic-item cursor-pointer"
            style={itemStyle(i)}
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
          >
            <QImg
              src={entry?.backgroundImg ?? ""}
              alt={entry?.alt || `Ảnh ${i}`}
              className="mosaic-img"
              fit="cover"
              data-v={V}
            />
          </div>
        ))}
      </div>
      <QDialog modelValue={open} onUpdateModelValue={setOpen}>
        <div
          {...{ [V]: "" }}
          className="q-card bg-dark"
          autoFocus
          tabIndex={0}
          style={{ outline: "none" }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowUp") step(1);
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") step(-1);
          }}
        >
          <div {...{ [V]: "" }} className="row items-center justify-between q-px-md q-py-sm">
            <div {...{ [V]: "" }} className="text-white q-ml-sm">
              {index + 1} / {images.length}
            </div>
            <QBtn design="flat" round className="text-white" onClick={() => setOpen(false)}>
              <QIcon name="close" />
            </QBtn>
          </div>
          <QCarousel
            modelValue={index}
            count={images.length}
            height="calc(100vh - 61px)"
            controlColor="black"
            onUpdateModelValue={setIndex}
            data-v={V}
          >
            <div {...{ [V]: "" }} className="q-carousel__slide flex flex-center">
              <QImg
                src={current?.backgroundImg ?? ""}
                fit="contain"
                className="full-height full-width"
                data-v={V}
              />
            </div>
          </QCarousel>
        </div>
      </QDialog>
    </section>
  );
}
