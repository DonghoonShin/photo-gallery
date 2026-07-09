"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AppHeader } from "@/components/layout/app-header";
import { MobileSidebarDrawer } from "@/components/layout/mobile-sidebar-drawer";
import { TagSidebar } from "@/components/tags/tag-sidebar";
import { PhotoGrid } from "@/components/gallery/photo-grid";
import { SelectionToolbar } from "@/components/gallery/selection-toolbar";
import { CollageView } from "@/components/gallery/collage-view";
import { SlideshowOverlay } from "@/components/gallery/slideshow-overlay";
import { TagAssignDialog } from "@/components/tags/tag-assign-dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useGalleryViewParams } from "@/hooks/use-gallery-view-params";
import { useSelection } from "@/hooks/use-selection";
import type { PhotoDto, Tag } from "@/lib/types";

interface GalleryAppProps {
  activeGalleryPath: string;
  tags: Tag[];
  photos: PhotoDto[];
  activeTag: Tag | null;
}

interface SlideshowState {
  open: boolean;
  photos: PhotoDto[];
  startIndex: number;
  autoPlay: boolean;
  title?: string;
}

export function GalleryApp({ activeGalleryPath, tags, photos, activeTag }: GalleryAppProps) {
  const router = useRouter();
  const { view, tagId, recursive, setView, setTagId, setRecursive } = useGalleryViewParams();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [collageOpen, setCollageOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [slideshow, setSlideshow] = useState<SlideshowState>({
    open: false,
    photos: [],
    startIndex: 0,
    autoPlay: false,
  });

  const selectionKey = `${activeGalleryPath}|${tagId ?? ""}`;

  return (
    <GalleryAppInner
      key={selectionKey}
      activeGalleryPath={activeGalleryPath}
      tags={tags}
      photos={photos}
      activeTag={activeTag}
      view={view}
      tagId={tagId}
      recursive={recursive}
      setView={setView}
      setTagId={setTagId}
      setRecursive={setRecursive}
      mobileSidebarOpen={mobileSidebarOpen}
      setMobileSidebarOpen={setMobileSidebarOpen}
      collageOpen={collageOpen}
      setCollageOpen={setCollageOpen}
      assignOpen={assignOpen}
      setAssignOpen={setAssignOpen}
      slideshow={slideshow}
      setSlideshow={setSlideshow}
      onOpenTagSlideshow={async (tag) => {
        const res = await fetch(`/api/tags/${tag.id}/photos`);
        if (!res.ok) return;
        const data: { photos: PhotoDto[] } = await res.json();
        setSlideshow({ open: true, photos: data.photos, startIndex: 0, autoPlay: true, title: tag.name });
      }}
      onRefresh={() => router.refresh()}
    />
  );
}

interface GalleryAppInnerProps {
  activeGalleryPath: string;
  tags: Tag[];
  photos: PhotoDto[];
  activeTag: Tag | null;
  view: ReturnType<typeof useGalleryViewParams>["view"];
  tagId: string | null;
  recursive: boolean;
  setView: (v: ReturnType<typeof useGalleryViewParams>["view"]) => void;
  setTagId: (id: string | null) => void;
  setRecursive: (v: boolean) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (v: boolean) => void;
  collageOpen: boolean;
  setCollageOpen: (v: boolean) => void;
  assignOpen: boolean;
  setAssignOpen: (v: boolean) => void;
  slideshow: SlideshowState;
  setSlideshow: (v: SlideshowState) => void;
  onOpenTagSlideshow: (tag: Tag) => void;
  onRefresh: () => void;
}

function GalleryAppInner({
  activeGalleryPath,
  tags,
  photos,
  activeTag,
  view,
  tagId,
  recursive,
  setView,
  setTagId,
  setRecursive,
  mobileSidebarOpen,
  setMobileSidebarOpen,
  collageOpen,
  setCollageOpen,
  assignOpen,
  setAssignOpen,
  slideshow,
  setSlideshow,
  onOpenTagSlideshow,
}: GalleryAppInnerProps) {
  const selection = useSelection();

  const selectedPhotos = useMemo(
    () => photos.filter((p) => selection.isSelected(p.path)),
    [photos, selection],
  );

  function handleOpenPhoto(index: number) {
    setSlideshow({ open: true, photos, startIndex: index, autoPlay: false, title: activeTag?.name });
  }

  return (
    <div className="flex min-h-0 flex-1">
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:p-3 shrink-0">
        <TagSidebar
          tags={tags}
          activeTagId={tagId}
          onSelectTag={setTagId}
          onSlideshowTag={(id) => {
            const tag = tags.find((t) => t.id === id);
            if (tag) onOpenTagSlideshow(tag);
          }}
        />
      </aside>

      <MobileSidebarDrawer
        open={mobileSidebarOpen}
        onOpenChange={setMobileSidebarOpen}
        tags={tags}
        activeTagId={tagId}
        onSelectTag={setTagId}
        onSlideshowTag={(id) => {
          const tag = tags.find((t) => t.id === id);
          if (tag) onOpenTagSlideshow(tag);
        }}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <AppHeader
          activeGalleryPath={activeTag ? activeTag.name : activeGalleryPath}
          viewMode={view}
          onViewModeChange={setView}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 p-3 md:p-4 pb-24 md:pb-6">
          {!activeTag && (
            <div className="flex items-center gap-2 mb-3">
              <Switch id="recursive" checked={recursive} onCheckedChange={setRecursive} />
              <Label htmlFor="recursive" className="text-sm text-muted-foreground">
                하위 폴더 사진도 포함
              </Label>
            </div>
          )}

          <PhotoGrid photos={photos} tags={tags} viewMode={view} selection={selection} onOpenPhoto={handleOpenPhoto} />
        </main>
      </div>

      <SelectionToolbar
        count={selection.count}
        onClear={selection.clear}
        onAssignTags={() => setAssignOpen(true)}
        onOpenCollage={() => setCollageOpen(true)}
      />

      <CollageView open={collageOpen} onOpenChange={setCollageOpen} photos={selectedPhotos} />
      <TagAssignDialog open={assignOpen} onOpenChange={setAssignOpen} tags={tags} selectedPhotos={selectedPhotos} />
      <SlideshowOverlay
        open={slideshow.open}
        onOpenChange={(open) => setSlideshow({ ...slideshow, open })}
        photos={slideshow.photos}
        startIndex={slideshow.startIndex}
        autoPlay={slideshow.autoPlay}
        title={slideshow.title}
      />
    </div>
  );
}
