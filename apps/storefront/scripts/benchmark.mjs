import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { platform, arch } from "node:os";
import { chromium } from "@playwright/test";

export const PROFILES = [
  {
    id: "mobile",
    label: "Throttled phone (emulated)",
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    cpuSlowdown: 4,
    network: { latency: 150, downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8 },
  },
  {
    id: "desktop",
    label: "Fast desktop (emulated viewport)",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    isMobile: false,
    cpuSlowdown: 1,
    network: { latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
  },
];

export function parseArguments(args) {
  const options = { url: "http://127.0.0.1:3100", runs: 5, windowMs: 10_000, timeoutMs: 45_000, output: "benchmark-results.json", profiles: ["mobile", "desktop"] };
  const names = new Map([["--url", "url"], ["--runs", "runs"], ["--window-ms", "windowMs"], ["--timeout-ms", "timeoutMs"], ["--output", "output"], ["--profile", "profiles"]]);
  for (let i = 0; i < args.length; i += 2) {
    const key = names.get(args[i]);
    if (!key || !args[i + 1]) throw new Error("Use --url URL --runs N --output FILE [--profile mobile|desktop|all] [--window-ms N] [--timeout-ms N].");
    options[key] = ["runs", "windowMs", "timeoutMs"].includes(key) ? Number(args[i + 1]) : args[i + 1];
  }
  const url = new URL(options.url);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("Use a public HTTP(S) page URL without credentials, query parameters or a fragment.");
  }
  if (!Number.isInteger(options.runs) || options.runs < 1 || options.runs > 30) throw new Error("Runs must be between 1 and 30.");
  if (!Number.isInteger(options.windowMs) || options.windowMs < 2000 || options.windowMs > 60_000) throw new Error("Observation window must be 2000–60000 ms.");
  if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < options.windowMs || options.timeoutMs > 120_000) throw new Error("Timeout must be at least the observation window and at most 120000 ms.");
  if (typeof options.profiles === "string") options.profiles = options.profiles === "all" ? ["mobile", "desktop"] : [options.profiles];
  if (options.profiles.some((id) => !PROFILES.some((profile) => profile.id === id))) throw new Error("Profile must be mobile, desktop or all.");
  return { ...options, url: url.href, output: resolve(options.output) };
}

export function median(values) {
  const ordered = values.filter((value) => typeof value === "number" && Number.isFinite(value)).toSorted((a, b) => a - b);
  if (!ordered.length) return null;
  const center = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[center] : (ordered[center - 1] + ordered[center]) / 2;
}

export function summarize(runs) {
  const groups = new Map();
  for (const run of runs) {
    const key = `${run.profile}/${run.mode}/${run.cache}`;
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }
  return [...groups.values()].map((group) => {
    const valid = group.filter((run) => run.status === "valid");
    const metric = (read) => median(valid.map(read));
    const readers = {
      lcpMs: (run) => run.lcp?.startTimeMs,
      loadMs: (run) => run.navigation?.loadEventEndMs,
      ttfbMs: (run) => run.navigation?.ttfbMs,
      heroRequestStartMs: (run) => run.hero?.resourceTiming?.requestStartMs || null,
      imageNetworkTransferBytes: (run) => run.totals?.imageNetworkTransferBytes,
      imageEncodedBodyBytes: (run) => run.totals?.imageEncodedBodyBytes,
      cls: (run) => run.cls?.value,
    };
    return {
      profile: group[0].profile, mode: group[0].mode, cache: group[0].cache,
      validRuns: valid.length, totalRuns: group.length,
      medians: Object.fromEntries(Object.entries(readers).map(([name, read]) => [name, metric(read)])),
      metricSamples: Object.fromEntries(Object.entries(readers).map(([name, read]) => [name, valid.filter((run) => typeof read(run) === "number" && Number.isFinite(read(run))).length])),
    };
  });
}

