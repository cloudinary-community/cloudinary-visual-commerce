export type LcpSample = { time: number; url: string; element: string };
export type ResourceSample = {
  url: string; start: number; requestStart: number; responseStart: number;
  end: number; encodedBytes: number; transferBytes: number; contentType: string;
};

export function getLcpBreakdown(ttfb: number, lcp: LcpSample | null, resource?: ResourceSample) {
  // Timing-Allow-Origin may hide cross-origin timing. Do not manufacture a breakdown.
  if (!lcp?.url || !resource || lcp.url !== resource.url || resource.requestStart <= 0 || resource.end > lcp.time) return null;
  const loadStart = Math.max(ttfb, resource.requestStart);
  if (loadStart > lcp.time) return null;
  const loadEnd = Math.max(loadStart, resource.end);
  return {
    ttfb,
    loadDelay: loadStart - ttfb,
    loadDuration: loadEnd - loadStart,
    renderDelay: lcp.time - loadEnd,
  };
}

export function getCandidateWidth(url: string): number | null {
  return Number(url.match(/(?:,|\/)w_(\d+)(?:,|\/)/)?.[1]) || null;
}

export function formatTime(ms: number | null | undefined) {
  return ms == null ? "Not available" : `${Math.round(ms)} ms`;
}

export function formatBodySize(bytes: number | null | undefined) {
  return bytes && bytes > 0 ? `${(bytes / 1024).toFixed(1)} KiB` : "Not exposed / not loaded";
}
