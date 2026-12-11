import { expect, test, type Page } from "@playwright/test";
import { videoResourceKind } from "../../public/product-video/delivery.js";

const stageSelector = "[data-video-stage]";
const mediaRequest = (url: string) => videoResourceKind(url) === "media";

function trackRequests(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => urls.push(request.url()));
  return urls;
}

async function openVideoMode(page: Page, label: string, route: string) {
  await page.goto("/product-video");
  const option = page.getByRole("navigation", { name: "Compare video delivery" }).getByRole("link", { name: label, exact: true });
  await option.click();
  await expect(page).toHaveURL(new RegExp(`/product-video/${route}$`));
  await expect(option).toHaveAttribute("aria-current", "page");
}

test("keeps the poster and controls in place while the first MP4 request is held", async ({ page }) => {
  const requests = trackRequests(page);
  const mp4 = (url: URL) => mediaRequest(url.href) && url.pathname.endsWith(".mp4");
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(mp4, async (route) => { await held; await route.continue(); });

  const stage = page.locator(stageSelector);
  const poster = stage.locator(".product-video-poster");
  const play = stage.getByRole("button", { name: "Play Video", exact: true });
  const dimensions = () => stage.evaluate((element) => {
    const { width, height, top } = element.getBoundingClientRect();
    return { width, height, top: Math.round(top + scrollY) };
  });

  try {
    await page.goto("/product-video");
    await expect(page.getByRole("link", { name: "View source" })).toHaveAttribute("href", "https://github.com/cloudinary-community/cloudinary-visual-commerce/tree/main/apps/storefront");
    await expect(play).toBeVisible();
    await expect.poll(() => poster.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('[data-video-metric="before-media"]')).toHaveText("0 KiB · 0 requests");
    expect(requests.filter(mediaRequest)).toEqual([]);
    expect(requests.some((url) => url.endsWith("/player.min.js"))).toBe(true);
    expect(requests.some((url) => url.endsWith("/player-full.min.js"))).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

    await play.scrollIntoViewIfNeeded();
    const before = await dimensions();
    const requested = page.waitForRequest((request) => mp4(new URL(request.url())));
    await play.click();
    expect((await requested).url()).toMatch(/c_limit,w_\d+/);
    await expect(stage).toHaveAttribute("data-video-state", "starting");
    await expect(stage.getByText("Loading video…", { exact: true })).toBeVisible();
    await expect(poster).toHaveCSS("opacity", "1");
    expect(await dimensions()).toEqual(before);

    release();
    await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
    await expect(poster).toHaveCSS("opacity", "0");
    expect(await dimensions()).toEqual(before);
    await expect(page.locator('[data-video-metric="decoded"]')).toHaveText(/^\d+ × \d+ px$/);
    await expect(stage.getByText(/A white electric sedan drives along a coastal road/)).toBeVisible();
    await expect(page.locator('[data-video-metric="after-player"]')).toContainText(/\d+ requests?/);
    await page.getByText("Open the request timeline", { exact: true }).click();
    await expect(page.locator("[data-video-requests]")).toContainText("After Play");
  } finally {
    release();
  }
});

