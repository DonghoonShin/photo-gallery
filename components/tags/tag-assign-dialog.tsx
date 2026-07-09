"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { CreateTagDialog } from "@/components/tags/create-tag-dialog";
import type { PhotoDto, Tag } from "@/lib/types";

interface TagAssignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tags: Tag[];
  selectedPhotos: PhotoDto[];
}

type TriState = "all" | "none" | "some";

export function TagAssignDialog({ open, onOpenChange, tags, selectedPhotos }: TagAssignDialogProps) {
  const router = useRouter();
  const [pendingTagId, setPendingTagId] = useState<string | null>(null);
  const [localTags, setLocalTags] = useState<Tag[]>(tags);

  const allTags = useMemo(() => {
    const merged = new Map(tags.map((t) => [t.id, t]));
    for (const t of localTags) merged.set(t.id, t);
    return [...merged.values()];
  }, [tags, localTags]);

  function stateFor(tagId: string): TriState {
    const count = selectedPhotos.filter((p) => p.tagIds.includes(tagId)).length;
    if (count === 0) return "none";
    if (count === selectedPhotos.length) return "all";
    return "some";
  }

  async function handleToggle(tagId: string) {
    const state = stateFor(tagId);
    const paths = selectedPhotos.map((p) => p.path);
    const endpoint = state === "all" ? "/api/photo-tags/unassign" : "/api/photo-tags/assign";
    setPendingTagId(tagId);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paths, tagId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "태그를 변경하지 못했습니다.");
      }
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "태그를 변경하지 못했습니다.");
    } finally {
      setPendingTagId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>태그 지정</DialogTitle>
          <DialogDescription>선택한 사진 {selectedPhotos.length}장에 태그를 붙이거나 제거합니다.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
          {allTags.length === 0 && (
            <p className="text-sm text-muted-foreground py-4 text-center">태그가 없습니다. 새 태그를 만들어보세요.</p>
          )}
          {allTags.map((tag) => {
            const state = stateFor(tag.id);
            return (
              <label
                key={tag.id}
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-accent cursor-pointer"
              >
                <Checkbox
                  checked={state === "all"}
                  indeterminate={state === "some"}
                  disabled={pendingTagId === tag.id}
                  onCheckedChange={() => handleToggle(tag.id)}
                />
                <span className="size-2.5 rounded-full" style={{ backgroundColor: tag.color }} />
                <span className="flex-1 truncate">{tag.name}</span>
                {pendingTagId === tag.id && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
              </label>
            );
          })}
        </div>

        <Separator />

        <DialogFooter className="sm:justify-between">
          <CreateTagDialog onCreated={(tag) => setLocalTags((prev) => [...prev, tag])} />
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            닫기
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
