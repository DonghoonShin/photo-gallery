"use client";

import { Images, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ViewModeToggle } from "@/components/gallery/view-mode-toggle";
import { FolderBrowserDialog } from "@/components/folder-browser/folder-browser-dialog";
import type { ViewMode } from "@/hooks/use-gallery-view-params";

interface AppHeaderProps {
  activeGalleryPath: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenMobileSidebar: () => void;
}

export function AppHeader({ activeGalleryPath, viewMode, onViewModeChange, onOpenMobileSidebar }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b bg-background/95 px-3 py-2 backdrop-blur md:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="폴더 메뉴 열기"
        onClick={onOpenMobileSidebar}
      >
        <Menu className="size-5" />
      </Button>

      <div className="flex items-center gap-2 min-w-0">
        <Images className="size-5 shrink-0 text-muted-foreground hidden sm:block" />
        <p className="truncate text-sm font-medium">/{activeGalleryPath || "루트"}</p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ViewModeToggle value={viewMode} onChange={onViewModeChange} />
        <FolderBrowserDialog currentActivePath={activeGalleryPath} />
        <ThemeToggle />
      </div>
    </header>
  );
}
