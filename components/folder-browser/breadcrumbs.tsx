"use client";

import { ChevronRight, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { DirectoryEntry } from "@/lib/types";

interface BreadcrumbsProps {
  breadcrumbs: DirectoryEntry[];
  onNavigate: (path: string) => void;
}

export function Breadcrumbs({ breadcrumbs, onNavigate }: BreadcrumbsProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto text-sm">
      <Button variant="ghost" size="sm" className="h-7 gap-1 px-2" onClick={() => onNavigate("")}>
        <Home className="size-3.5" />
        루트
      </Button>
      {breadcrumbs.map((crumb) => (
        <span key={crumb.path} className="flex items-center gap-1 shrink-0">
          <ChevronRight className="size-3.5 text-muted-foreground" />
          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => onNavigate(crumb.path)}>
            {crumb.name}
          </Button>
        </span>
      ))}
    </div>
  );
}
