"use client";

import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TAG_COLOR_PALETTE, randomTagColor } from "@/lib/tag-colors";
import { cn } from "@/lib/utils";
import type { Tag } from "@/lib/types";

interface CreateTagDialogProps {
  onCreated: (tag: Tag) => void;
  trigger?: React.ReactElement;
}

export function CreateTagDialog({ onCreated, trigger }: CreateTagDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(randomTagColor());
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "태그를 만들지 못했습니다.");
      }
      const tag: Tag = await res.json();
      onCreated(tag);
      setOpen(false);
      setName("");
      setColor(randomTagColor());
      toast.success(`"${tag.name}" 태그를 만들었습니다.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "태그를 만들지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger ?? <Button variant="ghost" size="sm" className="gap-1 justify-start" />}>
        {!trigger && (
          <>
            <Plus className="size-4" /> 새 태그
          </>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>새 태그 만들기</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="tag-name">이름</Label>
            <Input
              id="tag-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="예: 가족여행"
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>색상</Label>
            <div className="flex flex-wrap gap-2">
              {TAG_COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  onClick={() => setColor(c)}
                  className={cn(
                    "size-7 rounded-full ring-offset-2 ring-offset-background transition-shadow",
                    color === c && "ring-2 ring-foreground",
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleCreate} disabled={saving || !name.trim()}>
            {saving && <Loader2 className="size-4 animate-spin" />}만들기
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
