"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type ViewMode = "card" | "thumbnail";

export interface GalleryViewParams {
  view: ViewMode;
  tagId: string | null;
  recursive: boolean;
  setView(v: ViewMode): void;
  setTagId(id: string | null): void;
  setRecursive(v: boolean): void;
}

export function useGalleryViewParams(): GalleryViewParams {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const view: ViewMode = searchParams.get("view") === "thumbnail" ? "thumbnail" : "card";
  const tagId = searchParams.get("tag");
  const recursive = searchParams.get("recursive") === "1";

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null) next.delete(key);
        else next.set(key, value);
      }
      router.push(`${pathname}?${next.toString()}`);
    },
    [pathname, router, searchParams],
  );

  return useMemo(
    () => ({
      view,
      tagId,
      recursive,
      setView: (v) => update({ view: v }),
      setTagId: (id) => update({ tag: id }),
      setRecursive: (v) => update({ recursive: v ? "1" : null }),
    }),
    [view, tagId, recursive, update],
  );
}
