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

type Assets = { media: MediaOption[]; catalogue: CatalogueItem[] };

const AssetsContext = createContext<Assets>({ media: [], catalogue: [] });

/**
 * Thư viện ảnh và danh mục bài viết/chuyên mục được nạp một lần ở server component rồi phát xuống
 * qua context: `FieldRenderer` gọi đệ quy nhiều tầng (danh sách trong danh sách), truyền tay qua
 * từng tầng sẽ biến mọi ô nhập thành nơi phải khai báo hai prop không liên quan gì tới nó.
 */
export function EditorAssetsProvider({
  media,
  catalogue,
  children,
}: Assets & { children: ReactNode }) {
  return <AssetsContext value={{ media, catalogue }}>{children}</AssetsContext>;
}

export function useEditorAssets(): Assets {
  return useContext(AssetsContext);
}
