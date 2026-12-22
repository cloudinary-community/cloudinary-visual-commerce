# Cookbook 3 measured results

Measured December 10, 2026 (Africa/Nairobi), at source revision `51d895235ccbab1e8c7108b02a21dbcc47b4924b`. The raw dataset identifies the exact deployment. The current demo includes later presentation changes; the numbers below come from the measured revision.

All 40 attempts were valid, with no request-accounting warnings. Each row below contains five attempts per mode. The hero was the observed LCP candidate in all 40; observed layout-shift session scores were zero within the bounded observation window. These are lab observations, not whole-session field metrics.

| Profile / browser cache | Median LCP, original → optimized | Selected encoded bodies, original → optimized | Observed network bytes, original → optimized |
| --- | --- | --- | --- |
| Throttled phone / cold | 2692 → 1204 ms | 248578 → 97739 B | 249825 → 98991 B |
| Throttled phone / warm | 244 → 264 ms | 248578 → 97739 B | 0 → 0 B |
| Fast desktop / cold | 804 → 852 ms | 510622 → 100312 B | 512571 → 112642 B |
| Fast desktop / warm | 200 → 276 ms | 510622 → 100312 B | 0 → 0 B |

Cold-phone LCP was 55.3% lower in this sample, while the smaller encoded image bodies did **not** translate into better LCP for the other three conditions. Their measured regressions remain visible. TTFB and ordinary network/host variability contribute to the total; five lab attempts do not establish statistical significance or a universal improvement.

### Where the cold-phone time changed

The hero is eager and high-priority in **both** modes. Its median request began 724 → 731 ms after navigation start. The optimized path didn't make it start earlier in this sample; the median time to load the hero dropped from 1,923 to 331 ms. This is the distinction to show in the cookbook and video.

| Cold-phone measure (five per mode) | Original | Optimized |
| --- | ---: | ---: |
| Time to first HTML byte | 597 ms | 633 ms |
| LCP resource load delay | 108 ms | 98 ms |
| LCP resource load duration | 1,923 ms | 331 ms |
| LCP element render delay | 11 ms | 17 ms |
| Whole-page load event | 2,984 ms | 2,212 ms |

Each entry is its own median, rounded to the nearest millisecond. Adding the four median phases does not reconstruct median LCP. The live demo's current-visit breakdown shows how to inspect the phases; it is not the source of these controlled results.

### Which responsive files the browser chose

All five optimized cold visits per profile selected the widths below. The baseline used the same untransformed 1,000 px sources regardless of viewport. These widths describe the selected candidates, not a claim that a phone always selects a narrower image.

| Asset | Emulated phone (390 CSS px, DPR 2) | Desktop (1,440 CSS px, DPR 1) |
| --- | --- | --- |
| Hero | 342 CSS px → `w_750` | 660 CSS px → `w_750` |
| Studio grid view | 342 CSS px → `w_750` | 352 CSS px → `w_480` |

The phone's higher device pixel ratio explains why a narrower CSS slot can still need a wider file. The repeated three-quarter view can reuse a hero URL; the table uses the distinct studio asset to show the grid behavior. Inspect the exact `currentSrc` and response headers rather than inferring from viewport width or the URL extension alone.

Network totals count actual request IDs. Selected-body totals count exposed encoded bodies once per loaded selected URL; they are not the same measurement. For example, a browser may request a grid candidate and later reuse a larger cached hero candidate for that element. The requested-but-no-longer-selected file remains in network accounting, not the final selected-URL sum. Unloaded lazy views are not forced to load, so phone and desktop payload totals describe different initial-viewport workloads. Do not compare them as one fixed page-download total.

Chromium 159.0.8154.6 received JPEG for the baseline and JPEG XL for the optimized responses. Warm-cache zero transfers mean cached files, not zero-byte images. Source URLs had no SDK resize/format/quality transformations in baseline mode; account-level default settings and original-upload identity were not verified.

