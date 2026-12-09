"use client";

import { useRef, useState } from "react";
import { CldImage, getCldImageUrl } from "next-cloudinary";

import { GRID_SIZES } from "@/lib/delivery";
import { CLOUDINARY_CLOUD_NAME, GRID_ASSETS, HERO_ASSET, type ProductAsset } from "@/lib/products";
import type { LabScenario, LabState } from "./scenarios";

const LAB_HERO_SIZES = "(min-width: 624px) 576px, calc(100vw - 48px)";

function ImageReadout({ image }: { image: HTMLImageElement | null }) {
  if (!image) return <p className="mt-3 text-xs text-ink-muted">Waiting for the image to load…</p>;
  const candidate = image.currentSrc.match(/(?:,|\/)w_(\d+)/)?.[1];
  return (
    <dl className="mt-3 space-y-2 text-xs leading-5 text-ink-muted" data-lab-readout>
      <div><dt className="inline font-semibold">Rendered width: </dt><dd className="inline">{Math.round(image.getBoundingClientRect().width)} CSS px · DPR {window.devicePixelRatio}</dd></div>
      <div><dt className="inline font-semibold">Selected URL width: </dt><dd className="inline">{candidate ? `${candidate} px` : "No width parameter"}</dd></div>
      <div><dt className="font-semibold">Current source</dt><dd className="break-all">{image.currentSrc}</dd></div>
    </dl>
  );
}

function LabImage({ asset, scenario, state }: { asset: ProductAsset; scenario: LabScenario; state: LabState }) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState(false);
  const reference = useRef<HTMLImageElement | null>(null);
  const broken = state === "broken";
  const grid = scenario.id === "grid-sizes" || scenario.id === "missing-sizes";
  const sizes = grid ? (broken ? (scenario.id === "missing-sizes" ? undefined : "100vw") : GRID_SIZES) : LAB_HERO_SIZES;
  const unreserved = scenario.id === "reserved-space";
  const imageUrl = unreserved ? getCldImageUrl({ src: asset.publicId, width: 1200, crop: "limit" }, { cloud: { cloudName: CLOUDINARY_CLOUD_NAME } }) : undefined;

  return (
    <figure className={grid ? "min-w-0" : "mx-auto w-full max-w-xl"}>
      <div className={`${unreserved && broken ? "" : "relative aspect-square"} overflow-hidden rounded-2xl bg-image`} data-lab-frame data-reserved={unreserved && broken ? "false" : "true"}>
        {error ? <p role="status" className="p-6 text-sm">Image unavailable. Reload to try again; no substitute is shown.</p> : unreserved ? (
          // A raw img is intentional: this case demonstrates missing layout reservation outside Next Image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={asset.alt} loading="eager" fetchPriority="high" className={broken ? "block h-auto w-full" : "absolute inset-0 size-full object-contain"} onLoad={(event) => setImage(event.currentTarget)} onError={() => setError(true)} data-lab-image />
        ) : (
          <CldImage
            ref={reference}
            src={asset.publicId}
            config={{ cloud: { cloudName: CLOUDINARY_CLOUD_NAME } }}
            alt={asset.alt}
            fill
            sizes={sizes}
            quality={scenario.id === "overcompression" && broken ? 5 : "auto"}
            loading={scenario.id === "lazy-hero" && broken ? "lazy" : "eager"}
            fetchPriority={scenario.id === "lazy-hero" && broken ? "auto" : "high"}
            className="object-contain"
            onLoad={(event) => setImage(event.currentTarget)}
            onError={() => { setError(true); return false; }}
            data-lab-image
          />
        )}
      </div>
      {unreserved ? <p className="mt-3 rounded-lg border border-line bg-soft p-3 text-sm font-medium" data-layout-marker>Watch this marker while the image loads.</p> : null}
      <figcaption><p className="mt-3 text-sm font-semibold">{asset.label}</p><ImageReadout image={image} /></figcaption>
    </figure>
  );
}

export function LabImages({ scenario, state }: { scenario: LabScenario; state: LabState }) {
  const grid = scenario.id === "grid-sizes" || scenario.id === "missing-sizes";
  const selectedAssets = grid ? GRID_ASSETS : [scenario.id === "overcompression" ? GRID_ASSETS[2] : HERO_ASSET];
  return <div className={grid ? "grid gap-6 sm:grid-cols-3" : ""}>{selectedAssets.map((asset) => <LabImage key={`${scenario.id}-${state}-${asset.id}`} asset={asset} scenario={scenario} state={state} />)}</div>;
}
