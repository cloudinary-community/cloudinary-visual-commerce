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

Netlify configuration is prepared, not deployed or adapter-verified. After access is provided, connect [the transferred organization repository](https://github.com/cloudinary-community/cloudinary-visual-commerce) and repeat the health, image, navigation and error checks; ensure Cloudinary delivery is not double optimized. Do not treat the completed GitHub transfer as a completed deployment.
