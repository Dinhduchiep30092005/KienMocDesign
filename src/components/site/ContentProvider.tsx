"use client";

import { createContext, useContext, useMemo } from "react";

import type { BlogCard } from "@/lib/blog-types";
import { CONTACT_TYPE, resolveItems as resolveItemsFrom } from "@/lib/content";
import type {
  ClientCategory,
  ClientContent,
  ContactInfo,
  FloatingButton,
  FooterContent,
  ListItem,
} from "@/lib/types";

/**
 * Carries the CMS snapshot across the server/client boundary.
 *
 * A dozen section components (`Footer`, `Header`'s menu, `ProjectFilter`, the three list blocks…)
 * are `"use client"` and used to read the JSON through a static import, which meant the payload was
 * frozen into the client bundle at build time. They now read it from this context, which the site
 * layout fills on every render from `content-store.ts` — so an admin edit reaches them too.
 */
const ContentContext = createContext<ClientContent | null>(null);

export default function ContentProvider({
  value,
  children,
}: {
  value: ClientContent;
  children: React.ReactNode;
}) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

function useContent(): ClientContent {
  const value = useContext(ContentContext);
  if (!value) throw new Error("ContentProvider is missing above this component");
  return value;
}

export function useCategories(): ClientCategory[] {
  return useContent().categories;
}

export function useContactInfo(): ContactInfo[] {
  return useContent().contactInfo;
}

/**
 * Địa chỉ nhúng bản đồ dùng chung cho cả site, lấy từ `contact.json`.
 *
 * Một nguồn sự thật duy nhất, cố ý không có giá trị dự phòng cứng trong mã. Trước đây thiếu giá
 * trị thì rơi về một hằng số `DEFAULT_MAP_URL`, nên một ô bị bỏ trống vẫn **render ra một địa chỉ
 * trông có vẻ đúng** — địa chỉ cũ của bản gốc — và người sửa không thể nhận ra là mình chưa điền.
 * Nay màn hình Cài đặt bắt buộc trường này, còn ở đây thiếu thì trả chuỗi rỗng và khối bản đồ
 * không vẽ gì cả: im lặng nhưng nhìn thấy được, hơn là sai mà giống đúng.
 */
export function useMapUrl(): string {
  const entry = useContactInfo().find((item) => item.type === CONTACT_TYPE.mapUrl);
  return entry?.detail?.trim() ?? "";
}

export function useFloatingButtons(): FloatingButton[] {
  return useContent().floatingButtons;
}

/**
 * Thẻ của các bài blog **đã công khai**, mới nhất trước.
 *
 * Việc lọc nháp và sắp thứ tự đã làm xong ở `getClientContent()`, tức là ở phía máy chủ: hook này
 * cố tình không lọc lại. Lọc hai lần nghe có vẻ chắc chắn hơn nhưng thực ra là tệ hơn — nó khiến
 * người đọc tưởng dữ liệu ở đây có thể chứa bài nháp, trong khi điều đáng bảo đảm là chúng **không
 * bao giờ rời máy chủ**.
 */
export function useBlogCards(): BlogCard[] {
  return useContent().blogPosts;
}

/**
 * Nội dung chân trang, dùng chung cho mọi trang.
 *
 * Trả nguyên khối chứ không tách từng trường thành từng hook: `Footer` là nơi duy nhất đọc nó, và
 * mười hai hook con cho mười hai chuỗi chỉ là mười hai chỗ nữa phải sửa khi chân trang có thêm một
 * ô.
 */
export function useFooter(): FooterContent {
  return useContent().footer;
}

/** `loadByIds` bound to the current snapshot, so callers keep the original one-argument shape. */
export function useResolveItems(): (ids: unknown) => ListItem[] {
  const { posts, categories, blogPosts } = useContent();
  return useMemo(
    () => (ids: unknown) => resolveItemsFrom({ posts, categories, blogPosts }, ids),
    [posts, categories, blogPosts],
  );
}
