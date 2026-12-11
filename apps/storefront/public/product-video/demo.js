import {
  CAPTIONS_PATH,
  PLAYER_CDN,
  isVideoMode,
  playerOptions,
  playerScriptUrl,
} from "./delivery.js";
import { observeDelivery } from "./network.js";
import { keepPosterUntilPlayback } from "./stage.js";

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
    root.querySelector(`[data-html-mode="${mode}"]`)?.setAttribute("aria-current", "page");
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const options = playerOptions(mode, new URL(CAPTIONS_PATH, location.origin).href, reducedMotion);
  if (root.dataset.htmlExample) {
    const poster = stage.querySelector("img");
    if (poster && poster.src !== options.poster) poster.src = options.poster;
  }
  if (options.autoplay) {
    const label = root.querySelector("[data-before-play-label]");
    if (label) label.textContent = "On arrival";
  }
  const markPlay = observeDelivery(root, stage, mode, options.autoplay);
  keepPosterUntilPlayback(stage, status, markPlay);

  try {
    await Promise.all([
      loadAsset(`${PLAYER_CDN}/player.min.css`, "css"),
      loadAsset(playerScriptUrl(mode), "script"),
    ]);

    window.cloudinary.player(video.id, options, () => {
      root.dataset.playerReady = "true";
      if (!stage.dataset.videoState) status.textContent = "Player ready. Press Play to watch.";
    });
    root.dataset.playerShellReady = "true";
    if (!root.dataset.playerReady) {
      status.textContent = mode === "scroll"
        ? "The player loads when the poster enters view. Video still waits for play."
        : "Select Play to load the video.";
    }
    if (mode === "autoplay" && reducedMotion) {
      const notice = root.querySelector("[data-reduced-motion]");
      if (notice) notice.hidden = false;
    }
  } catch {
    stage.dataset.videoState = "error";
    status.textContent = "The player could not load. You can open the MP4 directly below.";
  }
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
