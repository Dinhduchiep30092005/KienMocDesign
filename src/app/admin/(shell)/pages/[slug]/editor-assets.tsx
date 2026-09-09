"use client";

import { createContext, useContext, type ReactNode } from "react";

/** Một ảnh trong thư viện, rút gọn tới đúng những gì bộ chọn ảnh cần. */
export type MediaOption = { name: string; url: string };

/**
 * Một mục có thể đưa vào danh sách (`itemPicker`). `ref` chính là chuỗi ghi xuống JSON —
 * `"post-79"` / `"cat-9"` — nên người biên tập không bao giờ phải tự gõ nó.
 */
export type CatalogueItem = {
  ref: string;
  kind: "post" | "cat";
  name: string;
  slug: string;
  backgroundImg?: string;
};

type Assets = {
  media: MediaOption[];
  catalogue: CatalogueItem[];
  /**
   * Địa chỉ bản đồ đang có ở màn hình Cài đặt — thứ một khối bản đồ **kế thừa** khi ô của nó để
   * trống. Chỉ để hiện mờ làm placeholder, không bao giờ được ghi xuống props: ghi xuống là dựng
   * lại đúng cái nguồn sự thật thứ hai vừa bị bỏ đi.
   */
  inheritedMapUrl: string;
};

const AssetsContext = createContext<Assets>({ media: [], catalogue: [], inheritedMapUrl: "" });

/**
 * Thư viện ảnh và danh mục bài viết/chuyên mục được nạp một lần ở server component rồi phát xuống
 * qua context: `FieldRenderer` gọi đệ quy nhiều tầng (danh sách trong danh sách), truyền tay qua
 * từng tầng sẽ biến mọi ô nhập thành nơi phải khai báo hai prop không liên quan gì tới nó.
 */
export function EditorAssetsProvider({
  media,
  catalogue,
  inheritedMapUrl,
  children,
}: Assets & { children: ReactNode }) {
  return (
    <AssetsContext value={{ media, catalogue, inheritedMapUrl }}>{children}</AssetsContext>
  );
}

export function useEditorAssets(): Assets {
  return useContext(AssetsContext);
}
