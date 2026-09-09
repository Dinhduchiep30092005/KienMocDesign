"use client";

import { createContext, useContext, useMemo } from "react";

import { resolveItems as resolveItemsFrom } from "@/lib/content";
import type {
  ClientCategory,
  ClientContent,
  ContactInfo,
  FloatingButton,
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

export function useFloatingButtons(): FloatingButton[] {
  return useContent().floatingButtons;
}

/** `loadByIds` bound to the current snapshot, so callers keep the original one-argument shape. */
export function useResolveItems(): (ids: unknown) => ListItem[] {
  const { posts, categories } = useContent();
  return useMemo(
    () => (ids: unknown) => resolveItemsFrom({ posts, categories }, ids),
    [posts, categories],
  );
}
