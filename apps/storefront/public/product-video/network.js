import { isAutomaticVideo, requestedMediaWidth, videoResourceKind } from "./delivery.js";

const REQUEST_LIMIT = 16;

/** Rows in the panel, in the order a shopper's browser usually requests them. */
export const REQUEST_ROWS = /** @type {const} */ ([
  ["entry", "Player entry"],
  ["chunk", "Player chunks"],
  ["css", "Player CSS"],
  ["poster", "Poster image"],
  ["captions", "Captions"],
  ["format-check", "Format check"],
  ["media", "Video data"],
]);

/** @typedef {"entry" | "chunk" | "css" | "poster" | "captions" | "media" | "format-check"} RequestKind */

/**
 * Report only what the browser exposes through Resource Timing. Start times
 * decide the phase, so a download that began before Play counts before Play.
 * @param {HTMLElement} root
 * @param {HTMLElement} stage
 * @param {import('./delivery.js').VideoMode} mode
 * @param {boolean} autoplay
 * @param {AbortSignal} [signal]
 */
export function observeDelivery(root, stage, mode, autoplay, signal) {
  /** @type {{entry: PerformanceResourceTiming, kind: RequestKind}[]} */
  const resources = [];
  const labels = new Map(Array.from(root.querySelectorAll("[data-video-metric]"), (element) => [
    element.getAttribute("data-video-metric"), element,
  ]));
  const details = root.querySelector("[data-video-network]");
  const rows = details?.querySelector("[data-video-requests]");
  const supported = typeof PerformanceObserver !== "undefined" && PerformanceObserver.supportedEntryTypes.includes("resource");
  let playAt = Infinity;
  let inViewAt = Infinity;
  let updatePending = false;

  function update() {
    updatePending = false;
    if (signal?.aborted) return;
    const video = stage.querySelector("video");
    const decoded = Boolean(video?.videoWidth);
    const selectedWidth = video?.currentSrc && requestedMediaWidth(video.currentSrc);
    const cssWidth = Math.round(stage.getBoundingClientRect().width);
    const pending = stage.dataset.videoState === "starting" || decoded;

    for (const [kind] of REQUEST_ROWS) {
      const before = resources.filter((r) => r.kind === kind && r.entry.startTime < playAt).map((r) => r.entry);
      const after = resources.filter((r) => r.kind === kind && r.entry.startTime >= playAt).map((r) => r.entry);
      const waitingForMedia = kind === "media" && pending;
      setLabel(`before-${kind}`, autoplay && waitingForMedia && !before.length ? "In progress" : measured(before, kind));
      setLabel(`after-${kind}`, autoplay ? "No Play click" : Number.isFinite(playAt)
        ? waitingForMedia && !after.length ? "In progress" : measured(after, kind)
        : "Press Play");
    }

    setLabel("slot", `${cssWidth} CSS px · DPR ${devicePixelRatio}`);
    setLabel("selected", mode === "adaptive" ? "HLS · renditions from the manifest"
      : selectedWidth ? `c_limit,w_${selectedWidth} · f_auto:video`
        : decoded ? "Progressive file" : "Waiting for Play");
    setLabel("decoded", video?.videoWidth ? `${video.videoWidth} × ${video.videoHeight} px` : "Waiting for Play");
    if (details instanceof HTMLDetailsElement && details.open && rows) renderRequests(rows, resources, { playAt, inViewAt, autoplay });
  }

  /** @param {string} key @param {string} value */
  function setLabel(key, value) {
    const label = labels.get(key);
    if (label && label.textContent !== value) label.textContent = value;
  }

  /** @param {PerformanceResourceTiming[]} entries @param {RequestKind} kind */
  function measured(entries, kind) {
    if (!supported) return "Not available";
    if (!entries.length) return kind === "media" ? "0 KiB · none" : "None";
    const count = `${entries.length} ${entries.length === 1 ? "request" : "requests"}`;
    if (kind === "format-check") return `${count} · headers only`;
    const bytes = entries.reduce((total, entry) => total + entry.transferSize, 0);
    const hidden = entries.some((entry) => entry.transferSize === 0);
    if (!bytes && hidden) return `${count} · size hidden`;
    return `${hidden ? "≥ " : ""}${formatKiB(bytes)} · ${count}`;
  }

  function queueUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(update);
  }

  if (supported) {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const kind = videoResourceKind(entry.name);
        if (!kind || !(entry instanceof PerformanceResourceTiming)) continue;
        // The player's HEAD request checks the delivered format. It carries
        // headers but no video data, so keep it out of the video total.
        const formatCheck = kind === "media" && isAutomaticVideo(entry.name)
          && ["fetch", "xmlhttprequest"].includes(entry.initiatorType)
          && entry.encodedBodySize === 0;
        resources.push({ entry, kind: formatCheck ? "format-check" : kind });
      }
      queueUpdate();
    });
    observer.observe({ type: "resource", buffered: true });
    signal?.addEventListener("abort", () => observer.disconnect(), { once: true });
  }

  if (typeof ResizeObserver !== "undefined") {
    const resize = new ResizeObserver(queueUpdate);
    resize.observe(stage);
    signal?.addEventListener("abort", () => resize.disconnect(), { once: true });
  }
  for (const eventName of ["play", "loadedmetadata", "resize", "playing", "error"]) {
    root.addEventListener(eventName, queueUpdate, { capture: true, signal });
  }
  details?.addEventListener("toggle", queueUpdate, { signal });
  update();

  return {
    markPlay() {
      if (autoplay || Number.isFinite(playAt)) return;
      playAt = performance.now();
      root.dataset.playAt = String(Math.round(playAt));
      queueUpdate();
    },
    markInView() {
      inViewAt = performance.now();
      root.dataset.inViewAt = String(Math.round(inViewAt));
      queueUpdate();
    },
  };
}

/**
 * @param {Element} list
 * @param {{entry: PerformanceResourceTiming, kind: string}[]} resources
 * @param {{playAt: number, inViewAt: number, autoplay: boolean}} phaseTimes
 */
function renderRequests(list, resources, { playAt, inViewAt, autoplay }) {
  if (!resources.length) return;
  const names = Object.fromEntries(REQUEST_ROWS);
  const fragment = document.createDocumentFragment();
  const ordered = [...resources].sort((a, b) => a.entry.startTime - b.entry.startTime);
  for (const { entry, kind } of ordered.slice(0, REQUEST_LIMIT)) {
    const item = document.createElement("li");
    const name = document.createElement("code");
    const time = document.createElement("span");
    const file = new URL(entry.name).pathname.split("/").at(-1);
    name.textContent = kind === "format-check" ? "Format check (HEAD, headers only)" : `${names[kind]} · ${file}`;
    let phase = "Before Play";
    if (autoplay) phase = "Automatic";
    else if (entry.startTime >= playAt) phase = "After Play";
    else if (entry.startTime >= inViewAt) phase = "In view · before Play";
    const size = kind === "format-check" ? "headers only" : entry.transferSize ? formatKiB(entry.transferSize) : "size hidden";
    time.textContent = `${phase} · ${Math.round(entry.startTime)} ms · ${size}`;
    item.append(name, time);
    fragment.append(item);
  }
  list.replaceChildren(fragment);
}

/** @param {number} bytes */
function formatKiB(bytes) {
  return `${bytes ? (bytes / 1024).toFixed(1) : 0} KiB`;
}
