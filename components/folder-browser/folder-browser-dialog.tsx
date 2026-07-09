"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderOpen, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Breadcrumbs } from "@/components/folder-browser/breadcrumbs";
import { FolderList } from "@/components/folder-browser/folder-list";
import type { BrowseResult } from "@/lib/types";

interface FolderBrowserDialogProps {
  currentActivePath: string;
  triggerLabel?: string;
}

export function FolderBrowserDialog({ currentActivePath, triggerLabel }: FolderBrowserDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [browse, setBrowse] = useState<BrowseResult | null>(null);

  const load = useCallback(async (path: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/browse?path=${encodeURIComponent(path)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "폴더를 불러오지 못했습니다.");
      }
      setBrowse(await res.json());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "폴더를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) load(currentActivePath);
  }, [open, currentActivePath, load]);

  async function handleSelect() {
    if (!browse) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activeGalleryPath: browse.path }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "폴더를 지정하지 못했습니다.");
      }
      setOpen(false);
      router.refresh();
      toast.success("갤러리 폴더가 변경되었습니다.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "폴더를 지정하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="outline" size="sm" className="gap-2" aria-label={triggerLabel ?? "폴더 선택"} />}
      >
        <FolderOpen className="size-4" />
        <span className="hidden sm:inline">{triggerLabel ?? "폴더 선택"}</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>갤러리 폴더 선택</DialogTitle>
          <DialogDescription>지정된 루트 경로 하위의 폴더만 탐색할 수 있습니다.</DialogDescription>
        </DialogHeader>

        {browse && <Breadcrumbs breadcrumbs={browse.breadcrumbs} onNavigate={load} />}

        <ScrollArea className="h-72 rounded-md border">
          <div className="p-2">
            {loading || !browse ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <Loader2 className="size-5 animate-spin" />
              </div>
            ) : (
              <FolderList directories={browse.directories} onOpen={load} />
            )}
          </div>
        </ScrollArea>

        <DialogFooter>
          <p className="text-sm text-muted-foreground mr-auto truncate">
            현재 경로: /{browse?.path || ""}
          </p>
          <Button onClick={handleSelect} disabled={saving || !browse}>
            {saving && <Loader2 className="size-4 animate-spin" />}이 폴더 선택
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
