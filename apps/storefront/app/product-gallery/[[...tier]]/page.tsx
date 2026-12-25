import { resolveConfig } from "@cloudinary/product-gallery/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryClient } from "@/components/product-gallery/gallery-client";
import { DEFAULT_TIER, GALLERY_MAX_WIDTH, GALLERY_VERSION, TIER_NAMES, TIERS, VIDEO_TRANSCRIPT, galleryOptions, isTier, type TierName } from "@/lib/product-gallery";

// Each tier page is built ahead of time. The server re-resolves the spin tag's frame list at most once
// a minute, matching the list's own cache lifetime, so a retagged frame appears without a redeploy.
export const revalidate = 60;
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ tier: [] }, ...TIER_NAMES.map((tier) => ({ tier: [tier] }))];
}

function tierPath(tier: TierName) {
  return tier === DEFAULT_TIER ? "/product-gallery" : `/product-gallery/${tier}`;
}

export default async function ProductGalleryPage({ params }: { params: Promise<{ tier?: string[] }> }) {
  const { tier: segments } = await params;
  const tier = segments?.[0] ?? DEFAULT_TIER;
  if ((segments?.length ?? 0) > 1 || !isTier(tier)) notFound();

  // Runs on the server: merges defaults and resolves the spin tag into its 36 frames. The server HTML
  // carries only the first image, so it loads first; the client component then preloads the rest.
  const resolvedConfig = await resolveConfig({ ...galleryOptions(tier), preload: [], viewerWidthHint: GALLERY_MAX_WIDTH });
  const { label, question, views } = TIERS[tier];
  const hasVideo = (views as readonly string[]).includes("video");

  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-x-5 px-5 py-2 sm:px-8">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><span className="font-bold text-foreground">Cloudinary</span><span aria-hidden="true">/</span> Visual Commerce</Link>
          <a href="/product-gallery-html/index.html" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">Plain HTML version</a>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-5 pb-14 pt-8 sm:px-8 sm:pt-10">
        <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">How does the white panel wrap around the heel of this sneaker?</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">Zoom in on an image, then open the 360° view and turn the shoe to the heel.</p>
        <nav aria-label="Product tier (illustrative)" className="mt-6 flex flex-wrap gap-2">
          {TIER_NAMES.map((option) => (
            <Link key={option} href={tierPath(option)} aria-current={option === tier ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-accent aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
              {TIERS[option].label}
            </Link>
          ))}
        </nav>
        <p className="mt-3 text-sm text-muted-foreground"><span className="font-semibold text-foreground">{label}:</span> {question} Tiers are illustrative.</p>
        <div className="mx-auto mt-6 w-full" style={{ maxWidth: GALLERY_MAX_WIDTH }} data-gallery-tier={tier}>
          <GalleryClient key={tier} resolvedConfig={resolvedConfig} />
        </div>
        {hasVideo && (
          <p className="mx-auto mt-4 text-sm leading-6 text-muted-foreground" style={{ maxWidth: GALLERY_MAX_WIDTH }}>
            <span className="font-semibold text-foreground">Video transcript:</span> “{VIDEO_TRANSCRIPT}” The video starts muted.
          </p>
        )}
        <p className="mx-auto mt-6 text-xs text-muted-foreground" style={{ maxWidth: GALLERY_MAX_WIDTH }}>
          Cloudinary Product Gallery {GALLERY_VERSION}, rendered on the server and hydrated in the browser. Red sneaker media: public demo assets.
        </p>
      </main>
    </>
  );
}