// Runs before application code, independently of the app's own instrumentation.
function installObservers() {
  const state = { lcp: [], shifts: [], support: {} };
  window.__cookbookBenchmark = state;
  for (const type of ["largest-contentful-paint", "layout-shift"]) {
    state.support[type] = PerformanceObserver.supportedEntryTypes.includes(type);
    if (!state.support[type]) continue;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (type === "largest-contentful-paint") {
          state.lcp.push({
            startTimeMs: entry.startTime, renderTimeMs: entry.renderTime, loadTimeMs: entry.loadTime,
            size: entry.size, url: entry.url || null,
            element: entry.element ? {
              tag: entry.element.tagName.toLowerCase(), id: entry.element.id || null,
              asset: entry.element.getAttribute("data-product-image"),
              hero: entry.element.getAttribute("data-hero-image") === "true",
            } : null,
          });
        } else if (!entry.hadRecentInput) {
          state.shifts.push({ startTimeMs: entry.startTime, value: entry.value });
        }
      }
    }).observe({ type, buffered: true });
  }
}

function capturePage() {
  const state = window.__cookbookBenchmark;
  const navigation = performance.getEntriesByType("navigation")[0];
  const resources = performance.getEntriesByType("resource");
  const timing = (resource) => resource ? {
    startTimeMs: resource.startTime, requestStartMs: resource.requestStart,
    responseStartMs: resource.responseStart, responseEndMs: resource.responseEnd,
    durationMs: resource.duration, transferSize: resource.transferSize,
    encodedBodySize: resource.encodedBodySize, decodedBodySize: resource.decodedBodySize,
    initiatorType: resource.initiatorType, deliveryType: resource.deliveryType || null,
  } : null;
  const images = [...document.querySelectorAll("img[data-product-image]")].map((image) => {
    const box = image.getBoundingClientRect();
    // Ignore an aborted zero-body entry when the same URL subsequently completed.
    // Reuse the first exposed complete body, not a later cached duplicate.
    const resource = resources.find((item) => item.name === image.currentSrc && item.encodedBodySize > 0)
      ?? resources.find((item) => item.name === image.currentSrc && item.responseEnd > 0);
    const selectedWidth = image.currentSrc.match(/(?:[,/])w_(\d+)(?=[,/])/);
    return {
      asset: image.getAttribute("data-product-image"), hero: image.getAttribute("data-hero-image") === "true",
      currentSrc: image.currentSrc, complete: image.complete && image.naturalWidth > 0,
      naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
      renderedWidth: box.width, renderedHeight: box.height,
      inViewport: box.bottom > 0 && box.right > 0 && box.top < innerHeight && box.left < innerWidth,
      selectedWidth: selectedWidth ? Number(selectedWidth[1]) : null,
      loading: image.loading, fetchPriority: image.fetchPriority, sizes: image.sizes,
      resourceTiming: timing(resource),
    };
  });
  let cls = 0;
  let session = 0;
  let sessionStart = 0;
  let previous = 0;
  for (const shift of state.shifts) {
    if (shift.startTimeMs - previous < 1000 && shift.startTimeMs - sessionStart < 5000) session += shift.value;
    else { sessionStart = shift.startTimeMs; session = shift.value; }
    previous = shift.startTimeMs;
    cls = Math.max(cls, session);
  }
  return {
    sampledAtMs: performance.now(), devicePixelRatio: window.devicePixelRatio,
    navigation: navigation ? {
      ttfbMs: navigation.responseStart, requestStartMs: navigation.requestStart,
      responseStartMs: navigation.responseStart, domContentLoadedMs: navigation.domContentLoadedEventEnd,
      loadEventEndMs: navigation.loadEventEnd, type: navigation.type,
    } : null,
    lcp: state.lcp.at(-1) ?? null, lcpCandidates: state.lcp,
    cls: { value: state.support["layout-shift"] ? cls : null, shifts: state.shifts },
    support: state.support, images,
  };
}

