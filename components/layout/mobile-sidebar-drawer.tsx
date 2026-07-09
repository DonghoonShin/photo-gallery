"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { TagSidebar } from "@/components/tags/tag-sidebar";
import type { Tag } from "@/lib/types";

interface MobileSidebarDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tags: Tag[];
  activeTagId: string | null;
  onSelectTag: (id: string | null) => void;
  onSlideshowTag: (id: string) => void;
}

export function MobileSidebarDrawer({
  open,
  onOpenChange,
  tags,
  activeTagId,
  onSelectTag,
  onSlideshowTag,
}: MobileSidebarDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 p-3">
        <SheetHeader className="p-0 mb-2">
          <SheetTitle>사진 갤러리</SheetTitle>
        </SheetHeader>
        <TagSidebar
          tags={tags}
          activeTagId={activeTagId}
          onSelectTag={(id) => {
            onSelectTag(id);
            onOpenChange(false);
          }}
          onSlideshowTag={onSlideshowTag}
        />
      </SheetContent>
    </Sheet>
  );
}
