"use client";

import { LayoutGrid, Rows3 } from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ViewMode } from "@/hooks/use-gallery-view-params";

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}

export function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  return (
    <ToggleGroup
      value={[value]}
      onValueChange={(next) => {
        const last = next[next.length - 1];
        if (last) onChange(last as ViewMode);
      }}
      variant="outline"
    >
      <ToggleGroupItem value="card" aria-label="카드 보기">
        <LayoutGrid className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="thumbnail" aria-label="썸네일 보기">
        <Rows3 className="size-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
