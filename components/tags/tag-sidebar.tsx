"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Images, MoreHorizontal, Pencil, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { CreateTagDialog } from "@/components/tags/create-tag-dialog";
import { cn } from "@/lib/utils";
import type { Tag } from "@/lib/types";

interface TagSidebarProps {
  tags: Tag[];
  activeTagId: string | null;
  onSelectTag: (id: string | null) => void;
  onSlideshowTag: (id: string) => void;
}

export function TagSidebar({ tags, activeTagId, onSelectTag, onSlideshowTag }: TagSidebarProps) {
  const router = useRouter();
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  async function handleRename(id: string) {
    const name = renameValue.trim();
    setRenamingId(null);
    if (!name) return;
    try {
      const res = await fetch(`/api/tags/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "이름을 변경하지 못했습니다.");
      }
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "이름을 변경하지 못했습니다.");
    }
  }

  async function handleDelete(tag: Tag) {
    if (!window.confirm(`"${tag.name}" 태그를 삭제할까요? 사진에서 태그만 제거되고 파일은 삭제되지 않습니다.`)) return;
    try {
      const res = await fetch(`/api/tags/${tag.id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "태그를 삭제하지 못했습니다.");
      }
      if (activeTagId === tag.id) onSelectTag(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "태그를 삭제하지 못했습니다.");
    }
  }

  return (
    <div className="flex flex-col gap-1 h-full">
      <p className="px-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">폴더</p>
      <Button
        variant={activeTagId === null ? "secondary" : "ghost"}
        className="justify-start gap-2"
        onClick={() => onSelectTag(null)}
      >
        <Images className="size-4" /> 전체 사진
      </Button>

      <div className="flex flex-col gap-0.5 mt-1 overflow-y-auto flex-1">
        {tags.map((tag) => (
          <div
            key={tag.id}
            className={cn(
              "group flex items-center gap-1 rounded-md pr-1",
              activeTagId === tag.id && "bg-secondary",
            )}
          >
            {renamingId === tag.id ? (
              <Input
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={() => handleRename(tag.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRename(tag.id);
                  if (e.key === "Escape") setRenamingId(null);
                }}
                className="h-8 mx-1"
              />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onSelectTag(tag.id)}
                  className="flex-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm text-left hover:bg-accent min-w-0"
                >
                  <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: tag.color }} />
                  <span className="truncate">{tag.name}</span>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                  aria-label="슬라이드쇼"
                  onClick={() => onSlideshowTag(tag.id)}
                >
                  <Play className="size-3.5" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                        aria-label="태그 메뉴"
                      />
                    }
                  >
                    <MoreHorizontal className="size-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        setRenamingId(tag.id);
                        setRenameValue(tag.name);
                      }}
                    >
                      <Pencil className="size-4" /> 이름 변경
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={() => handleDelete(tag)}>
                      <Trash2 className="size-4" /> 삭제
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        ))}
      </div>

      <CreateTagDialog onCreated={() => router.refresh()} />
    </div>
  );
}
