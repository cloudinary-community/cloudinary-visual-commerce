"use client";

import { useState } from "react";
import { CldImage } from "next-cloudinary";

import { CLOUDINARY_CLOUD_NAME, type ProductAsset } from "@/lib/products";
import type { DeliveryMode } from "@/lib/delivery";
import { formatBodySize } from "@/lib/performance";

type ProductImageProps = {
  asset: ProductAsset;
  mode: DeliveryMode;
  sizes: string;
  hero?: boolean;
};

export function ProductImage({ asset, mode, sizes, hero = false }: ProductImageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [bodyBytes, setBodyBytes] = useState<number | null>(null);

  return (
    <div className="relative aspect-square overflow-hidden rounded-2xl bg-image" data-image-state={status}>
      {status === "loading" ? (
        <span className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-ink-muted" aria-hidden="true">
          Loading image…
        </span>
      ) : null}
      {status === "error" ? (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="text-base font-semibold text-ink">Image unavailable</span>
          <p className="max-w-xs text-sm leading-6 text-ink-muted">
            This Cloudinary image could not be loaded. No replacement has been substituted.
          </p>
          <button type="button" onClick={() => setStatus("loading")} className="button-secondary">
            Retry image
          </button>
        </div>
      ) : (
        <CldImage
          src={asset.publicId}
          config={{ cloud: { cloudName: CLOUDINARY_CLOUD_NAME } }}
          alt={asset.alt}
          fill
          sizes={sizes}
          unoptimized={mode === "original"}
          loading={hero ? "eager" : "lazy"}
          fetchPriority={hero ? "high" : "auto"}
          className="object-contain"
          onLoad={(event) => {
            const entries = performance.getEntriesByName(event.currentTarget.currentSrc, "resource") as PerformanceResourceTiming[];
            setBodyBytes(entries.find((entry) => entry.encodedBodySize > 0)?.encodedBodySize ?? null);
            setStatus("ready");
          }}
          onError={() => {
            setStatus("error");
            // This UI owns retries; stop the SDK's processing-image polling.
            return false;
          }}
          data-product-image={asset.id}
          data-hero-image={hero ? "true" : undefined}
        />
      )}
      {status === "ready" ? <span className="pointer-events-none absolute bottom-3 left-3 right-3 w-fit max-w-[calc(100%_-_24px)] rounded-lg border border-line bg-white/95 px-3 py-2 text-xs font-medium tabular-nums" data-image-body-size>Encoded body: {formatBodySize(bodyBytes)}</span> : null}
    </div>
  );
}
