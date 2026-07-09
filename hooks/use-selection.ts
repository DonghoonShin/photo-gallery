"use client";

import { useCallback, useMemo, useState } from "react";

export interface SelectionApi {
  selected: Set<string>;
  toggle(path: string): void;
  selectAll(paths: string[]): void;
  clear(): void;
  isSelected(path: string): boolean;
  count: number;
}

export function useSelection(): SelectionApi {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggle = useCallback((path: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  const selectAll = useCallback((paths: string[]) => {
    setSelected(new Set(paths));
  }, []);

  const clear = useCallback(() => setSelected(new Set()), []);

  const isSelected = useCallback((path: string) => selected.has(path), [selected]);

  return useMemo(
    () => ({ selected, toggle, selectAll, clear, isSelected, count: selected.size }),
    [selected, toggle, selectAll, clear, isSelected],
  );
}
