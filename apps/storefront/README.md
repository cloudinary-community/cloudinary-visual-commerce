# Storefront demo

**Status:** Cookbook 3 includes passive visit measurements/export, image-body size badges, a deferred detail comparison, five isolated failure/fix examples and runnable plain HTML. The controlled production benchmark completed all 40 attempts; [results and limitations](../../playbooks/01-rich-storefronts/evidence/cookbook-03/results.md) include slower warm-cache/desktop findings, not only the improved cold-phone sample. Each Netlify presentation deploy is verified separately. Recordings remain pending.

## Stack

Installed and locally verified: Next.js 16.5.1, React 19.3.1, next-cloudinary 7.1.1, TypeScript 5.9.3 and Tailwind CSS 4.3.5. The generated pnpm lockfile records resolved versions. Use Node 24 and pnpm 10.34.5, not the installed global pnpm 7.

From the repository root:

```bash
npx pnpm@10.34.5 install --frozen-lockfile
npx pnpm@10.34.5 dev
```

Visit http://127.0.0.1:3000. Compare `/original` and `/optimized`. Both are prerendered documents using the same component and layout. Native links start full navigations, not prefetched client transitions. Older `/?mode=original` and `/?mode=optimized` links redirect to these routes. No API keys, secrets, uploads or account configuration are required; the public demo cloud is fixed with its matching product IDs in `lib/products.ts`.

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

Original mode uses `CldImage unoptimized`; it is a public URL without SDK resize/format/quality transformations, not a claim about the uploaded file or account delivery defaults. Optimized mode uses automatic format/quality and layout-matched responsive sources directly from Cloudinary, not a second image-optimization pass. `ProductHero` is eager/high priority; `ResponsiveProductImage` keeps supporting images lazy. Both reserve space and use `object-contain`.

The settings table highlights the selected mode with text and color. The passive panel reads LCP, hero request timing, encoded body sizes, transfer sizes, selected URLs, rendered widths and browser-exposed Content-Type. Missing or redacted sizes are unavailable, never zero-byte savings. One visit is not a controlled benchmark; its export is separate from repeated-run evidence. Per-image rows are not summed, because a reused URL can appear in more than one image element.

All three source images were decoded as 1000 × 1000 pixels. Responsive candidates stop at 1000px because `c_limit` does not upscale. The on-demand center-crop comparison keeps scale and position equal and loads only after interaction, outside the initial benchmark workload.

Additional routes:

- `/lab`: five real broken/fixed experiments for grid sizes, missing sizes, lazy hero, over-compression and unreserved space. Four other risks have explicit manual DevTools checks, not simulated measured results.
- `/image-speed-html/index.html` and `/image-speed-html/original.html`: working HTML/CSS examples with no JavaScript or framework dependency. Their timings are not interchangeable with Next.js benchmark results.

Run the repeatable lab test against a production build in separate terminals:

```bash
pnpm --filter @visual-commerce/storefront start --port 3100
```

```bash
pnpm --filter @visual-commerce/storefront benchmark --url http://127.0.0.1:3100 --runs 5 --output /tmp/cookbook-03-lab.json
pnpm --filter @visual-commerce/storefront test:benchmark
```

See the [method and limitations](../../playbooks/01-rich-storefronts/evidence/cookbook-03/benchmark-method.md). The runner retains every attempt, actual MIME, browser-cache flags and unique request-ID accounting. Results include five runs per mode/device/cache group, not a single fast screenshot.

The implementation uses the [Cloudinary skills pack](https://github.com/cloudinary-devs/skills): `cloudinary-next`, `cloudinary-transformations` and `cloudinary-docs`. They guide documented props, responsive delivery and official-reference checks. No account-management MCP operation was needed for these public assets. See the [AI workflow evidence](../../playbooks/01-rich-storefronts/evidence/cookbook-03/ai-workflow.md).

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

The first deployment is live at https://cloudinary-visual-commerce.netlify.app in Cloudinary Corporate Marketing (`corp-marketing`). The deployed Next.js adapter is 5.16.11, selected automatically rather than pinned. The health route, both modes, direct Cloudinary images, static assets, errors/retry and mobile layout are verified. Keep the preview `noindex` until publication is approved.

The local package is linked to the existing Netlify project. With Node 24, pnpm 10.34.5 and an authenticated current CLI, deploy from the repository root:

```bash
netlify deploy --prod --context production --filter @visual-commerce/storefront
```

Use the complete build-and-deploy lifecycle. The adapter temporarily changes the static-output layout during deployment; a separate `netlify build` followed by an unqualified `netlify deploy --no-build` can publish raw `.next` paths and break CSS/JavaScript. A successful HTTP response or `ready` status alone does not prove a working page. Do not enable verbose diagnostics or paste raw CLI failure dumps, which may contain authenticated request headers. Keep login files and `.netlify` state out of Git.

Repeat the browser suite against production without starting a local server:

```bash
STOREFRONT_BASE_URL=https://cloudinary-visual-commerce.netlify.app pnpm test:e2e
```

This was a manual CLI deployment, not a Git-connected build. To deploy on every push, connect the existing project to `cloudinary-community/cloudinary-visual-commerce` through Netlify's GitHub authorization flow (or run `netlify init --filter @visual-commerce/storefront` in your own terminal). Apply the package/base settings above; do not create a second project. Subsequent pushes to the production branch will replace manual production deploys once continuous deployment is connected.

Netlify CLI 27.25.0 is installed globally. Its setup installed project-local skills and Codex MCP configuration; these generated agent settings are ignored, and the MCP server loads on the next trusted Codex session. They are not runtime dependencies and no Cloudinary secret was added.

The canonical repository is [cloudinary-community/cloudinary-visual-commerce](https://github.com/cloudinary-community/cloudinary-visual-commerce). Ownership was transferred from `musebe` on December 9, 2026, with history and public visibility preserved; Eugene retains push access. The local Git origin has been updated. Preserve source, media attribution, lockfile, test instructions and evidence in this repository.

## Official implementation references

- https://cloudinary.com/documentation/nextjs_image_optimization_tutorial
- https://cloudinary.com/documentation/image_optimization
- https://cloudinary.com/documentation/responsive_html
- https://next.cloudinary.dev/cldimage/configuration
- https://nextjs.org/docs/app/api-reference/components/image

[First playbook](../../playbooks/01-rich-storefronts/README.md)
