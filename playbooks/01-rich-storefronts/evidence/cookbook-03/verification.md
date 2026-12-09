# Cookbook 3 foundation verification

Date: December 9, 2026 (Africa/Nairobi). Scope: the shared product page, Original/Optimized modes and safe image states. This is not a performance benchmark or publication approval.

## Environment

- macOS arm64; Node 24.21.0; pnpm 10.34.5.
- Next.js 16.5.1; React 19.3.1; next-cloudinary 7.1.1; TypeScript 5.9.3; Tailwind CSS 4.3.5.
- Playwright 1.65.2 with its matching Chromium 159.0.8154.6. Desktop Chrome and Pixel 7 emulation, not a physical Android device or cross-browser certification.
- Production build and browser-test server. Public images from Caroline's red-sneaker set in Cloudinary's `demo` environment; no uploads or account writes.
- The verified foundation was published as commit `10a0d31ce681d05c2acac33dc2928c0808864fd8`. On December 9, 2026, the existing repository was transferred from `musebe` to `cloudinary-community`, preserving the repository ID and history. Record the exact reviewed commit again before publication benchmarks and recordings; later link-only updates may follow this foundation commit.

## Passing checks

From the repository root, use Node 24 and the pinned pnpm version:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

Lint and TypeScript pass. All eight unit tests and all six browser cases pass (three cases in each viewport).

The browser checks verify:

- Actual images load in both modes, not only that URL strings look correct.
- Optimized sources contain automatic format/quality parameters; Original has no generated responsive srcset or SDK resize/format/quality transformations.
- Switching modes creates a document navigation. No `/_next/image` request is observed locally.
- The hero is eager/high priority. Supporting images are lazy. Both modes reserve the same square display space without claiming those are source dimensions.
- Mobile has no horizontal overflow; mode controls work by keyboard.
- Blocked media produces an explicit error and Retry action, without substituting another image or launching the SDK's background fetch polling. Removing the simulated failure and activating Retry loads the real image.
- The page does not present invented benchmark results.
- The side-by-side settings table identifies the active mode. All three image captions distinguish original source size from unmeasured delivered bytes, in both modes. Neither mode overflows the tested mobile viewport.

## Corrections during verification

The initial lint run flagged the deliberate native home link and an anonymous PostCSS export. A narrowly scoped, explained lint exception preserves full document navigation; PostCSS now uses a named config export.

The first browser run passed five cases and failed one because a geometry assertion ran while Next.js still displayed the streamed loading boundary. The test now waits for the visible image frame before reading its bounds. A read-only SDK review also identified automatic error polling after the image was removed; the error handler now returns `false`, leaving retries to the explicit UI. The subsequent six-case run passed.

The first sandboxed Turbopack build could not bind its worker port. The same default production build passed with the required execution permission; no bundler change was made. TLS verification was explicitly enabled for the final build and browser-tool download.

The comparison-clarity follow-up replaced ambiguous `Source` labels with `Original source size` and added a server-rendered settings table. Its first browser check exposed a capitalization mismatch between the text node and the test's accessible-name expectation; the headings now use explicit title-case text. All six browser cases passed afterward, including pending-byte labels and mobile overflow in both modes.

## Remaining gates

Checkpoint 1 stops here for interface review. Next: controlled repeated benchmarks and embedded results, the isolated failure/fix demonstrations, runnable standalone HTML, the verified AI workflow, captions/transcripts and recordings. Confirm media-use permissions and account delivery defaults before publishing comparisons.

## Netlify deployment verification

