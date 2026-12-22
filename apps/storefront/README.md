# Visual Commerce storefront demos

See how image and video delivery choices change what shoppers download on a product page.

## Product video on demand

After starting the storefront, open [Product video](http://127.0.0.1:3000/product-video). Every test uses the same four-second turn of the red sneaker, the same poster image and Cloudinary Video Player 4.1.7, loaded directly from its CDN.

| Route | What changes |
| --- | --- |
| [Play on click](http://127.0.0.1:3000/product-video) | `lazy: true`. The poster and the small `player.min.js` entry load first. The rest of the player and the video wait for Play. |
| [Eager player](http://127.0.0.1:3000/product-video/original) | `lazy: false`. Same entry, poster and delivery, but the full player loads on arrival. The video still waits for Play. |
| [Load when visible](http://127.0.0.1:3000/product-video/scroll) | `lazy: { loadOnScroll: true }`. The full player loads as the video scrolls into view. A `HEAD` format check can follow; the video `GET` waits for Play. |
| [Adaptive streaming](http://127.0.0.1:3000/product-video/adaptive) | `sourceTypes: ["hls"]` with `breakpoints: false`, playing a 33-second detail tour of the same sneaker (`LONG_VIDEO` in [delivery.js](public/product-video/delivery.js)). The player requests an `sp_auto` manifest and 4-second segments after Play. |
| [Autoplay video](http://127.0.0.1:3000/product-video/autoplay) | The eager player with muted autoplay. Reduced motion turns it off, and a blocked autoplay keeps the poster and Play. |
| [Oversized poster](http://127.0.0.1:3000/product-video/large-poster) | The poster is always the 1,280 px source instead of a width chosen from `srcset`. |

- [LazyProductVideo](components/lazy-product-video.tsx): a Next.js client component. It renders the poster with responsive candidates in a reserved 16:9 stage, then mounts the player in an effect and disposes of it on unmount.
- [Player setup](public/product-video/delivery.js) and [mount](public/product-video/player.js): the pinned CDN URLs, poster, captions, loading and delivery options. Progressive delivery uses `breakpoints: true` and `maxDpr: 2`, with `sourceTypes` unset so the player requests `f_auto:video`.
- [Plain HTML](public/product-video-html/index.html): the same player and request panel without Next.js, with click, scroll and adaptive paths. [click.html](public/product-video-html/click.html), [scroll.html](public/product-video-html/scroll.html) and [adaptive.html](public/product-video-html/adaptive.html) are the minimal copy-paste versions. Don’t set `aspectRatio` with HLS: it adds `ar_16:9` to the stream URL, which `sp_auto` rejects. Serve `apps/storefront/public` over HTTP to try them.

For a cold-load comparison, open Chrome DevTools **Network**, turn on **Disable cache** and reload. Filter for `sneaker-review-edit` to see the poster, then press Play and read the response **Content-Type** of the `f_auto:video` request. Filter for `cloudinary-video-player` to compare player files. The page reports completed transfers only and doesn’t predict conversion.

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
