"use client";

import { useEffect, useState } from "react";
import { formatBodySize, formatTime, getCandidateWidth, getLcpBreakdown, type LcpSample, type ResourceSample } from "@/lib/performance";
import type { DeliveryMode } from "@/lib/delivery";

type ImageSample = {
  id: string; hero: boolean; loaded: boolean; currentSrc: string;
  renderedWidth: number; candidateWidth: number | null; resource: ResourceSample | null;
};
type Visit = {
  mode: DeliveryMode; observedAt: string; viewport: { width: number; height: number; dpr: number };
  lcp: LcpSample | null; lcpSupported: boolean; finalized: string | null;
  ttfb: number; load: number | null; images: ImageSample[];
};
type LcpEntry = PerformanceEntry & { url?: string; element?: Element | null };

function readImages(): ImageSample[] {
  return Array.from(document.querySelectorAll<HTMLImageElement>("[data-product-image]")).map((image) => {
    // Use the first completed fetch, not a later same-URL cached duplicate.
    const entries = performance.getEntriesByName(image.currentSrc, "resource") as (PerformanceResourceTiming & { contentType?: string })[];
    const timing = entries.find((entry) => entry.encodedBodySize > 0) ?? entries[0];
    return {
      id: image.dataset.productImage || "image", hero: image.dataset.heroImage === "true",
      loaded: image.complete && image.naturalWidth > 0, currentSrc: image.currentSrc,
      renderedWidth: Math.round(image.getBoundingClientRect().width), candidateWidth: getCandidateWidth(image.currentSrc),
      resource: timing ? {
        url: timing.name, start: timing.startTime, requestStart: timing.requestStart,
        responseStart: timing.responseStart, end: timing.responseEnd, encodedBytes: timing.encodedBodySize,
        transferBytes: timing.transferSize, contentType: timing.contentType || "Not exposed by this browser",
      } : null,
    };
  });
}

