"use client";

import { PhotoCard } from "@/components/gallery/photo-card";
import { PhotoThumbnailItem } from "@/components/gallery/photo-thumbnail-item";
import type { ViewMode } from "@/hooks/use-gallery-view-params";
import type { SelectionApi } from "@/hooks/use-selection";
import type { PhotoDto, Tag } from "@/lib/types";

interface PhotoGridProps {
  photos: PhotoDto[];
  tags: Tag[];
  viewMode: ViewMode;
  selection: SelectionApi;
  onOpenPhoto: (index: number) => void;
}

export function PhotoGrid({ photos, tags, viewMode, selection, onOpenPhoto }: PhotoGridProps) {
  if (photos.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-sm text-muted-foreground">
        표시할 사진이 없습니다.
      </div>
    );
  }

  return (
    <div
      className="grid gap-3"
      style={{
        gridTemplateColumns: `repeat(auto-fill, minmax(${viewMode === "card" ? "160px" : "96px"}, 1fr))`,
      }}
    >
      {photos.map((photo, index) =>
        viewMode === "card" ? (
          <PhotoCard
            key={photo.path}
            photo={photo}
            tags={tags}
            selected={selection.isSelected(photo.path)}
            onToggleSelect={() => selection.toggle(photo.path)}
            onOpen={() => onOpenPhoto(index)}
          />
        ) : (
          <PhotoThumbnailItem
            key={photo.path}
            photo={photo}
            selected={selection.isSelected(photo.path)}
            onToggleSelect={() => selection.toggle(photo.path)}
            onOpen={() => onOpenPhoto(index)}
          />
        ),
      )}
    </div>
  );
}
