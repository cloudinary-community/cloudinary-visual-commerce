import { ModeSwitch } from "@/components/mode-switch";
import { ProductImage } from "@/components/product-image";
import { DeliveryComparison } from "@/components/delivery-comparison";
import { formatBytes, getDeliveryMode, GRID_SIZES, HERO_SIZES } from "@/lib/delivery";
import { GRID_ASSETS, HERO_ASSET } from "@/lib/products";

export default async function Home({ searchParams }: { searchParams: Promise<{ mode?: string | string[] }> }) {
  const mode = getDeliveryMode((await searchParams).mode);

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Image comparison routes need document navigations, not client transitions. */}
          <a href="/" className="min-h-11 content-center text-base font-bold tracking-tight">Cloudinary <span className="font-normal text-ink-muted">/ Visual commerce</span></a>
          <a href="https://github.com/cloudinary-community/cloudinary-visual-commerce" className="min-h-11 content-center text-sm font-semibold text-brand hover:text-brand-hover">View source ↗</a>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-6 pb-16 pt-8 sm:pt-12">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow mb-3">Cookbook 03 / Image speed</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Optimize your product images for speed</h1>
            <p className="mt-3 text-base leading-7 text-ink-muted">Compare original and optimized images. The product and page layout stay the same.</p>
          </div>
          <div className="shrink-0 self-start"><ModeSwitch mode={mode} /></div>
        </div>

        <section aria-labelledby="product-title" className="grid items-start gap-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md:gap-12">
          <ProductImage key={`hero-${mode}`} asset={HERO_ASSET} mode={mode} sizes={HERO_SIZES} hero />
          <div className="py-2 md:py-5">
            <p className="eyebrow mb-3">Cloudinary sample product</p>
            <h2 id="product-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Red running sneaker</h2>
            <p className="mt-4 text-base leading-7 text-ink-muted">A closer look at one product, from the full silhouette to the laces and texture. Images come directly from Caroline’s Cloudinary demo set.</p>
            <DeliveryComparison mode={mode} />
            <p className="mt-4 text-xs leading-6 text-ink-muted">Demonstration only. No checkout, invented product claims or conversion results.</p>
            <a href="#image-views" className="button-primary mt-6">Explore image views ↓</a>
          </div>
        </section>

        <section id="image-views" aria-labelledby="views-title" className="mt-14 scroll-mt-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="eyebrow mb-2">One product, three views</p><h2 id="views-title" className="text-2xl font-semibold tracking-tight">Look at the detail.</h2></div>
            <p className="text-sm text-ink-muted">Same source assets in both modes</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {GRID_ASSETS.map((asset) => (
              <figure key={`${asset.id}-${mode}`}>
                <ProductImage asset={asset} mode={mode} sizes={GRID_SIZES} />
                <figcaption className="mt-3 text-sm">
                  <p className="font-semibold">{asset.label}</p>
                  <dl className="mt-2 space-y-2 text-xs leading-5 sm:text-sm">
                    <div className="flex flex-wrap justify-between gap-x-3">
                      <dt className="text-ink-muted">Original source size</dt>
                      <dd className="font-medium tabular-nums">{formatBytes(asset.originalBytes)}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-3">
                      <dt className="text-ink-muted">Delivered bytes ({mode})</dt>
                      <dd>Not measured yet</dd>
                    </div>
                  </dl>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-xs leading-6 text-ink-muted">Original source sizes are the same in both modes. They are not the bytes downloaded by your browser.</p>
        </section>

        <section id="benchmarks" aria-labelledby="benchmark-title" className="mt-14 rounded-2xl border border-line bg-soft p-6 sm:p-8">
          <p className="eyebrow mb-2">Evidence, not estimates</p>
          <h2 id="benchmark-title" className="text-2xl font-semibold tracking-tight">Benchmark comparison</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">The embedded benchmark will compare separate, repeated page loads in Original and Optimized modes. Measured results will appear here after the benchmark runner is verified.</p>
          <div role="status" className="mt-5 rounded-xl border border-line bg-white px-5 py-4 text-sm font-medium">No benchmark runs published yet. No performance savings claimed.</div>
          <a href="https://github.com/cloudinary-community/cloudinary-visual-commerce/tree/main/playbooks/01-rich-storefronts/evidence" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:text-brand-hover">Read the measurement plan ↗</a>
        </section>

        <section aria-labelledby="method-title" className="mt-10 max-w-3xl">
          <h2 id="method-title" className="text-lg font-semibold">What changes between modes?</h2>
          <p className="mt-3 text-sm leading-7 text-ink-muted">Original mode disables the SDK’s resizing, automatic format and automatic quality parameters. Optimized mode uses CldImage’s Cloudinary delivery and a sizes value matched to this layout. Account delivery defaults still apply; baseline settings must be verified before publishing comparisons. Switching modes performs a full page load so the next benchmark starts from a new navigation.</p>
          <a href="https://cloudinary.com/documentation/nextjs_image_optimization_tutorial" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:text-brand-hover">Cloudinary’s image optimization guide ↗</a>
        </section>
      </main>
      <footer className="border-t border-line"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-6 py-6 text-xs leading-6 text-ink-muted"><span>Cookbook 3 foundation. Benchmarks and recordings follow verification.</span><span>Public sample media hosted by Cloudinary.</span></div></footer>
    </>
  );
}