export function attachNetworkCollector(cdp) {
  // Request-ID accounting intentionally counts a reused image only when a real request occurs.
  const requests = new Map();
  cdp.on("Network.requestWillBeSent", (event) => {
    const previous = requests.get(event.requestId);
    if (event.redirectResponse && previous) requests.set(`${event.requestId}:redirect:${event.timestamp}`, { ...previous, status: event.redirectResponse.status, redirected: true });
    requests.set(event.requestId, {
      requestId: event.requestId, url: event.request.url, type: event.type,
      startTimestamp: event.timestamp, status: null, mimeType: null, contentType: null,
      fromDiskCache: false, fromServiceWorker: false, servedFromCache: false,
      networkTransferBytes: null, receivedDecodedBodyBytes: 0, receivedEncodedBodyBytes: 0,
      finished: false, failed: false,
    });
  });
  cdp.on("Network.responseReceived", ({ requestId, response, type }) => {
    const request = requests.get(requestId);
    if (!request) return;
    requests.set(requestId, {
      ...request, type, status: response.status, mimeType: response.mimeType,
      contentType: Object.entries(response.headers).find(([name]) => name.toLowerCase() === "content-type")?.[1] ?? null,
      fromDiskCache: response.fromDiskCache ?? false, fromServiceWorker: response.fromServiceWorker ?? false,
      protocol: response.protocol,
    });
  });
  cdp.on("Network.requestServedFromCache", ({ requestId }) => {
    const request = requests.get(requestId);
    if (request) requests.set(requestId, { ...request, servedFromCache: true });
  });
  cdp.on("Network.dataReceived", ({ requestId, dataLength, encodedDataLength }) => {
    const request = requests.get(requestId);
    if (request) requests.set(requestId, {
      ...request,
      receivedDecodedBodyBytes: request.receivedDecodedBodyBytes + dataLength,
      receivedEncodedBodyBytes: request.receivedEncodedBodyBytes + encodedDataLength,
    });
  });
  cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength, timestamp }) => {
    const request = requests.get(requestId);
    if (request) requests.set(requestId, { ...request, finished: true, networkTransferBytes: encodedDataLength, endTimestamp: timestamp });
  });
  cdp.on("Network.loadingFailed", ({ requestId, errorText, canceled }) => {
    const request = requests.get(requestId);
    if (request) requests.set(requestId, { ...request, failed: true, errorCode: errorText.match(/^net::[A-Z_]+$/)?.[0] ?? "NETWORK_ERROR", canceled: canceled ?? false });
  });
  return () => [...requests.values()];
}

export function getLcpBreakdown(snapshot) {
  const hero = snapshot.images.find((image) => image.hero);
  const lcp = snapshot.lcp;
  if (!lcp || !hero?.resourceTiming || !snapshot.navigation || lcp.url !== hero.currentSrc || !lcp.element?.hero) return null;
  const timing = hero.resourceTiming;
  // Cross-origin timing may be redacted. A zero responseEnd is not evidence of speed.
  if (!timing.requestStartMs || !timing.responseEndMs || timing.responseEndMs > lcp.startTimeMs) return null;
  const ttfbMs = snapshot.navigation.ttfbMs;
  const loadStart = Math.max(ttfbMs, timing.requestStartMs);
  const loadEnd = Math.max(loadStart, timing.responseEndMs);
  return {
    ttfbMs, loadDelayMs: loadStart - ttfbMs,
    loadDurationMs: loadEnd - loadStart,
    renderDelayMs: Math.max(0, lcp.startTimeMs - loadEnd),
  };
}

