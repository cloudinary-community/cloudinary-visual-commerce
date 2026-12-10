# Cloudinary Visual Commerce

Build product pages that show shoppers the detail they need without downloading more media than the layout calls for.

Start with [Optimize your product images for speed](playbooks/01-rich-storefronts/cookbooks/03-image-speed.md). Compare the same product and layout with [original delivery](https://cloudinary-visual-commerce.netlify.app/original) and [optimized delivery](https://cloudinary-visual-commerce.netlify.app/optimized). Inspect the actual file size, selected width and response format, then check the same detail crop at equal scale.

In repeated tests with a throttled phone profile and a cold browser cache, median Largest Contentful Paint went from **2.69 s to 1.20 s**, and selected image payloads went from **242.8 to 95.4 KiB**. Desktop and warm-cache paint times did not improve in these tests. See the [full results](playbooks/01-rich-storefronts/evidence/cookbook-03/results.md) and [reproduction steps](playbooks/01-rich-storefronts/evidence/cookbook-03/benchmark-method.md).

## Run the storefront

Use Node.js 24. From the repository root:

```bash
npx pnpm@10.34.5 install --frozen-lockfile
npx pnpm@10.34.5 dev
```

Open http://127.0.0.1:3000. The example uses [Cloudinary sample images](media-credits.md) and needs no API credentials.

## Explore the examples

- [Storefront setup and source map](apps/storefront/README.md): prioritized hero, responsive grid and measurements.
- [Image delivery lab](https://cloudinary-visual-commerce.netlify.app/lab): change one setting at a time and inspect what the browser loads.
- [Plain HTML example](apps/storefront/public/image-speed-html/README.md): use the same delivery techniques without Next.js.
- [Product media playbook](playbooks/01-rich-storefronts/README.md): choose the right media for the shopper's question.
