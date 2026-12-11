export const PLAYER_VERSION = "4.1.7";
export const PLAYER_CDN = `https://cdn.jsdelivr.net/npm/cloudinary-video-player@${PLAYER_VERSION}/dist`;

export const VIDEO = {
  cloudName: "demo",
  publicId: "Product gallery demo/Rich content/Video/electric_car_video",
  version: 1541410675,
  width: 2046,
  height: 1080,
};

export const VIDEO_MODES = /** @type {const} */ (["click", "scroll", "adaptive", "original", "autoplay", "large-poster"]);

/** @typedef {typeof VIDEO_MODES[number]} VideoMode */

const assetPath = `v${VIDEO.version}/${VIDEO.publicId.split("/").map(encodeURIComponent).join("/")}`;
const deliveryBase = `https://res.cloudinary.com/${VIDEO.cloudName}/video/upload`;

export const DIRECT_MP4 = `${deliveryBase}/${assetPath}.mp4`;
export const CAPTIONS_PATH = "/product-video/electric-car.vtt";

/** @param {string | null | undefined} value @returns {value is VideoMode} */
export function isVideoMode(value) {
  return VIDEO_MODES.some((mode) => mode === value);
}

/** @param {VideoMode} mode */
export function posterUrl(mode) {
  const width = mode === "large-poster" ? VIDEO.width : 848;
  return `${deliveryBase}/so_3/c_limit,w_${width}/f_auto/q_auto/${assetPath}.jpg`;
}

/** @param {VideoMode} mode */
export function usesFullPlayer(mode) {
  return mode === "original" || mode === "autoplay";
}

/** @param {VideoMode} mode */
export function playerScriptUrl(mode) {
  return `${PLAYER_CDN}/${usesFullPlayer(mode) ? "player-full.min.js" : "player.min.js"}`;
}

/** @param {VideoMode} mode @param {string} captionsUrl @param {boolean} reducedMotion */
export function playerOptions(mode, captionsUrl, reducedMotion) {
  const autoplay = mode === "autoplay" && !reducedMotion;
  return {
    cloudName: VIDEO.cloudName,
    publicId: VIDEO.publicId,
    poster: posterUrl(mode),
    controls: true,
    // The storefront reserves the exact source ratio before the player mounts.
    fluid: false,
    preload: "none",
    playsinline: true,
    seekThumbnails: false,
    autoplay,
    muted: autoplay,
    lazy: usesFullPlayer(mode) ? false : mode === "scroll" ? { loadOnScroll: true } : true,
    // Cloudinary's width breakpoints apply to progressive files, not HLS.
    breakpoints: !usesFullPlayer(mode) && mode !== "adaptive",
    maxDpr: 2,
    sourceTypes: [mode === "adaptive" ? "hls" : "mp4"],
    textTracks: { captions: { label: "English", language: "en", url: captionsUrl, default: true } },
  };
}

/** @param {string} value @returns {"poster" | "player" | "media" | undefined} */
export function videoResourceKind(value) {
  const url = new URL(value);
  if (value.startsWith(`${PLAYER_CDN}/`) && url.pathname.endsWith(".js")) return "player";
  if (url.origin !== "https://res.cloudinary.com" || !url.pathname.startsWith(`/${VIDEO.cloudName}/video/upload/`)) return;
  if (!url.pathname.includes("/electric_car_video")) return;
  if (/\.(?:jpg|jpeg|png|webp|avif)$/.test(url.pathname)) return "poster";
  if (/\.(?:mp4|m3u8|mp4dv|mp4da|m4s|ts|m4a)$/.test(url.pathname)) return "media";
}

/** @param {string} value */
export function requestedMediaWidth(value) {
  const match = new URL(value).pathname.match(/(?:[\/,])w_(\d+)(?=[\/,])/);
  return match ? Number(match[1]) : undefined;
}
