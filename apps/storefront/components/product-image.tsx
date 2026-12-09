"use client";

import { useState } from "react";
import { CldImage } from "next-cloudinary";

import { CLOUDINARY_CLOUD_NAME, type ProductAsset } from "@/lib/products";
import type { DeliveryMode } from "@/lib/delivery";

type ProductImageProps = {
  asset: ProductAsset;
  mode: DeliveryMode;
  sizes: string;
  hero?: boolean;
};

export function ProductImage({ asset, mode, sizes, hero = false }: ProductImageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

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
          onLoad={() => setStatus("ready")}
          onError={() => {
            setStatus("error");
            // This UI owns retries; stop the SDK's processing-image polling.
            return false;
          }}
          data-product-image={asset.id}
          data-hero-image={hero ? "true" : undefined}
        />
      )}
    </div>
  );
}