export function LiveMeasurements({ mode }: { mode: DeliveryMode }) {
  const [visit, setVisit] = useState<Visit | null>(null);
  useEffect(() => {
    let lcp: LcpSample | null = null;
    let finalized: string | null = null;
    const supported = typeof PerformanceObserver !== "undefined" && PerformanceObserver.supportedEntryTypes.includes("largest-contentful-paint");
    const observer = supported ? new PerformanceObserver((list) => {
      if (finalized) return;
      const entry = list.getEntries().at(-1) as LcpEntry | undefined;
      if (entry) lcp = { time: entry.startTime, url: entry.url || "", element: entry.element?.getAttribute("data-hero-image") === "true" ? "Main product image" : (entry.element?.tagName.toLowerCase() || "Unknown element") };
    }) : null;
    observer?.observe({ type: "largest-contentful-paint", buffered: true });
    function update() {
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (!navigation) return;
      setVisit({ mode, observedAt: new Date().toISOString(), viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio }, lcp, lcpSupported: supported, finalized,
        ttfb: navigation.responseStart, load: navigation.loadEventEnd || null, images: readImages() });
    }
    function finalize(event: Event) {
      if (event.type === "visibilitychange" && document.visibilityState !== "hidden") return;
      if (finalized) return;
      // Flush buffered records before a click/key stops LCP observation.
      const last = observer?.takeRecords().at(-1) as LcpEntry | undefined;
      if (last) lcp = { time: last.startTime, url: last.url || "", element: last.element?.getAttribute("data-hero-image") === "true" ? "Main product image" : (last.element?.tagName.toLowerCase() || "Unknown element") };
      finalized = event.type === "visibilitychange" ? "tab hidden" : (event.type === "pagehide" ? "page hidden" : "interaction");
      update();
    }
    update();
    const timer = window.setInterval(update, 1000);
    document.addEventListener("pointerdown", finalize, { once: true, passive: true });
    document.addEventListener("keydown", finalize, { once: true });
    window.addEventListener("pagehide", finalize, { once: true });
    document.addEventListener("visibilitychange", finalize);
    return () => {
      clearInterval(timer); observer?.disconnect();
      document.removeEventListener("pointerdown", finalize); document.removeEventListener("keydown", finalize); window.removeEventListener("pagehide", finalize); document.removeEventListener("visibilitychange", finalize);
    };
  }, [mode]);

  const hero = visit?.images.find((image) => image.hero);
  const lcpResource = visit?.images.find((image) => image.currentSrc === visit.lcp?.url)?.resource;
  const breakdown = visit ? getLcpBreakdown(visit.ttfb, visit.lcp, lcpResource || undefined) : null;
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(visit, null, 2)], { type: "application/json" }));
    const link = document.createElement("a"); link.href = url; link.download = `image-speed-${mode}-visit.json`; link.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-6 rounded-xl border border-line bg-white p-5 sm:p-6" data-testid="live-measurements">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="text-lg font-semibold">Your current visit · {mode === "original" ? "Original" : "Optimized"}</h3><p className="mt-1 text-xs leading-6 text-ink-muted">Passive browser readings. No duplicate image downloads or automatic throttling.</p></div>
        <button className="button-secondary" disabled={!visit} onClick={download}>Export this visit</button>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Metric label="Largest contentful paint" value={formatTime(visit?.lcp?.time)} />
        <Metric label="Main image encoded body" value={formatBodySize(hero?.resource?.encodedBytes)} />
        <Metric label="Main image request begins" value={formatTime(hero?.resource?.requestStart || null)} />
        <Metric label="Page load event" value={formatTime(visit?.load)} />
      </dl>
      <p className="mt-4 text-xs leading-6 text-ink-muted">{visit ? `${visit.viewport.width} × ${visit.viewport.height} CSS pixels · DPR ${visit.viewport.dpr} · LCP candidate: ${visit.lcp?.element || (visit.lcpSupported ? "waiting" : "API unavailable")} · ${visit.finalized ? `LCP stopped: ${visit.finalized}` : "LCP provisional until interaction / page hide"}` : "Waiting for browser measurements…"}</p>
      <details className="mt-4 border-t border-line pt-4">
        <summary className="cursor-pointer text-sm font-semibold text-brand">Inspect selected files and LCP breakdown</summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs leading-6">
            <caption className="sr-only">Files selected in this visit</caption>
            <thead><tr>{["Image", "CSS / candidate width", "Encoded body", "Transfer incl. overhead", "Response format"].map((label) => <th key={label} scope="col" className="border-b border-line p-2">{label}</th>)}</tr></thead>
            <tbody>{visit?.images.map((image, index) => <tr key={`${image.id}-${index}`}>
              <th scope="row" className="border-b border-line p-2 font-medium">{image.hero ? "Main image" : image.id}{!image.loaded ? " (not loaded)" : ""}</th>
              <td className="border-b border-line p-2">{image.renderedWidth} / {image.candidateWidth ? `${image.candidateWidth} requested` : "original 1000"} px</td>
              <td className="border-b border-line p-2">{formatBodySize(image.resource?.encodedBytes)}</td>
              <td className="border-b border-line p-2">{image.resource?.transferBytes ? formatBodySize(image.resource.transferBytes) : "Cached or not exposed"}</td>
              <td className="border-b border-line p-2">{image.resource?.contentType || "Not exposed"}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-6 text-ink-muted">Candidate width is the requested URL width, not a guarantee of intrinsic pixels: c_limit never enlarges these 1000 px sources. Body sizes describe each selected response, not total network traffic. A reused file may appear twice; do not sum these rows. Zero or hidden values are never counted as savings.</p>
        {breakdown ? <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"><Metric label="Time to first HTML byte" value={formatTime(breakdown.ttfb)} /><Metric label="LCP resource load delay" value={formatTime(breakdown.loadDelay)} /><Metric label="LCP resource load duration" value={formatTime(breakdown.loadDuration)} /><Metric label="LCP element render delay" value={formatTime(breakdown.renderDelay)} /></dl> : <p className="mt-4 text-xs leading-6 text-ink-muted">Image LCP breakdown unavailable when the candidate is text, no image timing matches, or cross-origin timing is hidden. The hero is not assumed to be LCP.</p>}
        <ul className="mt-4 space-y-2 text-xs leading-6">{visit?.images.map((image, index) => <li key={`${image.id}-url-${index}`}><span className="font-semibold">{image.hero ? "Main image" : image.id}: </span><a className="break-all text-brand underline" href={image.currentSrc || undefined}>{image.currentSrc || "Not selected yet"}</a></li>)}</ul>
      </details>
      <p className="mt-4 text-xs leading-6 text-ink-muted">One visit is not a benchmark. Network, cache, viewport, browser and machine affect these values. Compare repeated controlled runs below; this is not field Core Web Vitals or a conversion measurement.</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs leading-5 text-ink-muted">{label}</dt><dd className="mt-1 text-base font-semibold tabular-nums sm:text-lg">{value}</dd></div>;
}
