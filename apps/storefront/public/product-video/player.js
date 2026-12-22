import {
  CAPTIONS_PATH,
  LONG_CAPTIONS_PATH,
  PLAYER_CSS,
  PLAYER_SCRIPT,
  VIDEO,
  isVideoMode,
  playerOptions,
  reviewPlayerScriptUrl,
} from "./delivery.js";
import { observeDelivery } from "./network.js";
import { keepPosterUntilPlayback } from "./stage.js";

const PLAYER_LOAD_TIMEOUT_MS = 15_000;
const AUTOPLAY_GRACE_MS = 2_500;

/**
 * Mount Cloudinary Video Player on one product-video block.
 * Used by the Next.js client component and by the plain HTML page, so both
 * run the same player code with the same options.
 * @param {HTMLElement} root
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function mount(root, { signal } = {}) {
  const stage = root.querySelector("[data-video-stage]");
  const status = root.querySelector("[data-video-status]");
  if (!(stage instanceof HTMLElement) || !status) return;
  const video = stage.querySelector("video") ?? createVideo(stage, root.dataset.videoLabel);

  const selected = root.dataset.htmlExample
    ? new URLSearchParams(location.search).get("delivery")
    : root.dataset.scenario;
  const mode = isVideoMode(selected) ? selected : "click";
  if (root.dataset.htmlExample) {
    for (const link of root.closest("main")?.querySelectorAll("[data-html-mode]") ?? []) {
      if (link.getAttribute("data-html-mode") === mode) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }
  if (mode === "adaptive" && root.dataset.longVideo !== "ready") {
    status.textContent = "Adaptive streaming waits for an approved longer video of this product.";
    stage.dataset.playerState = "waiting";
    return;
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isReviewClip = root.dataset.reviewClip === "true";
  const captionsPath = isReviewClip ? "/product-video/generated-sneaker.vtt" : mode === "adaptive" ? LONG_CAPTIONS_PATH : CAPTIONS_PATH;
  const options = playerOptions(mode, new URL(captionsPath, location.origin).href, reducedMotion);
  const poster = stage.querySelector("img");
  if (isReviewClip) {
    // Cookbook 2's review route: unchanged settings.
    if (!root.dataset.clipPublicId || !root.dataset.clipCloudName || !poster) return;
    Object.assign(options, {
      cloudName: root.dataset.clipCloudName,
      publicId: root.dataset.clipPublicId,
      poster: poster.src,
      // Compare loading behavior using the same 720p MP4 in both modes.
      sourceTypes: ["mp4"],
      breakpoints: false,
    });
    delete options.fontFace;
  } else if (poster) {
    // Hand the player the same file the page already chose from srcset, so it isn't downloaded twice.
    options.poster = poster.currentSrc || poster.src;
  }
  const loadsInView = mode === "scroll" && typeof IntersectionObserver !== "undefined";
  if (mode === "scroll" && !loadsInView) options.lazy = true;
  if (options.autoplay) {
    const label = root.querySelector("[data-before-play-label]");
    if (label) label.textContent = "On arrival";
  }
  const { markPlay, markInView } = isReviewClip
    ? { markPlay() {}, markInView() {} }
    : observeDelivery(root, stage, mode, options.autoplay, signal);
  const stopTrackingVisibility = loadsInView ? trackViewportLoad(stage, status, markInView) : undefined;
  signal?.addEventListener("abort", () => stopTrackingVisibility?.(), { once: true });
  keepPosterUntilPlayback(stage, status, markPlay, signal);

  /** @type {any} */
  let player;
  signal?.addEventListener("abort", () => dispose(stage, video, player), { once: true });

  try {
    await Promise.all([
      loadAsset(PLAYER_CSS, "css"),
      loadAsset(isReviewClip ? reviewPlayerScriptUrl(mode) : PLAYER_SCRIPT, "script"),
    ]);
    if (signal?.aborted) return;

    const instance = await window.cloudinary.player(video.id || video, options, (/** @type {any} */ ready) => {
      player = ready;
      stopTrackingVisibility?.();
      root.dataset.playerReady = "true";
      stage.dataset.playerState = "ready";
      if (!stage.dataset.videoState) {
        status.textContent = loadsInView ? "Player loaded in view. The video hasn’t started. Press Play to watch." : "Player ready. Press Play to watch.";
      }
      if (options.autoplay) watchForBlockedAutoplay(stage, status, signal);
    });
    if (signal?.aborted) return dispose(stage, video, player ?? instance);
    player ??= instance;
    root.dataset.playerShellReady = "true";
    if (!root.dataset.playerReady && !loadsInView) {
      status.textContent = mode === "scroll" ? "This browser loads the player on click. Press Play to watch." : "Press Play to load the video.";
    }
    if (mode === "autoplay" && reducedMotion) {
      const notice = root.querySelector("[data-reduced-motion]");
      if (notice) notice.hidden = false;
    }
  } catch {
    if (signal?.aborted) return;
    stopTrackingVisibility?.();
    stage.dataset.videoState = "error";
    status.textContent = "The player could not load. Open the video directly below.";
  }
}

