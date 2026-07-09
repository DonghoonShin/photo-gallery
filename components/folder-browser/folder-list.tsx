"use client";

import { Folder } from "lucide-react";

import { cn } from "@/lib/utils";
import type { DirectoryEntry } from "@/lib/types";

interface FolderListProps {
  directories: DirectoryEntry[];
  onOpen: (path: string) => void;
}

export function FolderList({ directories, onOpen }: FolderListProps) {
  if (directories.length === 0) {
    return <p className="text-sm text-muted-foreground py-8 text-center">하위 폴더가 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {directories.map((dir) => (
        <li key={dir.path}>
          <button
            type="button"
            onClick={() => onOpen(dir.path)}
            className={cn(
              "w-full flex items-center gap-2 rounded-md px-2 py-2 text-sm text-left",
              "hover:bg-accent hover:text-accent-foreground transition-colors",
            )}
          >
            <Folder className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{dir.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
