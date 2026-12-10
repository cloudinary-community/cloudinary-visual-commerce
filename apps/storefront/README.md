# Product image delivery demo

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