test("the viewport tab shows feedback during slow player loading and waits for Play", async ({ page }) => {
  const requests = trackRequests(page);
  const stage = page.locator(stageSelector);
  await openVideoMode(page, "Load when visible", "scroll");
  await expect(page.locator("[data-player-shell-ready]")).toBeAttached();
  expect(await stage.evaluate((element) => element.getBoundingClientRect().top >= innerHeight)).toBe(true);
  await expect(page.locator("[data-player-ready]")).toHaveCount(0);
  expect(requests.filter(mediaRequest)).toEqual([]);

  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  // The initial lightweight entry is already loaded. Hold the modules fetched on scroll.
  const isPlayerCode = (url: URL) => videoResourceKind(url.href) === "player";
  await page.route(isPlayerCode, async (route) => { await held; await route.continue(); });

  try {
    const playerRequested = page.waitForRequest((request) => isPlayerCode(new URL(request.url())));
    await page.getByRole("link", { name: "Scroll to the video", exact: true }).click();
    await playerRequested;
    await expect(page).toHaveURL(/#watch$/);
    await expect(stage).toHaveAttribute("data-player-state", "loading");
    await expect(stage.getByText("Loading player controls…", { exact: true })).toBeVisible();
    await expect(stage.getByRole("button", { name: "Play Video", exact: true })).toBeHidden();
    expect(requests.filter(mediaRequest)).toEqual([]);

    release();
    await expect(page.locator("[data-video-status]")).toContainText("Player loaded in view.", { timeout: 15_000 });
    await expect(stage).toHaveAttribute("data-player-state", "ready");
    const play = stage.getByRole("button", { name: "Play Video", exact: true });
    await expect(play).toBeVisible();
    expect(requests.filter(mediaRequest)).toEqual([]);
    await expect(page.locator('[data-video-metric="before-media"]')).toHaveText("0 KiB · 0 requests");

    const requested = page.waitForRequest((request) => mediaRequest(request.url()));
    await play.click();
    expect((await requested).url()).toMatch(/\.mp4\?/);
    await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
    await stage.getByRole("button", { name: "Pause", exact: true }).and(stage.locator(".vjs-play-control")).click();
    await expect(page.locator("[data-video-status]")).toContainText("Video paused.");
    await page.getByText("Open the request timeline", { exact: true }).click();
    await expect(page.locator("[data-video-requests]")).toContainText("In view · before Play");
  } finally {
    release();
  }
});

test("streams an HLS manifest and segments after play without progressive breakpoints", async ({ page }) => {
  const requests = trackRequests(page);
  const stage = page.locator(stageSelector);
  await openVideoMode(page, "Adaptive streaming", "adaptive");
  const play = stage.getByRole("button", { name: "Play Video", exact: true });
  await expect(play).toBeVisible();
  expect(requests.filter(mediaRequest)).toEqual([]);

  const manifest = page.waitForResponse((response) => /\/sp_auto\/v\d+\/.+\.m3u8$/.test(new URL(response.url()).pathname));
  await play.click();
  expect(await (await manifest).text()).toContain("#EXT-X-STREAM-INF");
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
  const media = requests.filter(mediaRequest);
  expect(media.some((url) => /\/(?:[^/]+)\.(?:mp4dv|m4s|ts)$/.test(new URL(url).pathname))).toBe(true);
  expect(media.every((url) => !url.includes("c_limit,w_"))).toBe(true);
  await expect(page.locator('[data-video-metric="after-media"]')).toContainText(/\d+ requests?/);
});

test("the eager tab loads the full player up front but waits to request the original-width MP4", async ({ page }) => {
  const requests = trackRequests(page);
  await openVideoMode(page, "Eager player", "original");
  const stage = page.locator(stageSelector);
  await expect(stage).toHaveAttribute("data-player-state", "ready");
  expect(requests.some((url) => url.endsWith("/player-full.min.js"))).toBe(true);
  expect(requests.filter(mediaRequest)).toEqual([]);

  const requested = page.waitForRequest((request) => mediaRequest(request.url()));
  await stage.getByRole("button", { name: "Play Video", exact: true }).click();
  const url = (await requested).url();
  expect(new URL(url).pathname).toMatch(/\.mp4$/);
  expect(url).not.toContain("c_limit,w_");
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
  await expect(page.locator('[data-video-metric="selected"]')).toHaveText("Original-width MP4");

  const click = page.getByRole("link", { name: "Play on click", exact: true });
  await click.click();
  await expect(page).toHaveURL(/\/product-video$/);
  await expect(click).toHaveAttribute("aria-current", "page");
});

test("the large-poster lab downloads a wider still without loading video", async ({ page }) => {
  const requests = trackRequests(page);
  const stage = page.locator(stageSelector);
  const poster = stage.locator("img");
  const width = () => poster.evaluate((image) => (image as HTMLImageElement).naturalWidth);
  await page.goto("/product-video");
  await expect.poll(width).toBe(848);
  const before = await stage.boundingBox();

  await page.getByRole("link", { name: "Oversized poster", exact: true }).click();
  await expect(page).toHaveURL(/\/product-video\/large-poster$/);
  await expect.poll(width).toBeGreaterThan(848);
  const after = await stage.boundingBox();
  expect(after?.width).toBe(before?.width);
  expect(after?.height).toBe(before?.height);
  expect(requests.filter(mediaRequest)).toEqual([]);
});

test("serves the click-to-play example without the Next.js runtime", async ({ page }) => {
  const requests = trackRequests(page);
  await page.goto("/product-video-html/index.html");
  const stage = page.locator(stageSelector);
  const play = stage.getByRole("button", { name: "Play Video", exact: true });
  await expect(play).toBeVisible();
  expect(requests.some((url) => new URL(url).pathname.startsWith("/_next/"))).toBe(false);
  expect(requests.filter(mediaRequest)).toEqual([]);
  await play.click();
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });

  const adaptive = page.getByRole("link", { name: "Try adaptive streaming" });
  const mediaBeforeSwitch = requests.filter(mediaRequest).length;
  await adaptive.click();
  await expect(adaptive).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "Play a short MP4" })).not.toHaveAttribute("aria-current", "page");
  expect(requests.filter(mediaRequest)).toHaveLength(mediaBeforeSwitch);
  const manifest = page.waitForRequest((request) => new URL(request.url()).pathname.endsWith(".m3u8"));
  await play.click();
  expect((await manifest).url()).toContain("sp_auto");
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
});

test("the autoplay lab makes a video request without a Play click", async ({ page }) => {
  await page.goto("/product-video");
  const requested = page.waitForRequest((request) => mediaRequest(request.url()));
  await page.getByRole("link", { name: "Above-the-fold autoplay", exact: true }).click();
  expect((await requested).url()).toMatch(/\.mp4\?/);
  const stage = page.locator(stageSelector);
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
  expect(await stage.locator("video").evaluate((video) => (video as HTMLVideoElement).muted)).toBe(true);
  await expect(page.locator("[data-before-play-label]")).toHaveText("On arrival");
});

test("the autoplay trial respects reduced motion", async ({ page }) => {
  const requests = trackRequests(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/product-video/autoplay");
  await expect(page.getByText("Autoplay is disabled because your device prefers reduced motion.")).toBeVisible();
  await expect(page.locator("[data-player-ready]")).toBeAttached();
  expect(requests.filter(mediaRequest)).toEqual([]);
  expect(requests.some((url) => url.endsWith("/player-full.min.js"))).toBe(true);
});
