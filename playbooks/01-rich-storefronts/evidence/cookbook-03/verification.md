# Verify the image delivery example

The browser suite checks both delivery modes, the isolated failure examples and the static HTML alternative on desktop and emulated phone viewports. It verifies real decoded Cloudinary images, not only URL strings.

## Run the checks

Use Node.js 24 and pnpm 10.34.5 from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @visual-commerce/storefront exec playwright install chromium
pnpm test:e2e
pnpm --filter @visual-commerce/storefront test:benchmark
```

To check the deployed app instead of starting the local server:

```bash
STOREFRONT_BASE_URL=https://cloudinary-visual-commerce.netlify.app pnpm test:e2e
```

## What to verify

- **Compare like for like.** Both modes use the same product and layout. Switching modes loads a new document. The hero is eager and high priority in both modes, supporting images are lazy, and the layout reserves space for each image.
- **Inspect the actual delivery.** Optimized mode requests Cloudinary `c_limit`, `f_auto` and `q_auto` URLs selected from `srcset`; Original sends no SDK resizing or format/quality transformations. Neither path uses the Next.js or Netlify image optimizer.
- **Check accessibility and recovery.** The mode switch works with the keyboard, the phone layout does not overflow, and unavailable images show an error and retry action without a substitute.
- **Keep measurements separate.** The live panel reports the current visit. The recorded results link to raw evidence; a unit test recomputes the medians from that dataset. The on-demand detail crop isn't counted in initial-viewport benchmark samples.
- **Try without Next.js.** The HTML alternative still loads, switches modes and selects responsive Cloudinary URLs with JavaScript disabled.

See [benchmark results](results.md) and the [reproduction method](benchmark-method.md) for the performance tests.
