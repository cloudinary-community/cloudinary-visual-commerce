import { requestedMediaWidth, videoResourceKind } from "./delivery.js";

const REQUEST_LIMIT = 12;

/**
 * Report only what the browser exposes. Start times distinguish requests that
 * began before Play from ones that began after it, even if they finished later.
 * @param {HTMLElement} root
 * @param {HTMLElement} stage
 * @param {import('./delivery.js').VideoMode} mode
 * @param {boolean} autoplay
 */
export function observeDelivery(root, stage, mode, autoplay) {
  /** @type {{entry: PerformanceResourceTiming, kind: "poster" | "player" | "media"}[]} */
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
    const video = stage.querySelector("video");
    const decoded = Boolean(video?.videoWidth);
    const selectedWidth = video?.currentSrc && requestedMediaWidth(video.currentSrc);
    const cssWidth = Math.round(stage.getBoundingClientRect().width);

    for (const kind of ["player", "media"]) {
      const before = resources.filter((r) => r.kind === kind && r.entry.startTime < playAt).map((r) => r.entry);
      const after = resources.filter((r) => r.kind === kind && r.entry.startTime >= playAt).map((r) => r.entry);
      const mediaPending = kind === "media" && (stage.dataset.videoState === "starting" || decoded);
      setLabel(`before-${kind}`, autoplay && mediaPending && !before.length ? "In progress" : measured(before));
      setLabel(`after-${kind}`, autoplay ? "No Play click" : Number.isFinite(playAt)
        ? mediaPending && !after.length ? "In progress" : measured(after)
        : "Press Play");
    }

    setLabel("poster", measured(resources.filter((r) => r.kind === "poster").map((r) => r.entry)));
    setLabel("slot", `${cssWidth} CSS px · DPR ${devicePixelRatio}`);
    setLabel("selected", mode === "adaptive" ? "HLS · adaptive"
      : selectedWidth ? `${selectedWidth} px MP4 limit`
        : decoded ? "Original-width MP4" : "Waiting for Play");
    setLabel("decoded", video?.videoWidth ? `${video.videoWidth} × ${video.videoHeight} px` : "Waiting for Play");
    if (details instanceof HTMLDetailsElement && details.open && rows) renderRequests(rows, resources, { playAt, inViewAt, autoplay });
  }

  /** @param {string} key @param {string} value */
  function setLabel(key, value) {
    const label = labels.get(key);
    if (label && label.textContent !== value) label.textContent = value;
  }

  /** @param {PerformanceResourceTiming[]} entries */
  function measured(entries) {
    if (!supported) return "Not available";
    if (!entries.length) return "0 KiB · 0 requests";
    const bytes = entries.reduce((total, entry) => total + entry.transferSize, 0);
    const hidden = entries.some((entry) => entry.transferSize === 0 && entry.encodedBodySize === 0);
    const count = `${entries.length} ${entries.length === 1 ? "request" : "requests"}`;
    if (!bytes && hidden) return `${count} · size hidden`;
    return `${hidden ? "≥ " : ""}${formatKiB(bytes)} · ${count}`;
  }

  function queueUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(update);
  }

  if (supported) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const kind = videoResourceKind(entry.name);
        if (kind && entry instanceof PerformanceResourceTiming) resources.push({ entry, kind });
      }
      queueUpdate();
    }).observe({ type: "resource", buffered: true });
  }

  if (typeof ResizeObserver !== "undefined") new ResizeObserver(queueUpdate).observe(stage);
  for (const eventName of ["play", "loadedmetadata", "resize", "playing", "error"]) {
    root.addEventListener(eventName, queueUpdate, { capture: true });
  }
  details?.addEventListener("toggle", queueUpdate);
  update();

  return {
    markPlay() {
      if (autoplay || Number.isFinite(playAt)) return;
      playAt = performance.now();
      queueUpdate();
    },
    markInView() {
      inViewAt = performance.now();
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
  const fragment = document.createDocumentFragment();
  const ordered = [...resources].sort((a, b) => a.entry.startTime - b.entry.startTime);
  for (const { entry, kind } of ordered.slice(0, REQUEST_LIMIT)) {
    const item = document.createElement("li");
    const name = document.createElement("code");
    const time = document.createElement("span");
    const file = new URL(entry.name).pathname.split("/").at(-1);
    name.textContent = file || kind;
    let phase = "Before Play";
    if (autoplay) phase = "Automatic";
    else if (entry.startTime >= playAt) phase = "After Play";
    else if (entry.startTime >= inViewAt) phase = "In view · before Play";
    const size = entry.transferSize || entry.encodedBodySize ? formatKiB(entry.transferSize) : "size hidden";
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