/** @param {HTMLElement} stage @param {string | undefined} label */
function createVideo(stage, label) {
  const video = document.createElement("video");
  video.id = `product-video-${Math.random().toString(36).slice(2, 8)}`;
  video.width = VIDEO.width;
  video.height = VIDEO.height;
  video.preload = "none";
  video.playsInline = true;
  if (label) video.setAttribute("aria-label", label);
  stage.querySelector(".product-video-poster")?.after(video);
  return video;
}

/**
 * Undo this mount so a remount (or React's development double effect) starts clean.
 * @param {HTMLElement} stage @param {HTMLVideoElement} video @param {any} player
 */
function dispose(stage, video, player) {
  if (player && typeof player.dispose === "function") {
    player.dispose();
  } else {
    const overlay = video.closest(".cld-lazy-player");
    if (overlay) overlay.replaceWith(video);
  }
  if (!stage.contains(video)) video.remove();
  delete stage.dataset.playerState;
  delete stage.dataset.videoState;
}

/**
 * Browsers can refuse autoplay even when muted. If nothing plays, keep the
 * poster and tell the shopper that Play still works.
 * @param {HTMLElement} stage @param {Element} status @param {AbortSignal} [signal]
 */
function watchForBlockedAutoplay(stage, status, signal) {
  const timer = window.setTimeout(() => {
    const video = stage.querySelector("video");
    if (!video || !video.paused || stage.dataset.videoState === "playing") return;
    stage.dataset.autoplay = "blocked";
    status.textContent = "This browser blocked autoplay. Press Play to watch.";
  }, AUTOPLAY_GRACE_MS);
  signal?.addEventListener("abort", () => clearTimeout(timer), { once: true });
}

/**
 * Cloudinary's loadOnScroll controls when the player loads. This observer only
 * explains the wait while Cloudinary replaces the lightweight placeholder.
 * @param {HTMLElement} stage
 * @param {Element} status
 * @param {() => void} markInView
 */
function trackViewportLoad(stage, status, markInView) {
  stage.dataset.playerTrigger = "viewport";
  /** @type {number | undefined} */
  let timeout;
  // Match the player's own threshold, so "in view" here means what it means to the player.
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    observer.disconnect();
    markInView();
    stage.dataset.playerState = "loading";
    status.textContent = "Loading the player controls. The video will wait for Play.";
    timeout = window.setTimeout(() => {
      stage.dataset.playerState = "error";
      status.textContent = "The player is taking longer than expected. Open the video directly below.";
    }, PLAYER_LOAD_TIMEOUT_MS);
  }, { threshold: 0.25 });
  observer.observe(stage);
  return () => {
    observer.disconnect();
    clearTimeout(timeout);
  };
}

/** @type {Map<string, Promise<unknown>>} */
const loading = new Map();

/** Load each player file once per page, however many videos mount. @param {string} url @param {"css" | "script"} kind */
function loadAsset(url, kind) {
  const existing = loading.get(url);
  if (existing) return existing;
  const promise = new Promise((resolve, reject) => {
    const element = kind === "css" ? document.createElement("link") : document.createElement("script");
    if (element instanceof HTMLLinkElement) {
      element.rel = "stylesheet";
      element.href = url;
    } else {
      element.src = url;
    }
    element.crossOrigin = "anonymous";
    element.addEventListener("load", resolve, { once: true });
    element.addEventListener("error", (error) => {
      loading.delete(url);
      element.remove();
      reject(error);
    }, { once: true });
    document.head.append(element);
  });
  loading.set(url, promise);
  return promise;
}
