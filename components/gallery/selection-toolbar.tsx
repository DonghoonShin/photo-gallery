"use client";

import { LayoutTemplate, Tag as TagIcon, X } from "lucide-react";

import { Button } from "@/components/ui/button";

interface SelectionToolbarProps {
  count: number;
  onClear: () => void;
  onAssignTags: () => void;
  onOpenCollage: () => void;
}

export function SelectionToolbar({ count, onClear, onAssignTags, onOpenCollage }: SelectionToolbarProps) {
  if (count === 0) return null;

  return (
    <div
      className={[
        "fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur",
        "supports-[padding:max(0px)]:pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        "md:sticky md:top-16 md:inset-x-auto md:bottom-auto md:mb-3 md:rounded-lg md:border md:shadow-sm",
      ].join(" ")}
    >
      <span className="text-sm font-medium">{count}장 선택됨</span>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" className="gap-2" onClick={onOpenCollage}>
          <LayoutTemplate className="size-4" />
          <span className="hidden sm:inline">콜라주로 보기</span>
        </Button>
        <Button variant="outline" size="sm" className="gap-2" onClick={onAssignTags}>
          <TagIcon className="size-4" />
          <span className="hidden sm:inline">태그 지정</span>
        </Button>
        <Button variant="ghost" size="icon" aria-label="선택 해제" onClick={onClear}>
          <X className="size-4" />
        </Button>
      </div>
    </div>
  );
}
