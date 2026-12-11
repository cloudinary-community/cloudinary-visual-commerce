# Visual Commerce storefront demos

See how image and video delivery choices change what shoppers download on a product page.

## Product video on demand

After starting the storefront, open [Product video](http://127.0.0.1:3000/product-video) and compare **Play on click** with **Eager player**. Both use the same electric-car clip and poster. In **Load when visible**, scrolling loads the player without playing the clip. **Adaptive streaming** uses HLS (HTTP Live Streaming) to choose from multiple renditions rather than selecting a single MP4 by width.

- [Product video page](app/product-video): the comparison modes and customer-facing layout.
- [LazyProductVideo](components/lazy-product-video.tsx): a fixed-size stage, captions and the before-and-after request panel.
- [Cloudinary player setup](public/product-video/delivery.js): the pinned Video Player 4.1.7 CDN URLs, poster, lazy loading, and delivery options. The lightweight CDN entry loads the adaptive streaming module on demand. [Cloudinary Video Player documentation](https://cloudinary.com/documentation/video_player_how_to_embed) explains the setup.
- [Plain HTML example](public/product-video-html/index.html): uses the same player and measurements without Next.js. Serve `apps/storefront/public` from an HTTP server, then open `/product-video-html/index.html`.

For a cold-load comparison, open Chrome DevTools **Network**, enable **Disable cache**, and reload. Filter for `electric_car_video`, note the poster request, then press Play. Filter for `cloudinary-video-player` to compare the script downloads. The page reports completed transfers, not every request in progress, and does not use these readings to predict conversion or page speed.

## Product image delivery

Compare Cloudinary image delivery on a product page with a hero and a three-view grid. Both modes use the same product, image layout and loading priorities so you can see what resizing, format and quality change.

| Open | What to try |
| --- | --- |
| [Original](https://cloudinary-visual-commerce.netlify.app/original) | See the public Cloudinary delivery baseline without SDK resize, format or quality parameters. |
| [Optimized](https://cloudinary-visual-commerce.netlify.app/optimized) | See the files selected from responsive candidates with automatic format and quality. |
| [Image delivery lab](https://cloudinary-visual-commerce.netlify.app/lab) | Compare one broken and fixed setting at a time. |
| [Plain HTML](https://cloudinary-visual-commerce.netlify.app/image-speed-html/index.html) | Run the comparison without Next.js or client-side JavaScript. |

## Run locally

Use Node.js 24 and pnpm 10.34.5. From the repository root:

```bash
npx pnpm@10.34.5 install --frozen-lockfile
npx pnpm@10.34.5 dev
```

Open http://127.0.0.1:3000. The lockfile pins Next.js 16.5.1 and `next-cloudinary` 7.1.1. Try the [sample images](../../media-credits.md) without credentials. To adapt the example, set the public cloud name, public IDs and matching source information in [products.ts](lib/products.ts). Review source dimensions before changing the responsive candidates in [next.config.ts](next.config.ts).

## Follow the code

- [ProductHero](components/product-hero.tsx) sets the hero `sizes`. The [shared image component](components/product-image.tsx) keeps the hero eager and high priority in both modes.
- [ResponsiveProductImage](components/responsive-product-image.tsx) uses grid-specific `sizes` and lazy loading. The square frame reserves space before delivery.
- [Delivery settings](lib/delivery.ts) describe the rendered widths. `CldImage` generates responsive `srcset` URLs capped at the source width. Optimized requests go directly to Cloudinary with `c_limit`, `f_auto` and `q_auto`.
- [Live measurements](components/live-measurements.tsx) report the selected file, rendered width, request start, encoded size and response format when exposed. The [detail comparison](components/detail-comparison.tsx) shows the same crop at equal scale and loads only when requested.

Use **Original** and **Optimized** to start separate document navigations. The browser may reuse cached responses. A source-size label describes the baseline asset; compare the live encoded sizes for the actual selected files. The baseline URLs still follow the Cloudinary product environment's delivery defaults.

## Measure and verify

Open **Benchmark comparison** for live readings and the [recorded results](../../playbooks/01-rich-storefronts/evidence/cookbook-03/results.md). The [measurement method](../../playbooks/01-rich-storefronts/evidence/cookbook-03/benchmark-method.md) covers controlled profiles, repetition, cache state and raw evidence. Build and start the production app in one terminal:

```bash
pnpm build
pnpm --filter @visual-commerce/storefront start --port 3100
```

Run the benchmark in another terminal:

```bash
pnpm --filter @visual-commerce/storefront exec playwright install chromium
pnpm --filter @visual-commerce/storefront benchmark --url http://127.0.0.1:3100 --runs 5 --output /tmp/image-speed-results.json
```

Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm test:e2e` from the repository root. See the [checks and expected behavior](../../playbooks/01-rich-storefronts/evidence/cookbook-03/verification.md).

## References

- [Cloudinary Next.js image optimization](https://cloudinary.com/documentation/nextjs_image_optimization_tutorial)
- [CldImage configuration](https://next.cloudinary.dev/cldimage/configuration)
- [Cloudinary responsive HTML](https://cloudinary.com/documentation/responsive_html)
- [Chrome LCP request discovery](https://developer.chrome.com/docs/performance/insights/lcp-discovery)
