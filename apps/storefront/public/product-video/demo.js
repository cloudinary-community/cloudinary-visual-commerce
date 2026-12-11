import {
  CAPTIONS_PATH,
  PLAYER_CDN,
  isVideoMode,
  playerOptions,
  playerScriptUrl,
} from "./delivery.js";
import { observeDelivery } from "./network.js";
import { keepPosterUntilPlayback } from "./stage.js";

const PLAYER_LOAD_TIMEOUT_MS = 15_000;

const example = document.querySelector("[data-product-video]");
if (example instanceof HTMLElement) void mount(example);

/** @param {HTMLElement} root */
async function mount(root) {
  const video = root.querySelector("video");
  const stage = root.querySelector("[data-video-stage]");
  const status = root.querySelector("[data-video-status]");
  if (!video?.id || !(stage instanceof HTMLElement) || !status) return;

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

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const options = playerOptions(mode, new URL(CAPTIONS_PATH, location.origin).href, reducedMotion);
  const loadsInView = mode === "scroll" && typeof IntersectionObserver !== "undefined";
  if (mode === "scroll" && !loadsInView) options.lazy = true;
  if (root.dataset.htmlExample) {
    const poster = stage.querySelector("img");
    if (poster && poster.src !== options.poster) poster.src = options.poster;
  }
  if (options.autoplay) {
    const label = root.querySelector("[data-before-play-label]");
    if (label) label.textContent = "On arrival";
  }
  const { markPlay, markInView } = observeDelivery(root, stage, mode, options.autoplay);
  const stopTrackingVisibility = loadsInView ? trackViewportLoad(stage, status, markInView) : undefined;
  keepPosterUntilPlayback(stage, status, markPlay);

  try {
    await Promise.all([
      loadAsset(`${PLAYER_CDN}/player.min.css`, "css"),
      loadAsset(playerScriptUrl(mode), "script"),
    ]);

    await window.cloudinary.player(video.id, options, () => {
      stopTrackingVisibility?.();
      root.dataset.playerReady = "true";
      stage.dataset.playerState = "ready";
      if (!stage.dataset.videoState) {
        status.textContent = loadsInView ? "Player loaded in view. The video hasn’t started. Press Play to watch." : "Player ready. Press Play to watch.";
      }
    });
    root.dataset.playerShellReady = "true";
    if (!root.dataset.playerReady && !loadsInView) {
      status.textContent = mode === "scroll" ? "This browser loads the player on click. Press Play to watch." : "Select Play to load the video.";
    }
    if (mode === "autoplay" && reducedMotion) {
      const notice = root.querySelector("[data-reduced-motion]");
      if (notice) notice.hidden = false;
    }
  } catch {
    stopTrackingVisibility?.();
    stage.dataset.videoState = "error";
    status.textContent = "The player could not load. You can open the MP4 directly below.";
  }
}

/**
 * Cloudinary's loadOnScroll still controls activation. This observer only
 * explains the wait while Cloudinary replaces the lightweight placeholder.
 * @param {HTMLElement} stage
 * @param {Element} status
 * @param {() => void} markInView
 */
function trackViewportLoad(stage, status, markInView) {
  stage.dataset.playerTrigger = "viewport";
  /** @type {number | undefined} */
  let timeout;
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    observer.disconnect();
    markInView();
    stage.dataset.playerState = "loading";
    status.textContent = "Loading the player controls. The video will wait for Play.";
    timeout = window.setTimeout(() => {
      stage.dataset.playerState = "error";
      status.textContent = "The player is taking longer than expected. You can open the MP4 directly below.";
    }, PLAYER_LOAD_TIMEOUT_MS);
  });
  observer.observe(stage);
  return () => {
    observer.disconnect();
    clearTimeout(timeout);
  };
}

/** @param {string} url @param {"css" | "script"} kind */
function loadAsset(url, kind) {
  return new Promise((resolve, reject) => {
    const element = kind === "css" ? document.createElement("link") : document.createElement("script");
    if (element instanceof HTMLLinkElement) {
      element.rel = "stylesheet";
      element.href = url;
    } else {
      element.src = url;
    }
    element.crossOrigin = "anonymous";
    element.addEventListener("load", resolve, { once: true });
    element.addEventListener("error", reject, { once: true });
    document.head.append(element);
  });
}