The [foundation preview](https://cloudinary-visual-commerce.netlify.app) is deployed under Cloudinary Corporate Marketing (`corp-marketing`). Project ID: `758b6511-8fd2-4e2e-a85d-56d10e30d972`. Verified production deploy: `6b19c000019fe5b1db483c81`, using CLI 27.25.0 and automatically selected Next.js adapter 5.16.11. This is a local CLI build-and-upload, not a Git-connected remote build.

The six desktop/mobile browser cases pass against production. Separate checks confirm `/`, both mode URLs and `/api/health` return 200, the health JSON reports the foundation checkpoint and pending benchmarks, all four displayed images load, no image request uses the Next/Netlify optimization proxy, and `noindex, nofollow` remains. No production timings or savings are claimed.

Early attempts encountered service/DNS connection failures. A separate prebuilt upload then exposed a static-output path problem: server-rendered HTML and health returned 200 but compiled assets returned 404. The complete adapter build-and-deploy lifecycle fixed the issue; the final browser suite passes. Netlify-generated build trees are excluded from source lint/type checks and all state/authentication files remain ignored. Credentials are not recorded here.

Automatic deployments still require authorizing GitHub and connecting [the organization repository](https://github.com/cloudinary-community/cloudinary-visual-commerce) to this existing Netlify project. Keep package directory `apps/storefront`, base at repository root and the committed build command/publish path. Do not create a duplicate site.

## December 10 implementation checkpoint

The following are implemented and locally exercised, not merely planned:

- Named `ProductHero` and `ResponsiveProductImage` components, with prerendered `/original` and `/optimized` documents. Earlier query links redirect to them.
- Passive visit measurements and JSON export, exposed/missing body and transfer sizes, actual selected URLs, viewport/DPR, provisional LCP, and an image-only LCP breakdown when attribution is valid.
- On-demand same-scale detail comparison with error/retry states. It performs no initial benchmark image requests.
- Five live broken/fixed lab cases, plus four explicitly manual DevTools investigations. The lab is separate from the main measured route.
- Runnable HTML/CSS modes, including a JavaScript-disabled browser test, native priority/loading and dimension reservation.
- Repeatable Chromium runner, raw attempts and per-metric valid sample counts. Production publication results remain a separate gate below.

Validation before the final measurement deploy: 18 desktop/mobile Chromium cases passed, 13 Vitest unit cases passed, six runner unit checks passed, lint passed, and the production build passed. A concurrent test-output-directory collision produced one trace-cleanup failure in an earlier attempt; the entire suite passed with an isolated output directory. No application assertion failed in that collision.

All three source URLs decoded at 1000 × 1000 pixels. Responsive candidates are capped at 1000px. This verifies delivered dimensions, not account defaults or media-use permission. Original mode is described as the public-URL baseline, not guaranteed untouched uploaded bytes.

The requested Cloudinary skills pack was used through `cloudinary-next`, `cloudinary-docs` and `cloudinary-transformations`. The [AI workflow](ai-workflow.md) records the prompt, implementation and validation boundary; no account MCP operation is falsely claimed. [Media Inspector cross-check instructions](media-inspector.md) are prepared, but Eugene's extension report has not yet been inspected.

Recordings, narration, captions, transcript exports and uploads remain pending. The isolated tutorial studio doctor passed tools and macOS permissions; that is not evidence of a recording or authenticated voice generation. Browser tests and benchmark runs use clean contexts, not personal browser sessions.

## Production benchmark checkpoint

Measured deploy `6b19cd25897b259a0f16afed`, source `51d895235ccbab1e8c7108b02a21dbcc47b4924b`, passed all 18 desktop/mobile browser cases. The first production test attempt exposed Netlify's extensionless HTML-link normalization, not an image/CSS failure; the test now accepts both valid URL forms while requiring a document navigation. The complete production suite then passed.

The independent benchmark completed 40/40 valid attempts with zero request-accounting warnings. Five attempts per profile/mode/cache group are retained. The hero was LCP in all 40. [Results](results.md) include observed regressions, initial-viewport workload differences, actual MIME and cache limitations. Fifteen Vitest checks pass, including recomputing the published medians from the raw dataset; six standalone runner checks pass.

A separate real-engine check decoded all four optimized image elements in Chromium 148.0.7778.96 and observed image/avif responses, while the controlled Chromium 159 benchmark observed image/jxl. This was not a user-agent spoof, a physical-phone test, a full browser matrix or a cross-browser speed benchmark.

Subsequent presentation changes add the recorded summary/raw download and visible image-body badges. Their live visit readings are separate from the frozen measurement deployment. The source revision and measured-deploy link remain visible so later UI changes do not silently relabel the old measurements.

## Final live presentation verification

Production deploy `6b19cfb08b93627c02afa753` is ready at the existing demo URL. All **20** desktop/mobile browser cases passed against production, including the visible byte badges, measured tables, raw JSON download/provenance, safe error/retry, native navigation, lab and JavaScript-free HTML. The Node 24 browser-test loader initially required an explicit JSON import attribute; after that harness correction the complete suite passed. Lint, TypeScript, 15 Vitest tests, six runner checks and the production build also pass.

Desktop, phone, result-table and equal-scale detail screenshots were captured from the live demo and visually inspected. The same laces/texture crop appears at equal geometry in both detail panels; this is a visual review, not a quantified quality score. Screenshots are local diagnostic artifacts under `/private/tmp/c3-final-*.png`, not committed permanent media or a completed video.

The live demo remains noindex. The complete written cookbook, recorded walkthrough, captions, transcripts, posters and account media uploads are not completed by this checkpoint. A [395-second recording storyboard](recordings/storyboard.md) is prepared; explicit approval is still required immediately before account uploads or media publication.
