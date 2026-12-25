import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_OPTIONS, DEFAULT_TIER, GALLERY_MAX_WIDTH, GALLERY_SCRIPT, MODEL_FALLBACK, TIERS, VIEWS, galleryOptions } from "../../lib/product-gallery";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../../public/product-gallery-html/index.html");
const starter = read("../../public/product-gallery-html/starter.html");
const measure = read("../../public/product-gallery-html/measure.html");
const lab = read("../../public/product-gallery-html/lab/index.html");
const layout = read("../../app/product-gallery/layout.tsx");
const firstImageUrl = (w: number) => `https://res.cloudinary.com/demo/image/upload/b_rgb:FFFFFF,c_pad,f_auto,h_${w},q_auto,w_${w}/c_pad,h_${w},w_${w}/v1/${VIEWS.threeQuarter.publicId}?pgw=1`;

describe("one sneaker, one config", () => {
  it("pins the same gallery build on every HTML page", () => {
    for (const page of [html, starter, measure]) expect(page).toContain(`src="${GALLERY_SCRIPT}"`);
    expect(lab).toContain(GALLERY_SCRIPT);
  });

  it("uses the same public IDs and alt text in the HTML example as in the Next.js config", () => {
    for (const view of Object.values(VIEWS)) {
      if ("publicId" in view) expect(html).toContain(view.publicId.replace("docs/pgw_blog/red_sneaker/", ""));
      if ("altText" in view) expect(html).toContain(view.altText);
      if ("tag" in view) expect(html).toContain(`tag: "${view.tag}"`);
    }
    expect(html).toContain(MODEL_FALLBACK.altText);
  });

  it("defines the same tiers, views and zoom setting in both builds", () => {
    for (const [name, tier] of Object.entries(TIERS)) {
      const line = html.split("\n").find((l) => l.trim().startsWith(`${name}: { label: "${tier.label}"`));
      expect(line, name).toBeDefined();
      expect(line).toContain(`views: [${tier.views.map((v) => `"${v}"`).join(", ")}]`);
      expect(line).toContain(`zoom: ${tier.zoom}`);
    }
    expect(html).toContain(`const DEFAULT_TIER = "${DEFAULT_TIER}"`);
  });

  it("builds each tier's assets in tier order", () => {
    for (const [name, tier] of Object.entries(TIERS)) {
      const options = galleryOptions(name as keyof typeof TIERS);
      expect(options.mediaAssets).toEqual(tier.views.map((v) => VIEWS[v]));
      expect(options.preload).toEqual(["image"]);
    }
    expect(BASE_OPTIONS.spinProps).toEqual({ animate: "none" });
  });
});

describe("fast first image", () => {
  it("puts the first image in the HTML with the gallery's own URLs from 300w to 1700w", () => {
    for (const page of [html, measure]) {
      expect(page).toContain(`src="${firstImageUrl(600)}"`);
      for (let w = 300; w <= 1700; w += 100) expect(page).toContain(`${firstImageUrl(w)} ${w}w`);
      expect(page).toContain(`sizes="(max-width: ${GALLERY_MAX_WIDTH + 32}px) calc(100vw - 2rem), ${GALLERY_MAX_WIDTH}px"`);
      expect(page).toContain('fetchpriority="high"');
    }
  });

  it("starts the spin's frame list with the page", () => {
    const list = `https://res.cloudinary.com/demo/image/list/${VIEWS.spin.tag}.json`;
    expect(measure).toContain(`<link rel="preload" href="${list}" as="fetch" crossorigin>`);
    expect(html).toContain(list);
  });

  it("paints the server-rendered image before hydration on the Next.js route", () => {
    expect(layout).toContain('import "./gallery.css";');
    expect(read("../../app/product-gallery/gallery.css")).toMatch(/\.pgw img\.mainImage--hidden\s*\{\s*opacity: 1;/);
  });

  it("gives the thumbnails and the viewer the same clear focus ring in HTML and Next.js", () => {
    const focus = /\.pgw\.galleryWrapper \.thumbnailButton:focus-visible,\s*\.pgw\.galleryWrapper \.carousel-viewer-wrap \.assetWrapper:focus-visible::after \{\s*outline: 3px solid #2640c2;\s*outline-offset: -3px;/;
    expect(read("../../app/product-gallery/gallery.css")).toMatch(focus);
    expect(read("../../public/product-gallery-html/index.html")).toMatch(focus);
  });
});