async function measure(page, context, profile, mode, cache, repeat, options) {
  const cdp = await context.newCDPSession(page);
  const readRequests = attachNetworkCollector(cdp);
  const pageErrors = [];
  const onError = () => pageErrors.push("PAGE_SCRIPT_ERROR");
  page.on("pageerror", onError);
  await cdp.send("Network.enable");
  // Context creation already blocks service workers. CDP's additional bypass
  // changes image request behavior in Chromium; do not layer it onto this test.
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile.cpuSlowdown });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, ...profile.network });
  if (cache === "cold") await cdp.send("Network.clearBrowserCache");
  const url = new URL(options.url);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/${mode}`;
  const issues = [];
  const warnings = [];
  let snapshot = null;
  let httpStatus = null;
  const startedAt = Date.now();
  try {
    const response = await page.goto(url.href, { waitUntil: "commit", timeout: options.timeoutMs });
    httpStatus = response?.status() ?? null;
    if (httpStatus !== 200) issues.push("PAGE_HTTP_STATUS_NOT_200");
    await page.waitForTimeout(Math.max(0, options.windowMs - (Date.now() - startedAt)));
    snapshot = await page.evaluate(capturePage);
  } catch {
    issues.push("NAVIGATION_OR_CAPTURE_FAILED");
  }
  const observedRequests = readRequests();
  const requests = observedRequests.filter((request) => {
    try { return new URL(request.url).hostname === "res.cloudinary.com" && (request.type === "Image" || request.mimeType?.startsWith("image/") || request.failed); }
    catch { return false; }
  });
  const failedStaticResources = observedRequests.filter((request) => {
    try {
      const asset = new URL(request.url);
      if (asset.origin !== url.origin || !asset.pathname.startsWith("/_next/static/")) return false;
      const wrongMime = (asset.pathname.endsWith(".css") && request.mimeType !== "text/css") || (asset.pathname.endsWith(".js") && !request.mimeType?.includes("javascript"));
      return request.failed || request.status >= 400 || !request.finished || wrongMime;
    } catch { return false; }
  }).map(({ url, status, errorCode, finished, mimeType }) => ({ url, status, errorCode, finished, mimeType }));
  page.off("pageerror", onError);
  await cdp.detach();
  const hero = snapshot?.images.find((image) => image.hero) ?? null;
  if (!snapshot?.navigation?.loadEventEndMs) issues.push("DOCUMENT_LOAD_NOT_FINISHED");
  if (!hero?.complete) issues.push("HERO_NOT_LOADED");
  if (!snapshot?.lcp) issues.push("NO_LCP_CANDIDATE");
  const recoveredCancellations = requests.filter((request) => request.failed && request.canceled && request.errorCode === "net::ERR_ABORTED" && request.status === null && request.receivedEncodedBodyBytes === 0 && request.receivedDecodedBodyBytes === 0 && requests.some((other) => other.url === request.url && other.finished && other.status === 200) && snapshot?.images.some((image) => image.currentSrc === request.url && image.complete));
  if (requests.some((request) => (request.failed && !recoveredCancellations.includes(request)) || request.status >= 400)) issues.push("IMAGE_REQUEST_FAILED");
  if (recoveredCancellations.length) warnings.push("RECOVERED_CANCELED_IMAGE_REQUESTS_TRANSFER_UNKNOWN");
  if (requests.some((request) => !request.finished && !request.failed && !request.redirected)) issues.push("IMAGE_REQUEST_NOT_FINISHED");
  if (snapshot?.images.some((image) => image.inViewport && !image.complete)) issues.push("VISIBLE_IMAGE_NOT_LOADED");
  if (pageErrors.length) issues.push("PAGE_SCRIPT_ERROR");
  if (failedStaticResources.length) issues.push("STATIC_ASSET_FAILED_OR_UNFINISHED");
  const finished = requests.filter((request) => request.finished);
  const uniqueUrls = new Set(requests.map((request) => request.url));
  // For encoded body totals, resource entries are unique requests, not one copy per <img>.
  const resourceByUrl = new Map();
  for (const image of snapshot?.images ?? []) {
    if (image.resourceTiming?.encodedBodySize > 0) resourceByUrl.set(image.currentSrc, image.resourceTiming.encodedBodySize);
  }
  const loadedUrls = new Set(snapshot?.images.filter((image) => image.complete).map((image) => image.currentSrc) ?? []);
  const allBodiesKnown = loadedUrls.size > 0 && [...loadedUrls].every((url) => resourceByUrl.has(url));
  const valid = issues.length === 0;
  return {
    repeat, profile: profile.id, mode, cache, status: valid ? "valid" : "incomplete", issues, warnings,
    url: url.href, httpStatus, startedAt: new Date(startedAt).toISOString(),
    ...snapshot, hero,
    lcp: snapshot?.lcp ? { ...snapshot.lcp, heroIsLcp: snapshot.lcp.element?.hero === true && snapshot.lcp.url === hero?.currentSrc, breakdown: getLcpBreakdown(snapshot) } : null,
    requests, failedStaticResources,
    totals: {
      imageRequestCount: requests.length, uniqueImageUrlCount: uniqueUrls.size,
      loadedImageElements: snapshot?.images.filter((image) => image.complete).length ?? 0,
      canceledImageRequests: recoveredCancellations.length,
      completedImageTransferBytes: finished.reduce((sum, request) => sum + request.networkTransferBytes, 0),
      imageNetworkTransferBytes: valid && !recoveredCancellations.length ? finished.reduce((sum, request) => sum + request.networkTransferBytes, 0) : null,
      encodedBodyCoverage: { loadedUniqueUrls: loadedUrls.size, measuredUniqueUrls: resourceByUrl.size },
      imageEncodedBodyBytes: valid && allBodiesKnown ? [...resourceByUrl.values()].reduce((sum, value) => sum + value, 0) : null,
    },
  };
}

export async function runBenchmark(options) {
  const browser = await chromium.launch();
  const runs = [];
  try {
    for (const profile of PROFILES.filter((item) => options.profiles.includes(item.id))) {
      for (let repeat = 1; repeat <= options.runs; repeat++) {
        const modes = repeat % 2 ? ["original", "optimized"] : ["optimized", "original"];
        for (const mode of modes) {
          const context = await browser.newContext({ viewport: profile.viewport, deviceScaleFactor: profile.deviceScaleFactor, isMobile: profile.isMobile, hasTouch: profile.isMobile, serviceWorkers: "block" });
          try {
            await context.addInitScript(installObservers);
            const page = await context.newPage();
            for (const cache of ["cold", "warm"]) {
              const run = await measure(page, context, profile, mode, cache, repeat, options);
              runs.push(run);
              console.log(`${profile.id} ${mode} ${cache} ${repeat}/${options.runs}: ${run.status}`);
            }
          } finally { await context.close(); }
        }
      }
    }
    return {
      schemaVersion: 1, generatedAt: new Date().toISOString(), targetUrl: options.url,
      environment: { browser: browser.version(), node: process.version, platform: platform(), architecture: arch() },
      method: {
        runsPerGroup: options.runs, observationWindowMs: options.windowMs, navigationTimeoutMs: options.timeoutMs,
        interaction: "No scrolling or input. Fixed initial-viewport observation window from navigation initiation; commit delays can overrun the window and sampledAtMs records the actual cutoff.",
        lcp: "Last buffered LCP candidate at capture; laboratory observation, not field Core Web Vitals or a lifetime final LCP.",
        cold: "Fresh browser context and cleared browser HTTP cache; cache remains enabled. DNS, connections, host load and Cloudinary/hosting CDN cache are not controlled.",
        warm: "Second document navigation to the same mode in the same page/context immediately after its cold navigation. Cache flags are recorded, not assumed.",
        networkBytes: "Sum of CDP Network.loadingFinished encodedDataLength once per actual Cloudinary image request ID. Includes protocol/header overhead; zero from cache is not a zero-byte image. If duplicate image requests are canceled then recovered, timing can remain valid but exact total transfer is null; completedImageTransferBytes is only the observed finished-request subtotal.",
        encodedBodyBytes: "Sum of nonzero Resource Timing encodedBodySize once per selected URL, not per image element. A separately named payload-size view, not network transfer. Missing/redacted sizes are null.",
        failures: "All attempts retained. Failed/unfinished Next.js static assets also invalidate a sample. Incomplete runs have null totals and are excluded from medians; validRuns/totalRuns must accompany claims.",
        caveats: ["No cache-busting query parameters and no CDN purge; first derivative generation may be included.", "Browser emulation is not a physical phone or a controlled network appliance.", "Initial-viewport workload only; lazy images not loaded by the browser are not forced to load.", "No conversion lift or field Core Web Vitals inference.", "Record the source commit/deploy alongside this file before publication."],
      },
      profiles: PROFILES.filter((profile) => options.profiles.includes(profile.id)),
      summaries: summarize(runs), runs,
    };
  } finally { await browser.close(); }
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const result = await runBenchmark(options);
  await mkdir(dirname(options.output), { recursive: true });
  await writeFile(options.output, `${JSON.stringify(result, null, 2)}\n`);
  console.log(`Saved ${result.runs.length} attempts; ${result.runs.filter((run) => run.status === "valid").length} valid. Review raw data and method before making claims.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(() => {
    console.error("Benchmark stopped. Check the public URL, installed Chromium and output path; no raw diagnostics or credentials printed.");
    process.exitCode = 1;
  });
}
