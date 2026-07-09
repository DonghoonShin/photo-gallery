import type { Tag } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TagBadge({ tag, className }: { tag: Tag; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border bg-background/80 px-2 py-0.5 text-xs font-medium backdrop-blur",
        className,
      )}
    >
      <span className="size-2 rounded-full" style={{ backgroundColor: tag.color }} />
      {tag.name}
    </span>
  );
}
