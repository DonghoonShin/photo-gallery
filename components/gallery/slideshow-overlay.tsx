"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PhotoDto } from "@/lib/types";

const AUTOPLAY_INTERVAL_MS = 3500;

interface SlideshowOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: PhotoDto[];
  startIndex: number;
  autoPlay?: boolean;
  title?: string;
}

export function SlideshowOverlay({
  open,
  onOpenChange,
  photos,
  startIndex,
  autoPlay = false,
  title,
}: SlideshowOverlayProps) {
  const [index, setIndex] = useState(startIndex);
  const [playing, setPlaying] = useState(autoPlay);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setIndex(startIndex);
      setPlaying(autoPlay);
    }
  }, [open, startIndex, autoPlay]);

  const goNext = useCallback(() => {
    setIndex((i) => (photos.length ? (i + 1) % photos.length : 0));
  }, [photos.length]);

  const goPrev = useCallback(() => {
    setIndex((i) => (photos.length ? (i - 1 + photos.length) % photos.length : 0));
  }, [photos.length]);

  useEffect(() => {
    if (!open || !playing || photos.length < 2) return;
    const timer = setInterval(goNext, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [open, playing, photos.length, goNext]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange, goNext, goPrev]);

  if (!open || photos.length === 0) return null;

  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (delta > 50) goPrev();
        else if (delta < -50) goNext();
        touchStartX.current = null;
      }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <p className="truncate text-sm font-medium">{title ?? photo.name}</p>
        <span className="text-xs text-white/60 shrink-0">
          {index + 1} / {photos.length}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto text-white hover:bg-white/10 hover:text-white"
          aria-label="닫기"
          onClick={() => onOpenChange(false)}
        >
          <X className="size-5" />
        </Button>
      </div>

      <div className="relative flex-1 flex items-center justify-center overflow-hidden px-4 pb-4">
        <img
          key={photo.path}
          src={`/api/image?path=${encodeURIComponent(photo.path)}`}
          alt={photo.name}
          className="max-h-full max-w-full object-contain select-none"
          draggable={false}
        />

        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="이전"
              onClick={goPrev}
              className={cn(
                "absolute left-2 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-black/40 hover:bg-black/60",
              )}
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              type="button"
              aria-label="다음"
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-black/40 hover:bg-black/60"
            >
              <ChevronRight className="size-6" />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex items-center justify-center gap-4 pb-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <Button
            variant="secondary"
            size="icon"
            className="rounded-full"
            aria-label={playing ? "일시정지" : "재생"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
        </div>
      )}
    </div>
  );
}
