"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { PhotoDto } from "@/lib/types";

interface CollageViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: PhotoDto[];
}

export function CollageView({ open, onOpenChange, photos }: CollageViewProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>콜라주 ({photos.length}장)</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto -mx-2 px-2">
          <div className="columns-2 sm:columns-3 md:columns-4 gap-3 [&>*]:mb-3">
            {photos.map((photo) => (
              <img
                key={photo.path}
                src={`/api/thumbnail?path=${encodeURIComponent(photo.path)}&size=800`}
                alt={photo.name}
                loading="lazy"
                className="w-full rounded-md object-cover"
              />
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
