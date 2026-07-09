"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PhotoDto } from "@/lib/types";

interface PhotoThumbnailItemProps {
  photo: PhotoDto;
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
}

export function PhotoThumbnailItem({ photo, selected, onToggleSelect, onOpen }: PhotoThumbnailItemProps) {
  return (
    <div
      className={cn(
        "group relative aspect-square overflow-hidden rounded-md bg-muted cursor-pointer select-none",
        selected && "ring-2 ring-primary ring-offset-1 ring-offset-background",
      )}
      onClick={onOpen}
    >
      <img
        src={`/api/thumbnail?path=${encodeURIComponent(photo.path)}&size=200`}
        alt={photo.name}
        loading="lazy"
        className="size-full object-cover"
      />
      <button
        type="button"
        aria-label={selected ? "선택 해제" : "선택"}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSelect();
        }}
        className={cn(
          "absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-full border-2 border-white/80 bg-black/30 text-white shadow transition-opacity",
          "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100",
          selected && "opacity-100 bg-primary border-primary",
        )}
      >
        {selected && <Check className="size-3" />}
      </button>
      {photo.tagIds.length > 0 && (
        <span className="absolute bottom-1.5 right-1.5 size-2 rounded-full bg-primary shadow" />
      )}
    </div>
  );
}
