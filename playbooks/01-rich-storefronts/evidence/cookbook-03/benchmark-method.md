# Cookbook 3 benchmark method

The runner compares separate, full-document `/original` and `/optimized` loads. These are initial-viewport laboratory observations, not field Core Web Vitals and not evidence of increased conversions.

## Reproduce

From the repository root, after installing the lockfile dependencies and building/starting the production app:

```sh
node apps/storefront/scripts/benchmark.mjs \
  --url https://cloudinary-visual-commerce.netlify.app \
  --runs 5 \
  --output playbooks/01-rich-storefronts/evidence/cookbook-03/benchmark-results.json
```

Use `--url http://127.0.0.1:3100` for a **local production build**; do not describe local results as deployed results. `--profile mobile` or `--profile desktop` restricts a diagnostic run. Defaults: five repetitions, both profiles, both modes, cold then warm browser cache for each mode: 40 document navigations. `--window-ms` changes the default 10000 ms observation window. Do not shorten only one mode's window. The navigation timeout defaults to 45000 ms and can be changed with `--timeout-ms`.

Run the runner's isolated unit checks with:

```sh
node --test apps/storefront/scripts/benchmark.test.mjs
```

Record the exact source commit and immutable deploy permalink with published results. The runner also records the Chromium version, Node version, host platform/architecture, profile, timestamps, actual capture cutoff and raw attempts. It does not send or save credentials, cookies or full HTTP headers.

## Controlled and uncontrolled conditions

| Profile | Viewport | DPR | Download / upload | Added latency | CPU slowdown |
| --- | --- | --- | --- | --- | --- |
| Mobile | 390 × 844 | 2 | 1.6 Mbit/s / 750 kbit/s | 150 ms | 4× |
| Desktop | 1440 × 900 | 1 | Unthrottled | 0 ms | 1× |

The same headless Chromium binary drives both. Mobile input/viewport emulation is **not** a physical mobile-device test. CDP network/CPU throttling approximates these conditions on the current machine. Host load, physical connectivity, DNS/TLS connections, hosting CDN and Cloudinary CDN state remain uncontrolled. No CDN purge or cache-busting is used; a newly requested derivative's generation may be included.

Each repetition alternates mode order: Original first on odd repetitions, Optimized first on even repetitions. A fresh isolated browser context with a cleared HTTP cache starts each mode's cold visit, with browser caching enabled. The warm visit is a second document navigation to the identical URL in the same page/context immediately afterwards. Each response's browser-cache flags are recorded; warm is a procedure, not an assumption that every request was cached. Fresh context does not mean fresh browser process or cold CDN.

Service workers are blocked when the browser context is created. Do not additionally use CDP's `Network.setBypassServiceWorker`: a diagnostic comparison on this Chromium version showed that it changed repeat-request behavior. The corrected smoke test produced three baseline requests and four optimized requests, with no cancellation warnings; these smoke readings are not the publication benchmark. The comparison routes are prerendered, without an async loading boundary.

No input, scrolling, extra fetches, visual crops or forced lazy-image loads are performed during a sample. Both modes use the same product assets and layout. A fixed observation horizon begins when navigation is initiated. If response commit takes longer than the horizon, capture necessarily occurs later; `sampledAtMs` records the actual document clock. The last buffered LCP candidate at capture is a bounded lab observation, not a lifetime-final field value. A missing or unready hero, unfinished load/request, failed image or page-script failure marks the attempt incomplete. Failed, unfinished or wrong-MIME Next.js CSS/JavaScript requests also invalidate it, including a CSS 404 that produces no page-script exception. All attempts are retained and incomplete samples are excluded from medians, with valid/total sample counts exposed. Do not publish five-run claims from fewer than five valid observations.

## What the numbers mean

- **LCP:** Last buffered Largest Contentful Paint candidate in the observation window, including whether the hero really was that candidate. A heading can be LCP; never relabel its value as hero LCP.
- **LCP breakdown:** TTFB, resource load delay, resource load duration and render delay are calculated only when the hero is the LCP candidate and its Resource Timing entry is readable. The breakdown uses `requestStart` (as in Google's web-vitals attribution) while request discovery/start is separately exposed as Resource Timing `startTime`. These follow the [web.dev LCP subparts](https://web.dev/articles/optimize-lcp). Missing timing is null, not zero. Pre-TTFB resource starts are clamped to avoid overlapping subparts. A later cached duplicate cannot replace the earliest successful fetch that painted the hero, and a resource ending after LCP is rejected as an invalid match.
- **Load:** Navigation Timing `loadEventEnd` from document navigation start. It does not prove every lazy grid image loaded.
- **Hero request start:** The selected hero URL's exposed Resource Timing `requestStart`, relative to navigation. Discovery/fetch `startTime` is retained separately in raw data. Hidden request timing is unavailable, not zero.
- **Image network transfer:** The sum of Chromium DevTools Protocol `Network.loadingFinished.encodedDataLength` for each actual Cloudinary image request ID. It includes network/protocol/header overhead. It is not the original file size or a per-image-element sum. A hero repeated in the grid is counted once when one request is reused; actual repeated requests are counted separately. Chromium may cancel a duplicate request during hydration, then successfully reuse/load the same URL. Such cancellations are retained with a warning, not mislabeled as broken images. Timings can remain valid when the image is genuinely loaded, but exact transfer totals are **null** because `loadingFailed` does not provide a final encoded total. `completedImageTransferBytes` is only the observed finished-request subtotal and must not be presented as the complete transfer. Each summary exposes metric-specific sample counts, so a partial set of transfer observations cannot masquerade as five measurements.
- **Image encoded body:** A distinct view based on nonzero Resource Timing `encodedBodySize`, deduplicated by loaded selected URL. Every loaded unique URL must have a known body size; a known subset is never presented as the full sum. Raw coverage counts are retained. This excludes network headers and is **not** interchangeable with transfer size. Cached resources may retain their body size while consuming zero network bytes. Missing/redacted sizes are null, never a claimed zero-byte image.
- **Delivered format:** Recorded response MIME type and Content-Type, not guessed from the URL's extension or `f_auto` parameter.
- **Responsive selection:** Every rendered image's `currentSrc`, selected `w_` candidate when present, rendered CSS size, natural dimensions, DPR, loading/priority settings, and initial-viewport/completion state are retained.
- **CLS:** Largest session-window sum of layout shifts without recent input (maximum five-second window, under one-second gaps) observed before the cutoff. It is not a whole-session field CLS measurement.

Before publishing, inspect failed attempts, candidate selection, cache flags, actual formats and visual detail. A neutral or negative result must stay visible. Compare matching profiles/cache states only; do not combine phone and desktop medians or cherry-pick the best run.

## Official source of truth

Cloudinary implementation choices were checked against the [Cloudinary skills pack](https://github.com/cloudinary-devs/skills), the [Image and Video API documentation index](https://cloudinary.com/documentation/llms-image-and-video-apis.txt), [image optimization](https://cloudinary.com/documentation/image_optimization) and [responsive images](https://cloudinary.com/documentation/responsive_images), checked 2026-12-10. `f_auto` selects an available delivery format and `q_auto` applies automatic quality; response evidence still determines what was delivered. This runner observes the app and does not transform or upload an asset itself.

Measurement interfaces: [Chrome DevTools Network protocol](https://chromedevtools.github.io/devtools-protocol/tot/Network/), [LCP optimization and subparts](https://web.dev/articles/optimize-lcp), and [LayoutShift API](https://developer.mozilla.org/en-US/docs/Web/API/LayoutShift), checked 2026-12-10.
