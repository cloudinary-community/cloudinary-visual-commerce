export const CLOUDINARY_CLOUD_NAME = "demo";

export type ProductAsset = {
  id: string;
  publicId: string;
  alt: string;
  label: string;
  originalBytes: number;
  originalUrl: string;
  verifiedOn: string;
};

// These Cloudinary sample images are 1000 × 1000 pixels. Original byte counts
// describe source responses; the UI measures the selected response separately.
export const assets: readonly ProductAsset[] = [
  {
    id: "three-quarter",
    publicId: "docs/pgw_blog/red_sneaker/red_sneaker_1_three_quarter",
    alt: "Red running sneaker seen from a three-quarter angle",
    label: "Three-quarter view",
    originalBytes: 117501,
    originalUrl: "https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_1_three_quarter",
    verifiedOn: "2026-12-09",
  },
  {
    id: "studio",
    publicId: "docs/pgw_blog/red_sneaker/red_sneaker_7_studio",
    alt: "Red running sneaker on a warm studio backdrop",
    label: "Studio view",
    originalBytes: 131077,
    originalUrl: "https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_7_studio",
    verifiedOn: "2026-12-09",
  },
  {
    id: "detail",
    publicId: "docs/pgw_blog/red_sneaker/red_sneaker_6_detail",
    alt: "Close-up of the red sneaker's laces and tongue",
    label: "Fine-detail view",
    originalBytes: 262044,
    originalUrl: "https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_6_detail",
    verifiedOn: "2026-12-09",
  },
];

export const HERO_ASSET = assets[0];
export const GRID_ASSETS = assets;
