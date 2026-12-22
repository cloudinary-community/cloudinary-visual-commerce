import { getModeHref, type DeliveryMode } from "@/lib/delivery";

export function ModeSwitch({ mode }: { mode: DeliveryMode }) {
  return (
    <nav aria-label="Image delivery: Original or Optimized" className="inline-flex max-w-full rounded-full border border-line bg-white p-1">
      {(["original", "optimized"] as const).map((value) => (
        <a
          key={value}
          href={getModeHref(value)}
          aria-current={mode === value ? "page" : undefined}
          className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors motion-reduce:transition-none ${mode === value ? "bg-brand text-white" : "text-ink-muted hover:bg-soft hover:text-ink"}`}
        >
          {value === "original" ? "Original" : "Optimized"}
        </a>
      ))}
    </nav>
  );
}
