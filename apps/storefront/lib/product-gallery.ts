import type { ConfigProps } from "@cloudinary/product-gallery";

type MediaAsset = NonNullable<ConfigProps["mediaAssets"]>[number];

/** Pinned stable release. Check the changelog before changing it: https://cloudinary.com/documentation/product_gallery_changelog */
export const GALLERY_VERSION = "2.0.3";
export const GALLERY_SCRIPT = `https://product-gallery-v2.cloudinary.com/${GALLERY_VERSION}/all.js`;
export const CLOUD_NAME = "demo";
/** The gallery's width on screen. `viewerWidthHint` must match it for server rendering. */
export const GALLERY_MAX_WIDTH = 560;

const FOLDER = "docs/pgw_blog/red_sneaker/";

/** One red SPRINT sneaker, every view. Public assets in the `demo` cloud. */
export const VIEWS = {
  threeQuarter: { publicId: `${FOLDER}red_sneaker_1_three_quarter`, altText: "Red SPRINT sneaker, three-quarter view" },
  side: { publicId: `${FOLDER}red_sneaker_2_side`, altText: "Red sneaker, side view, with the white panel sweeping back toward the heel" },
  rear: { publicId: `${FOLDER}red_sneaker_4_rear`, altText: "Red sneaker from behind, with SPRINT across the heel" },
  detail: { publicId: `${FOLDER}red_sneaker_6_detail`, altText: "Close-up of the red mesh upper, the laces and SPRINT on the tongue" },
  spin: { tag: "red_sneaker_360_pgw_demo", mediaType: "spin" },
  video: { publicId: `${FOLDER}video/red_sneaker_lifestyle`, mediaType: "video", altText: "Runner in red sneakers on a riverside path at sunset, 8-second video" },
  model: { publicId: "docs/3d/red_sneaker", mediaType: "3d", altText: "3D model of the red sneaker" },
} satisfies Record<string, MediaAsset>;

export type ViewName = keyof typeof VIEWS;

/** Shown instead of the 3D model where the browser can't render WebGL. */
export const MODEL_FALLBACK = { publicId: `${FOLDER}red_sneaker_5_top`, altText: "Red sneaker seen from above" } satisfies MediaAsset;

/** The lifestyle video's spoken line, from its English captions file. Shown as a transcript beside the gallery. */
export const VIDEO_TRANSCRIPT = "Light, springy, and ready for every mile.";
export const VIDEO_CAPTIONS = "https://res.cloudinary.com/demo/raw/upload/docs/pgw_blog/red_sneaker/video/red_sneaker_lifestyle.en.vtt";

/**
 * Illustrative product tiers. Rename them to match your own. Each tier answers one more shopper question
 * and adds one view; the page downloads a view's heavy files only when a shopper opens it.
 */
export const TIERS = {
  image: { label: "Image only", question: "What does it look like?", views: ["threeQuarter", "side", "rear"], zoom: false },
  detail: { label: "Detail and zoom", question: "What is it made of?", views: ["threeQuarter", "side", "rear", "detail"], zoom: true },
  spin: { label: "360° spin", question: "How does the white panel wrap around the heel?", views: ["threeQuarter", "side", "rear", "detail", "spin"], zoom: true },
  video: { label: "Video", question: "How does it look in motion?", views: ["threeQuarter", "side", "rear", "detail", "spin", "video"], zoom: true },
  model: { label: "Optional 3D", question: "Can I check an angle the spin doesn’t show?", views: ["threeQuarter", "side", "rear", "detail", "spin", "video", "model"], zoom: true },
} as const satisfies Record<string, { label: string; question: string; views: readonly ViewName[]; zoom: boolean }>;

export type TierName = keyof typeof TIERS;
export const TIER_NAMES = Object.keys(TIERS) as TierName[];
export const DEFAULT_TIER: TierName = "spin";

export function isTier(value: string): value is TierName {
  return Object.hasOwn(TIERS, value);
}

/** Options every gallery on these pages shares. */
export const BASE_OPTIONS = {
  cloudName: CLOUD_NAME,
  aspectRatio: "square",
  carouselLocation: "bottom",
  preload: ["image"],
  // Shoppers start the spin themselves, and the video waits for Play.
  spinProps: { animate: "none" },
  videoProps: { controls: "all", autoplay: false },
} satisfies Partial<ConfigProps>;

export function galleryOptions(tier: TierName): Partial<ConfigProps> {
  const { views, zoom } = TIERS[tier];
  return { ...BASE_OPTIONS, zoom, mediaAssets: views.map((view) => VIEWS[view]) };
}
