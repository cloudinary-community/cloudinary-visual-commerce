# Cookbook 3: Optimize your product images for speed with Cloudinary

Give shoppers a clear first view of the product without making them download images larger than their screen needs. This example compares the same product and layout before and after responsive delivery, automatic format and automatic quality.

[Try the comparison](https://cloudinary-visual-commerce.netlify.app/) · [Run the source locally](../../../apps/storefront/README.md) · [Read the benchmark results](../evidence/cookbook-03/results.md)

## What you need

The demo uses Node.js 24, pnpm 10.34.5, Next.js 16.5.1 and `next-cloudinary` 7.1.1. Use the [Cloudinary sample images](../../../media-credits.md) to run it without credentials. To adapt it, use your own Cloudinary cloud name and uploaded product images. Use Chrome DevTools Network and Performance to inspect requests and paint timing on a throttled phone profile.

## Build the product image comparison

1. **Prioritize the hero.** Render it in the initial document. [`ProductHero`](../../../apps/storefront/components/product-hero.tsx) uses the [shared `CldImage` wrapper](../../../apps/storefront/components/product-image.tsx) with `loading="eager"` and `fetchPriority="high"`. This keeps the hero discoverable and prioritized without the deprecated Next.js 16 `priority` prop. Reserve its space before the download starts.
2. **Deliver the right format and quality.** Use CldImage's `f_auto` and `q_auto` defaults in Optimized mode. Inspect the actual response `Content-Type`; it can differ by browser. Original mode disables SDK transformations, but the URLs still follow the Cloudinary environment's delivery defaults.
3. **Match widths to the layout.** [`ResponsiveProductImage`](../../../apps/storefront/components/responsive-product-image.tsx) describes each grid slot with `sizes`. The browser selects a `c_limit` candidate from `srcset` based on layout and pixel density. Supporting images load lazily. Both variants request images directly from Cloudinary without a second optimizer.

## Measure the difference

Switch between **Original** and **Optimized**. Compare actual delivered bytes, the response format, and the selected URL and width. Use **Inspect selected files and LCP breakdown** to see the request start and Largest Contentful Paint (LCP) phases for the current visit. Then load the on-demand detail comparison to check the same portion of the shoe at equal scale.

For a repeatable comparison, use the [benchmark method](../evidence/cookbook-03/benchmark-method.md). In 40 controlled attempts, the cold-phone median LCP dropped from 2.69 to 1.20 s, and selected image payloads dropped from 242.8 to 95.4 KiB. The hero request did not start earlier; the file loaded sooner. Desktop and warm-cache LCP did not improve in this sample. These are [lab results](../evidence/cookbook-03/results.md), not field Core Web Vitals or a conversion measurement.

## Break it and fix it

In the [image delivery lab](https://cloudinary-visual-commerce.netlify.app/lab), try a lazy hero, missing or mismatched grid sizes, a very low quality setting, and an image without reserved space. Inspect the symptom, switch to **Fixed**, and retest. In your own page, also look for competing carousel or video requests, a second optimizer, and differences in format between browsers. A fast desktop run can hide a slow phone experience.

## Use plain HTML

Open the [working HTML/CSS comparison](https://cloudinary-visual-commerce.netlify.app/image-speed-html/index.html). It uses direct Cloudinary `c_limit`, `f_auto` and `q_auto` URLs, `srcset`, layout-matched `sizes`, explicit dimensions and a high-priority non-lazy hero. The example works with JavaScript disabled. Adapt the markup to your storefront template, and measure that version separately.

## Next steps

Save the Original run as your [product page baseline](../article.md). Repeat the same test conditions after template changes and during the monthly review. When adding product video, [load the player on demand](https://cloudinary.com/documentation/video_player_how_to_embed).

## References

- [Cloudinary: Lazy-load images with Next.js](https://cloudinary.com/documentation/nextjs_lazy_loading_tutorial)
- [Chrome: LCP request discovery](https://developer.chrome.com/docs/performance/insights/lcp-discovery) and [image priority](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/optimize-image-priority)
- [Cloudinary Next.js SDK](https://cloudinary.com/documentation/nextjs_integration), [Next.js image optimization tutorial](https://cloudinary.com/documentation/nextjs_image_optimization_tutorial) and [CldImage configuration](https://next.cloudinary.dev/cldimage/configuration)
- [Next.js Image prop reference](https://nextjs.org/docs/app/api-reference/components/image#priority)
- [Cloudinary: Automatic format and quality](https://cloudinary.com/documentation/image_optimization) and [responsive HTML](https://cloudinary.com/documentation/responsive_html)
- [Cloudinary: Image optimization tips (video)](https://cloudinary.com/documentation/optimization_tips_tutorial)
