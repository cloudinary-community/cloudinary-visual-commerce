export const PLAYER_VERSION = "4.1.7";
export const PLAYER_CDN = `https://cdn.jsdelivr.net/npm/cloudinary-video-player@${PLAYER_VERSION}/dist`;
export const PLAYER_SCRIPT = `${PLAYER_CDN}/player.min.js`;
export const PLAYER_CSS = `${PLAYER_CDN}/player.min.css`;

/** The short product video: a four-second turn from the side of the red sneaker to the heel. */
export const VIDEO = {
  cloudName: "demo-article-projects",
  publicId: "visual-commerce/image-to-video/sneaker-review-edit",
  version: 1797888706,
  width: 1280,
  height: 720,
  duration: 4,
  title: "Red sneaker: side to heel",
  description: "The camera moves from the side of the red sneaker to the heel. The white side panel wraps around the heel, and the shoe stops facing away so you can read SPRINT across the heel. The video has no audio.",
};

/**
 * The longer demonstration for adaptive streaming: a 33-second detail tour of the same sneaker,
 * long enough for several segments, so the player can change renditions mid-play.
 * @type {null | typeof VIDEO}
 */
export const LONG_VIDEO = {
  cloudName: "demo-article-projects",
  publicId: "visual-commerce/lazy-load-stream-video/sneaker-detail-tour",
  version: 1797974354,
  width: 1280,
  height: 720,
  duration: 33,
  title: "Red sneaker: detail tour",
  description: "A tour of the red SPRINT sneaker: a three-quarter view, a turn from the side to the heel, then close views of the white side panel, the SPRINT lettering on the heel, the laces, the mesh and the toe. It ends on a studio backdrop. The video has no audio.",
};

export const VIDEO_MODES = /** @type {const} */ (["click", "scroll", "adaptive", "original", "autoplay", "large-poster"]);

/** @typedef {typeof VIDEO_MODES[number]} VideoMode */

const assetPath = (asset) => `v${asset.version}/${asset.publicId.split("/").map(encodeURIComponent).join("/")}`;
const deliveryBase = (asset) => `https://res.cloudinary.com/${asset.cloudName}/video/upload`;

export const CAPTIONS_PATH = "/product-video/sneaker-turn.vtt";
export const LONG_CAPTIONS_PATH = "/product-video/sneaker-detail-tour.vtt";

/** @param {VideoMode} mode The video each test plays: the longer tour only for adaptive streaming. */
export function assetFor(mode) {
  return mode === "adaptive" && LONG_VIDEO ? LONG_VIDEO : VIDEO;
}

/** Direct link for shoppers whose browser can't run the player. */
export function directMp4(asset = VIDEO) {
  return `${deliveryBase(asset)}/f_auto:video,q_auto/${assetPath(asset)}.mp4`;
}

/** Poster candidates. The source is 1,280 px wide, so c_limit never enlarges it. */
export const POSTER_WIDTHS = [640, 848, 1280];
/** The stage's width at each breakpoint of the product-video page. */
export const POSTER_SIZES = "(min-width: 1152px) 712px, (min-width: 1024px) calc(100vw - 440px), calc(100vw - 72px)";

/** @param {string | null | undefined} value @returns {value is VideoMode} */
export function isVideoMode(value) {
  return VIDEO_MODES.some((mode) => mode === value);
}

/** The first frame of the video as an image, so the poster always matches the video. */
export function posterAt(width, asset = VIDEO) {
  return `${deliveryBase(asset)}/so_0/c_limit,w_${width}/f_auto/q_auto/${assetPath(asset)}.jpg`;
}

/** @param {VideoMode} mode */
export function posterUrl(mode) {
  return posterAt(mode === "large-poster" ? VIDEO.width : 848, assetFor(mode));
}

/** @param {VideoMode} mode Only the oversized-poster test drops the responsive candidates. */
export function posterSrcset(mode) {
  return mode === "large-poster" ? undefined : POSTER_WIDTHS.map((width) => `${posterAt(width, assetFor(mode))} ${width}w`).join(", ");
}

/** @param {VideoMode} mode The full player loads on arrival only in these two tests. */
export function loadsEagerly(mode) {
  return mode === "original" || mode === "autoplay";
}

/** @param {VideoMode} mode @param {string} captionsUrl @param {boolean} reducedMotion */
export function playerOptions(mode, captionsUrl, reducedMotion) {
  const autoplay = mode === "autoplay" && !reducedMotion;
  const adaptive = mode === "adaptive";
  const asset = adaptive && LONG_VIDEO ? LONG_VIDEO : VIDEO;
  return {
    cloudName: asset.cloudName,
    publicId: asset.publicId,
    poster: posterUrl(mode),
    controls: true,
    // The page reserves the video's aspect ratio before the player mounts.
    fluid: false,
    preload: "none",
    playsinline: true,
    seekThumbnails: false,
    // Use the page's own font instead of downloading the player's web font.
    fontFace: "inherit",
    autoplay,
    muted: autoplay,
    // Play on click and Load when visible differ only in this option.
    lazy: loadsEagerly(mode) ? false : mode === "scroll" ? { loadOnScroll: true } : true,
    // Width breakpoints select one progressive file. Adaptive streams choose
    // renditions from their manifest, so they must not inherit breakpoints.
    breakpoints: !adaptive,
    maxDpr: 2,
    // Leave sourceTypes unset for automatic progressive format (f_auto:video).
    ...(adaptive ? { sourceTypes: ["hls"] } : {}),
    textTracks: { captions: { label: "English", language: "en", url: captionsUrl, default: true } },
  };
}

/** Script entry for Cookbook 2's local review route, kept as it was recorded. */
export function reviewPlayerScriptUrl(mode) {
  return `${PLAYER_CDN}/${mode === "original" || mode === "autoplay" ? "player-full.min.js" : "player.min.js"}`;
}

/**
 * Classify one request by what it carries, using the selected assets' public IDs.
 * @param {string} value
 * @returns {"entry" | "chunk" | "css" | "poster" | "captions" | "media" | undefined}
 */
export function videoResourceKind(value) {
  const url = new URL(value);
  if (value.startsWith(`${PLAYER_CDN}/`)) {
    if (url.pathname.endsWith(".css")) return "css";
    if (!url.pathname.endsWith(".js")) return;
    return /\/(?:player|player-full)\.min\.js$/.test(url.pathname) ? "entry" : "chunk";
  }
  if (url.pathname.endsWith(".vtt") && url.pathname.includes("/product-video/")) return "captions";
  if (url.origin !== "https://res.cloudinary.com") return;
  const asset = [VIDEO, LONG_VIDEO].find((candidate) => candidate
    && url.pathname.startsWith(`/${candidate.cloudName}/video/upload/`)
    && decodeURIComponent(url.pathname).includes(`/${candidate.publicId}`));
  if (!asset) return;
  if (/\.(?:jpg|jpeg|png|webp|avif)$/.test(url.pathname)) return "poster";
  if (/\.(?:mp4|webm|m3u8|mpd|mp4dv|mp4da|m4s|ts|m4a)$/.test(url.pathname) || isAutomaticVideo(value)) return "media";
}

/** @param {string} value */
export function isAutomaticVideo(value) {
  return /(?:[/,])f_auto(?::|%3A)video(?:[/,])/i.test(new URL(value).pathname);
}

/** @param {string} value */
export function requestedMediaWidth(value) {
  const match = new URL(value).pathname.match(/(?:[/,])w_(\d+)(?=[/,])/);
  return match ? Number(match[1]) : undefined;
}
