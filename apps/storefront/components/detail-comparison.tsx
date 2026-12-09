"use client";

import { useState } from "react";
import { CldImage } from "next-cloudinary";
import { CLOUDINARY_CLOUD_NAME, GRID_ASSETS } from "@/lib/products";

export function DetailComparison() {
  const [open, setOpen] = useState(false);
  const detail = GRID_ASSETS[2];
  return <section className="mt-12" aria-labelledby="detail-title">
    <h2 id="detail-title" className="text-2xl font-semibold tracking-tight">Check the texture, not only the file size.</h2>
    <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">Inspect the same center crop at 1 image pixel per CSS pixel. Both sources are 1000 × 1000; the optimized version adds automatic format and quality, without resizing this comparison.</p>
    {!open ? <button className="button-secondary mt-4" onClick={() => setOpen(true)}>Load detail comparison</button> : <div className="mt-5 grid gap-6 sm:grid-cols-2">
      {(["original", "optimized"] as const).map((mode) => <figure key={mode}>
        <DetailImage src={detail.publicId} mode={mode} />
        <figcaption className="mt-3 text-sm font-semibold capitalize">{mode} · same crop and scale</figcaption>
      </figure>)}
    </div>}
    <p className="mt-3 text-xs leading-6 text-ink-muted">These extra files load only after you choose this comparison, outside the initial benchmark. Inspect visually; smaller files do not by themselves prove acceptable quality.</p>
  </section>;
}

function DetailImage({ src, mode }: { src: string; mode: "original" | "optimized" }) {
  const [status, setStatus] = useState("loading");
  return <div className="relative h-64 overflow-hidden rounded-xl border border-line bg-image">
    {status === "error" ? <div role="status" className="grid h-full place-content-center gap-3 p-6 text-center"><p>Image unavailable</p><button className="button-secondary" onClick={() => setStatus("loading")}>Retry detail image</button></div> : <>
      {status === "loading" ? <span className="absolute inset-0 grid place-items-center text-sm" aria-hidden="true">Loading detail…</span> : null}
      <CldImage src={src} config={{ cloud: { cloudName: CLOUDINARY_CLOUD_NAME } }} width={1000} height={1000} sizes="1000px" unoptimized={mode === "original"} loading="eager" alt={`${mode} center crop of the sneaker's laces and tongue`} className="absolute left-1/2 top-1/2 h-[1000px] w-[1000px] max-w-none -translate-x-1/2 -translate-y-1/2" onLoad={() => setStatus("ready")} onError={() => { setStatus("error"); return false; }} />
    </>}
  </div>;
}
