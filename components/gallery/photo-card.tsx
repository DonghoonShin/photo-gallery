"use client";

import { Check } from "lucide-react";

import { Card } from "@/components/ui/card";
import { TagBadge } from "@/components/tags/tag-badge";
import { cn } from "@/lib/utils";
import type { PhotoDto, Tag } from "@/lib/types";

interface PhotoCardProps {
  photo: PhotoDto;
  tags: Tag[];
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
}

export function PhotoCard({ photo, tags, selected, onToggleSelect, onOpen }: PhotoCardProps) {
  const photoTags = tags.filter((t) => photo.tagIds.includes(t.id));

  return (
    <Card
      className={cn(
        "group relative overflow-hidden p-0 cursor-pointer select-none transition-shadow",
        selected && "ring-2 ring-primary",
      )}
      onClick={onOpen}
    >
      <div className="relative aspect-square bg-muted">
        <img
          src={`/api/thumbnail?path=${encodeURIComponent(photo.path)}&size=400`}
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
            "absolute top-2 left-2 flex size-6 items-center justify-center rounded-full border-2 border-white/80 bg-black/30 text-white shadow transition-opacity",
            "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100",
            selected && "opacity-100 bg-primary border-primary",
          )}
        >
          {selected && <Check className="size-4" />}
        </button>
        {photoTags.length > 0 && (
          <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1">
            {photoTags.slice(0, 3).map((tag) => (
              <TagBadge key={tag.id} tag={tag} />
            ))}
            {photoTags.length > 3 && (
              <span className="inline-flex items-center rounded-full border bg-background/80 px-2 py-0.5 text-xs backdrop-blur">
                +{photoTags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="px-3 py-2">
        <p className="truncate text-sm font-medium">{photo.name}</p>
        <p className="text-xs text-muted-foreground">
          {new Date(photo.mtime).toLocaleDateString("ko-KR")}
        </p>
      </div>
    </Card>
  );
}
