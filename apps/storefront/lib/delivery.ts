export type DeliveryMode = "original" | "optimized";

export function getDeliveryMode(value: string | string[] | undefined): DeliveryMode {
  return value === "original" ? "original" : "optimized";
}

export function getModeHref(mode: DeliveryMode): string {
  return `/?mode=${mode}`;
}

// These values describe the real max-w-6xl layout, not the full viewport.
export const HERO_SIZES = "(min-width: 1152px) 660px, (min-width: 768px) calc((100vw - 96px) * 0.625), calc(100vw - 48px)";
export const GRID_SIZES = "(min-width: 1152px) 352px, (min-width: 640px) calc((100vw - 96px) / 3), calc(100vw - 48px)";

export function formatBytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}
