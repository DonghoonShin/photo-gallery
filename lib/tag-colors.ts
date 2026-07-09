export const TAG_COLOR_PALETTE = [
  "#f97316", // orange
  "#22c55e", // green
  "#3b82f6", // blue
  "#ec4899", // pink
  "#a855f7", // purple
  "#ef4444", // red
  "#14b8a6", // teal
  "#eab308", // yellow
  "#64748b", // slate
];

export function randomTagColor(): string {
  return TAG_COLOR_PALETTE[Math.floor(Math.random() * TAG_COLOR_PALETTE.length)];
}
