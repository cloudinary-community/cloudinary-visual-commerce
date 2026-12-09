# Cookbook 3 measured results

Measured December 10, 2026 (Africa/Nairobi), on [immutable deploy 6b19cd25897b259a0f16afed](https://6b19cd25897b259a0f16afed--cloudinary-visual-commerce.netlify.app/), source revision `51d895235ccbab1e8c7108b02a21dbcc47b4924b`. The visible results and later size badges are a subsequent presentation checkpoint, not a claim that the final page was the exact measured artifact.

All 40 attempts were valid, with no request-accounting warnings. Each row below contains five attempts per mode. The hero was the observed LCP candidate in all 40; observed layout-shift session scores were zero within the bounded observation window. These are lab observations, not whole-session field metrics.

| Profile / browser cache | Median LCP, original → optimized | Selected encoded bodies, original → optimized | Observed network bytes, original → optimized |
| --- | --- | --- | --- |
| Throttled phone / cold | 2692 → 1204 ms | 248578 → 97739 B | 249825 → 98991 B |
| Throttled phone / warm | 244 → 264 ms | 248578 → 97739 B | 0 → 0 B |
| Fast desktop / cold | 804 → 852 ms | 510622 → 100312 B | 512571 → 112642 B |
| Fast desktop / warm | 200 → 276 ms | 510622 → 100312 B | 0 → 0 B |

Cold-phone LCP was 55.3% lower in this sample, while the smaller encoded image bodies did **not** translate into better LCP for the other three conditions. Their measured regressions remain visible. TTFB and ordinary network/host variability contribute to the total; five lab attempts do not establish statistical significance or a universal improvement.

Network totals count actual request IDs. Selected-body totals count exposed encoded bodies once per loaded selected URL; they are not the same measurement. For example, a browser may request a grid candidate and later reuse a larger cached hero candidate for that element. The requested-but-no-longer-selected file remains in network accounting, not the final selected-URL sum. Unloaded lazy views are not forced to load, so phone and desktop payload totals describe different initial-viewport workloads. Do not compare them as one fixed page-download total.

Chromium 159.0.8154.6 received JPEG for the baseline and JPEG XL for the optimized responses. Warm-cache zero transfers mean cached files, not zero-byte images. Source URLs had no SDK resize/format/quality transformations in baseline mode; account-level default settings and original-upload identity were not verified.

The [complete raw attempts](../../../../apps/storefront/public/benchmarks/cookbook-03-6b19cd25897b259a0f16afed.json), [summary](../../../../apps/storefront/data/benchmark-summary.json) and [method](benchmark-method.md) preserve browser/viewport/DPR, CPU/network conditions, per-image sources, actual MIME, cache flags, LCP breakdowns and per-metric sample counts. An automated check recomputes the summary from the raw attempts.

## Separate older-engine format check

A genuinely older installed Chromium 148.0.7778.96 (Playwright engine revision 1223) opened the same optimized deployment at 1440 × 900, DPR 1. All four image elements decoded. Response bodies were inspected from those existing requests, with no user-agent substitution:

| Asset / requested width | HTTP status | Actual Content-Type | Encoded response body |
| --- | --- | --- | --- |
| Three-quarter / 750 | 200 | image/avif | 13706 B |
| Three-quarter / 480 | 200 | image/avif | 8312 B |
| Studio / 480 | 200 | image/avif | 41855 B |
| Detail / 480 | 200 | image/avif | 27162 B |

This verifies that this older engine could display the auto-negotiated assets; it is not a complete older-browser support matrix or a cross-browser speed comparison. It does not predict every browser's negotiated format, quality or size. The benchmark table above remains exclusively Chromium 159. No Safari, Firefox, legacy-browser fleet or physical-phone claim is made.

## Remaining publication work

Review the visual detail at equal scale, confirm media-use permission, prepare the finished written cookbook and record the walkthrough with captions/transcript/posters. The Media Inspector cross-check is available but the user's installed extension panel has not been read. No recording or account media upload is implied by this benchmark.
