"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useVueTransition } from "@/components/site/layout/useVueTransition";

/** Giá trị không bao giờ đổi sau lần đầu, nên không cần đăng ký theo dõi gì cả. */
const NEVER_CHANGES = () => () => {};

/**
 * Port markup của QDialog ở đúng dạng bản gốc dùng: một modal `maximized`, không hơn.
 *
 * Cấu trúc và tên lớp lấy từ DOM thật của nutdesign.vn khi mở lightbox trong `GallerySlider`, chứ
 * không suy lại từ mã nguồn Quasar — nền và khung trong là hai lớp riêng, mỗi lớp có một chuyển
 * cảnh riêng (`q-transition--fade` cho nền, `q-transition--scale` cho khung), và cả hai đều nằm
 * trong `.q-dialog.fullscreen.no-pointer-events`.
 *
 * Dialog được cắm thẳng vào `<body>` như bản gốc. Nó chỉ tồn tại sau một cú bấm nên không bao giờ
 * có mặt trong HTML dựng sẵn; `useSyncExternalStore` là cách hỏi "đã chạy ở trình duyệt chưa" mà
 * không phải ghi state trong effect — máy chủ đọc snapshot `false`, trình duyệt đọc `true`, nên
 * lần render đầu hai bên khớp nhau và không có gì để lệch hydrate.
 *
 * Khoá cuộn nền dùng đúng hai lớp Quasar đặt lên `<body>` — cả hai đã có sẵn trong `site.css`, nên
 * không có dòng CSS nào được viết thêm.
 */
export default function QDialog({
  modelValue,
  onUpdateModelValue,
  children,
}: {
  modelValue: boolean;
  onUpdateModelValue: (value: boolean) => void;
  children: ReactNode;
}) {
  const isClient = useSyncExternalStore(
    NEVER_CHANGES,
    () => true,
    () => false,
  );

  const backdrop = useVueTransition("q-transition--fade", modelValue, 300);
  const inner = useVueTransition("q-transition--scale", modelValue, 300);
  const mounted = backdrop.mounted || inner.mounted;

  // Escape đóng dialog, và nền không cuộn trong lúc dialog mở — hai hành vi Quasar tự lo.
  useEffect(() => {
    if (!modelValue) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onUpdateModelValue(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("q-body--prevent-scroll", "q-body--dialog");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("q-body--prevent-scroll", "q-body--dialog");
    };
  }, [modelValue, onUpdateModelValue]);

  if (!isClient || !mounted) return null;

  return createPortal(
    <div className="q-dialog fullscreen no-pointer-events q-dialog--modal" role="dialog" aria-modal="true">
      <div
        className={"q-dialog__backdrop fixed-full " + backdrop.transitionClass}
        aria-hidden="true"
        tabIndex={-1}
        onClick={() => onUpdateModelValue(false)}
      />
      <div
        className={
          "q-dialog__inner flex no-pointer-events q-dialog__inner--maximized q-dialog__inner--standard fixed-full flex-center " +
          inner.transitionClass
        }
        tabIndex={-1}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
