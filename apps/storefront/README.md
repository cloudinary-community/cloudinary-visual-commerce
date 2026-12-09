# Storefront demo

**Status:** Checkpoint 1 verified locally. Lint, TypeScript, eight unit tests, the production build and six desktop/mobile browser checks pass. No benchmark savings, videos or deployed demo are claimed.

## Stack

Installed and locally verified: Next.js 16.5.1, React 19.3.1, next-cloudinary 7.1.1, TypeScript 5.9.3 and Tailwind CSS 4.3.5. The generated pnpm lockfile records resolved versions. Use Node 24 and pnpm 10.34.5, not the installed global pnpm 7.

From the repository root:

```bash
npx pnpm@10.34.5 install --frozen-lockfile
npx pnpm@10.34.5 dev
```

Visit http://127.0.0.1:3000. Compare `/?mode=original` and `/?mode=optimized`. The mode links are full navigations with the same product/layout, not prefetched client-side comparisons. No API keys, secrets, uploads or account configuration are required; the public demo cloud is intentionally fixed with its matching product IDs in `lib/products.ts`.

## Build order

1. Cookbook 3: product hero and three-view grid using Caroline's red sneaker, Original/Optimized modes and safe error states. Verify this foundation before moving on.
2. Cookbook 3 evidence: embedded benchmarks, repeatable runner, controlled failures, standalone HTML and recordings.
3. Cookbook 4: product video on demand, with MP4 and adaptive streams kept separate.
4. Cookbook 2: server-side image-to-video, human review and saved playback.
5. Cookbook 5: approved-media publishing through Shopify.
6. Cookbook 1 last: Gallery images/video/zoom/spin, with 3D optional after Caroline's releases.

One application will support the first playbook's five cookbooks. Keep each feature's code identifiable and give readers an exact route and command for its example.

## Evidence

Use controlled inputs and record browser, device, viewport, network and cache conditions. Preserve failures alongside successful runs. Demo measurements describe delivery behavior; customer conversion results come from separately cited case studies.

The page contains a benchmark section but no results yet. Original mode uses `CldImage unoptimized`; account default optimizations must still be verified before calling a delivery untouched. Optimized mode uses automatic format/quality and layout-matched responsive sources directly from Cloudinary, not a second Next image-optimization pass. Both modes reserve image space and use `object-contain`; the hero is eager/high priority and supporting images are lazy.

The side-by-side table compares delivery settings, not measured outcomes, and highlights the selected mode with text as well as color. Each view separately labels its fixed original source size and its selected-mode delivered bytes. The latter remains `Not measured yet` until real measurement is implemented. No second image set or background measurement fetch is loaded for this comparison.

Tailwind tokens use Cloudinary's observed website blue `#3F5FFF`, hover blue `#2640C2`, navy `#0C163B` and white. Supporting neutral colors are local choices. The password-protected brand manual has not been obtained, and no logo has been recreated. Source: https://cloudinary.com/wp-content/themes/cld-2021/assets/2022/css/global.css?ver=1.0.1

## Validation

From the root with pnpm 10.34.5: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Run `pnpm exec playwright install chromium` inside this app, then the root `pnpm test:e2e` after building. The passing desktop/mobile browser tests cover real media in both modes, document navigation, transformation URLs, direct delivery, overflow, reserved image space, keyboard activation, errors and manual retry recovery. See the [verification record](../../playbooks/01-rich-storefronts/evidence/cookbook-03/verification.md).

The earlier dependency-approval limit was resolved when Eugene installed the packages. A sandbox-only worker-port restriction required permission for the default Turbopack build; that production build then passed. No package downgrade or bundler change was needed. The source uses system fonts to avoid a font-download dependency.

The unfinished demo is intentionally `noindex`; revisit indexability for publication. Tutorial videos must stay off measured product routes. Store scene scripts, captions and source-commit references in Git; large raw videos stay outside ordinary Git history.

## Deployment and handoff

Target Netlify for hosting. The site-level `netlify.toml` follows Netlify's [monorepo setup](https://docs.netlify.com/build/configure-builds/monorepos/) and [Next.js adapter guidance](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/).

When connecting the Git repository in Netlify:

- Select `apps/storefront` as the package directory in the UI. Leave the base directory unset, so installation/builds use the repository root and shared lockfile.
- Build command: `pnpm --filter @visual-commerce/storefront build`.
- Publish directory relative to the repository root: `apps/storefront/.next`.
- Node 24 is specified in the config; the root `packageManager` pins pnpm 10.34.5. Keep build-time devDependencies available.
- Let Netlify supply its current OpenNext adapter automatically; no pinned adapter or static-export workaround is configured. No Cloudinary API secret is needed for this public-image checkpoint.
- Check `/`, both mode URLs, `/api/health`, images, responsive layout and error behavior on the deployed site. Confirm image requests still go directly to Cloudinary rather than a Next/Netlify optimization proxy before collecting publication benchmarks.

The local production build passes; the hosted Netlify build/adapter and deployment remain pending. Keep the preview `noindex` until publication is approved.

The canonical repository is [cloudinary-community/cloudinary-visual-commerce](https://github.com/cloudinary-community/cloudinary-visual-commerce). Ownership was transferred from `musebe` on December 9, 2026, with history and public visibility preserved; Eugene retains push access. The local Git origin has been updated. Preserve source, media attribution, lockfile, test instructions and evidence in this repository. Connect Netlify to this organization repository only after access is provided; no deployment has occurred.

## Official implementation references

- https://cloudinary.com/documentation/nextjs_image_optimization_tutorial
- https://cloudinary.com/documentation/image_optimization
- https://cloudinary.com/documentation/responsive_html
- https://next.cloudinary.dev/cldimage/configuration
- https://nextjs.org/docs/app/api-reference/components/image

[First playbook](../../playbooks/01-rich-storefronts/README.md)
