import summary from "@/data/benchmark-summary.json";
import { formatTime } from "@/lib/performance";
import { formatBytes } from "@/lib/delivery";
import { comparableMetric, type BenchmarkGroup, type BenchmarkMetric } from "@/lib/benchmark";

export function BenchmarkResults() {
  if (summary.status !== "measured") return <div role="status" className="mt-5 rounded-xl border border-line bg-white px-5 py-4 text-sm font-medium">No benchmark runs published yet. No performance savings claimed.</div>;
  const groups = summary.summaries as BenchmarkGroup[];
  return <div className="mt-6">
    <h3 className="text-xl font-semibold">Recorded lab comparison</h3>
    <p className="mt-3 text-xs leading-6 text-ink-muted">{summary.generatedAt ? new Date(summary.generatedAt).toLocaleString("en-GB", { timeZone: "Africa/Nairobi", dateStyle: "medium", timeStyle: "short" }) : ""} EAT · Chromium {(summary.environment as { browser: string } | null)?.browser} · repeated-run medians per mode, device and browser-cache state (sample counts shown below). Measured before scrolling or input; no video recorder or extensions ran alongside the tests.</p>
    <div className="mt-5 space-y-6">
      {["mobile", "desktop"].map((profile) => <div key={profile} className="rounded-xl border border-line bg-white p-4 sm:p-5">
        <h4 className="font-semibold">{profile === "mobile" ? "Throttled phone (emulated)" : "Fast desktop viewport"}</h4>
        <p className="mt-2 text-xs leading-6 text-ink-muted">{profile === "mobile" ? "390 × 844 · DPR 2 · 4× CPU slowdown · 150 ms latency · 1.6 Mbps down / 750 kbps up" : "1440 × 900 · DPR 1 · no added CPU or network throttling"}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs leading-6 sm:text-sm">
            <caption className="sr-only">{profile} controlled benchmark medians</caption>
            <thead><tr>{["Browser cache", "LCP (original → optimized)", "Selected image payloads", "Valid attempts"].map((heading) => <th key={heading} scope="col" className="border-b border-line p-2">{heading}</th>)}</tr></thead>
            <tbody>{(["cold", "warm"] as const).map((cache) => {
              const before = groups.find((group) => group.profile === profile && group.cache === cache && group.mode === "original");
              const after = groups.find((group) => group.profile === profile && group.cache === cache && group.mode === "optimized");
              const lcp = comparableMetric(before, after, "lcpMs");
              const bytes = comparableMetric(before, after, "imageEncodedBodyBytes");
              return <tr key={cache}>
                <th scope="row" className="border-b border-line p-2 font-medium capitalize">{cache}</th>
                <td className="border-b border-line p-2 tabular-nums">{formatPair(before, after, "lcpMs", formatTime)}{lcp ? <Change percent={lcp.percentChange} /> : null}</td>
                <td className="border-b border-line p-2 tabular-nums">{formatPair(before, after, "imageEncodedBodyBytes", formatBytes)}{bytes ? <Change percent={bytes.percentChange} /> : null}</td>
                <td className="border-b border-line p-2 tabular-nums">{before?.validRuns ?? 0}/{before?.totalRuns ?? 0} → {after?.validRuns ?? 0}/{after?.totalRuns ?? 0}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
        <details className="mt-4 text-xs leading-6"><summary className="cursor-pointer font-semibold text-brand">Load, request timing and format details</summary>
          <ul className="mt-3 space-y-2">{groups.filter((group) => group.profile === profile).map((group) => <li key={`${group.mode}-${group.cache}`}>
            <span className="font-semibold capitalize">{group.mode} / {group.cache}: </span>load event {formatTime(group.medians.loadMs)}; hero request {formatTime(group.medians.heroRequestStartMs)}; total network transfer {group.medians.imageNetworkTransferBytes == null ? "unavailable (canceled or hidden requests)" : formatBytes(group.medians.imageNetworkTransferBytes)} (n={group.metricSamples.imageNetworkTransferBytes}); CLS {group.medians.cls == null ? "unavailable" : group.medians.cls.toFixed(3)}.
          </li>)}</ul>
          <p className="mt-3">Observed response Content-Types: {(summary.formats as string[]).join(", ") || "not exposed"}. This is browser-specific, not a fixed format guarantee.</p>
        </details>
      </div>)}
    </div>
    <p className="mt-4 text-xs leading-6 text-ink-muted">Payloads sum the exposed encoded bodies once per loaded selected URL, not per image element. This is file size, not total network traffic. Unloaded lazy views are not counted; phone and desktop initial-viewport workloads differ. Request-ID network totals are separate and remain unavailable when canceled requests prevent exact accounting. Cold means a fresh browser context and cleared browser HTTP cache, not a cold CDN. Warm means a second navigation in the same context. Zero network transfer can mean caching, never a zero-byte image.</p>
    <p className="mt-3 text-xs leading-6 text-ink-muted">These are lab observations of this public-URL baseline, not field Core Web Vitals, conversion results, or proof about account-level default optimizations. Network, host and CDN conditions vary. Both improvements and regressions are retained.</p>
    <div className="mt-3 flex flex-wrap gap-x-6">
      {summary.rawHref ? <a className="inline-flex min-h-11 items-center text-sm font-semibold text-brand" href={summary.rawHref} download>Download all raw attempts (JSON) ↓</a> : null}
      {summary.targetUrl ? <a className="inline-flex min-h-11 items-center text-sm font-semibold text-brand" href={summary.targetUrl}>Open measured deployment ↗</a> : null}
    </div>
    {summary.revision ? <p className="break-all text-xs leading-6 text-ink-muted">Measured source revision: {summary.revision}</p> : null}
  </div>;
}

function formatPair(before: BenchmarkGroup | undefined, after: BenchmarkGroup | undefined, metric: BenchmarkMetric, format: (value: number) => string) {
  function display(group: BenchmarkGroup | undefined) {
    const value = group?.medians[metric];
    return value == null ? "Unavailable" : `${format(value)} (n=${group?.metricSamples[metric] ?? 0})`;
  }
  return `${display(before)} → ${display(after)}`;
}

function Change({ percent }: { percent: number }) {
  if (Math.abs(percent) < 0.05) return <span className="mt-1 block text-xs font-semibold">No change at this precision</span>;
  return <span className="mt-1 block text-xs font-semibold">{Math.abs(percent).toFixed(1)}% {percent < 0 ? "lower" : "higher"}</span>;
}