The [complete raw attempts](../../../../apps/storefront/public/benchmarks/cookbook-03-6b19cd25897b259a0f16afed.json), [summary](../../../../apps/storefront/data/benchmark-summary.json) and [method](benchmark-method.md) preserve browser/viewport/DPR, CPU/network conditions, per-image sources, actual MIME, cache flags, LCP breakdowns and per-metric sample counts. An automated check recomputes the summary from the raw attempts.

## December 22, 2026 rerun on a local production build

The same benchmark script ran against a local production build (`next start` on port 3100) in headless Chromium 159.0.8154.6. The image delivery code, sizes and Next.js image configuration are identical to revision `2cd2880`. The build also included the label-only wording changes that ship with this update. All 40 attempts were valid, and the main image was the LCP candidate in all of them.

| Profile / browser cache | Median LCP, original → optimized | Selected encoded bodies, original → optimized | Observed network bytes, original → optimized |
| --- | --- | --- | --- |
| Throttled phone / cold | 2380 → 920 ms | 248578 → 97739 B | 249825 → 98991 B |
| Throttled phone / warm | 216 → 244 ms | 248578 → 97739 B | 0 → 0 B |
| Fast desktop / cold | 184 → 164 ms | 510622 → 110187 B | 512571 → 112642 B |
| Fast desktop / warm | 44 → 40 ms | 510622 → 100312 B | 0 → 0 B |

Cold-phone LCP was 61.3% lower, and the selected image bodies were 60.7% smaller on the phone and 78.4% smaller on a cold desktop visit. Cold and warm desktop LCP also improved slightly. A local server answers in a few milliseconds, so the image download is a larger share of LCP than on the deployed demo. Don’t compare these numbers directly with the December 10 run.

| Cold-phone measure (five per mode) | Original | Optimized |
| --- | ---: | ---: |
| Time to first HTML byte | 151 ms | 151 ms |
| LCP resource load delay | 148 ms | 110 ms |
| LCP resource load duration | 2,073 ms | 637 ms |
| LCP element render delay | 12 ms | 15 ms |
| Main image request start | 299 ms | 261 ms |
| Whole-page load event | 2,519 ms | 1,791 ms |

As on December 10, the gain came from a shorter download, not an earlier request. The [raw attempts](benchmark-2026-12-22-local-production.json) keep every visit's conditions, selected URLs, LCP breakdown and per-metric sample counts.

## Separate older-engine format check

A genuinely older installed Chromium 148.0.7778.96 (Playwright engine revision 1223) opened the same optimized deployment at 1440 × 900, DPR 1. All four image elements decoded. Response bodies were inspected from those existing requests, with no user-agent substitution:

| Asset / requested width | HTTP status | Actual Content-Type | Encoded response body |
| --- | --- | --- | --- |
| Three-quarter / 750 | 200 | image/avif | 13706 B |
| Three-quarter / 480 | 200 | image/avif | 8312 B |
| Studio / 480 | 200 | image/avif | 41855 B |
| Detail / 480 | 200 | image/avif | 27162 B |

This verifies that this older engine could display the auto-negotiated assets; it is not a complete older-browser support matrix or a cross-browser speed comparison. It does not predict every browser's negotiated format, quality or size. The benchmark table above remains exclusively Chromium 159. No Safari, Firefox, legacy-browser fleet or physical-phone claim is made.

## Try three isolated fixes

These are separate browser diagnostics in Chromium 159 at 1,440 × 900, DPR 1. They are not rows from the 40-attempt benchmark.

| [Image delivery lab](https://cloudinary-visual-commerce.netlify.app/lab) | What changed |
| --- | --- |
| Wrong grid sizes | A 352 CSS px card requested a 1,000 px file (33,726 bytes) with `sizes="100vw"`, and a 480 px file (9,875 bytes) with layout-matched `sizes`. |
| Over-compressed detail | The same 640 px candidate was 5,628 bytes at quality 5 and 59,516 bytes at automatic quality. Inspect the image at the same scale before deciding that the smallest file is acceptable. |
| Unreserved image space | With the image request held until the marker could be measured, the marker moved 576 CSS px without reserved space and 0 CSS px with a square frame. This is observed marker movement, not a field CLS score. |
