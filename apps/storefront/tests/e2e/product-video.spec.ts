import { expect, test, type Page, type Request } from "@playwright/test";
import { LONG_VIDEO, VIDEO, isAutomaticVideo, playerOptions, videoResourceKind } from "../../public/product-video/delivery.js";

const stageSelector = "[data-video-stage]";
const kind = (url: string) => videoResourceKind(url);
const isMedia = (request: Request) => kind(request.url()) === "media" && request.method() === "GET";
const isFormatCheck = (request: Request) => kind(request.url()) === "media" && request.method() === "HEAD";
const isAutoVideo = (url: URL) => kind(url.href) === "media" && isAutomaticVideo(url.href);
const isWebFont = (request: Request) => /fonts\.(googleapis|gstatic)\.com$/.test(new URL(request.url()).hostname);
const isStreamingModule = (request: Request) => request.url().endsWith("/adaptive-streaming.min.js");
const isMasterPlaylist = (request: Request) => /\/sp_auto\/(?:[^/]+\/)*v\d+\/.*sneaker-detail-tour\.m3u8/.test(request.url()) && !/\/pg_\d+\//.test(request.url());
const isRenditionSegment = (request: Request) => /\/sp_auto\/pg_\d+\/.*sneaker-detail-tour\.(?:mp4dv|m4s|ts)/.test(request.url());
const chunks = (requests: Request[]) => requests.filter((request) => kind(request.url()) === "chunk").map((request) => new URL(request.url()).pathname.split("/").at(-1));

/** Every request the page makes, read from the browser's own network events. */
function trackRequests(page: Page) {
  const requests: Request[] = [];
  page.on("request", (request) => { requests.push(request); });
  return requests;
}

async function openVideoMode(page: Page, label: string, route: string) {
  await page.goto("/product-video");
  const option = page.getByRole("navigation", { name: "Compare video delivery" }).getByRole("link", { name: label, exact: true });
  await option.click();
  await expect(page).toHaveURL(new RegExp(`/product-video/${route}$`));
  await expect(option).toHaveAttribute("aria-current", "page");
}

test("Play on click shows the poster first and requests one sized, automatic-format video after Play", async ({ page }) => {
  const requests = trackRequests(page);
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route(isAutoVideo, async (route) => {
    if (route.request().method() === "GET") await held;
    await route.continue();
  });

  const stage = page.locator(stageSelector);
  const poster = stage.locator(".product-video-poster");
  const play = stage.getByRole("button", { name: "Play Video", exact: true });
  const dimensions = () => stage.evaluate((element) => {
    const { width, height, top } = element.getBoundingClientRect();
    return { width, height, top: Math.round(top + scrollY) };
  });

  try {
    await page.goto("/product-video");
    await expect(page.getByRole("heading", { name: VIDEO.title })).toBeVisible();
    await expect(play).toBeVisible();
    await expect.poll(() => poster.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    expect(await poster.evaluate((element: HTMLImageElement) => element.currentSrc)).toMatch(/\/so_0\/c_limit,w_\d+\/f_auto\/q_auto\//);
    await expect(page.locator('[data-video-metric="before-media"]')).toHaveText("0 KiB · none");
    expect(requests.filter(isMedia)).toEqual([]);
    expect(requests.some((request) => request.url().endsWith("/player.min.js"))).toBe(true);
    // Before Play, only the lightweight entry and its configuration chunk.
    expect(chunks(requests)).not.toContain("526.min.js");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);

    await play.scrollIntoViewIfNeeded();
    const before = await dimensions();
    const requested = page.waitForRequest((request) => isAutoVideo(new URL(request.url())) && request.method() === "GET");
    const delivered = page.waitForResponse((response) => isAutoVideo(new URL(response.url())) && response.request().method() === "GET" && response.ok());
    await play.click();
    expect((await requested).url()).toMatch(/c_limit,w_\d+/);
    expect(chunks(requests)).toContain("526.min.js");
    await expect(stage).toHaveAttribute("data-video-state", "starting");
    await expect(stage.getByText("Loading video…", { exact: true })).toBeVisible();
    await expect(poster).toHaveCSS("opacity", "1");
    expect(await dimensions()).toEqual(before);

    release();
    expect((await delivered).headers()["content-type"]).toMatch(/^video\//);
    await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
    await expect(poster).toHaveCSS("opacity", "0");
    expect(await dimensions()).toEqual(before);
    await expect(page.locator('[data-video-metric="decoded"]')).toHaveText(/^\d+ × \d+ px$/);
    await expect(page.locator('[data-video-metric="selected"]')).toHaveText(/^c_limit,w_\d+ · f_auto:video$/);
    await expect(stage.locator(".vjs-text-track-display")).toContainText(/white panel/, { timeout: 5_000 });
    await expect(page.locator('[data-video-metric="after-chunk"]')).toContainText(/\d+ requests?/);
    expect(requests.filter(isWebFont)).toEqual([]);
    await page.getByText("Open the request timeline", { exact: true }).click();
    await expect(page.locator("[data-video-requests]")).toContainText("After Play");
  } finally {
    release();
  }
});

test("the eager player is matched: same entry, poster and delivery, but the full player loads on arrival", async ({ page }) => {
  const requests = trackRequests(page);
  await openVideoMode(page, "Eager player", "original");
  const stage = page.locator(stageSelector);
  await expect(stage).toHaveAttribute("data-player-state", "ready");
  expect(requests.some((request) => request.url().endsWith("/player.min.js"))).toBe(true);
  expect(requests.some((request) => request.url().endsWith("/player-full.min.js"))).toBe(false);
  expect(chunks(requests)).toContain("526.min.js");
  expect(requests.filter(isMedia)).toEqual([]);
  await expect(page.locator('[data-video-metric="before-media"]')).toHaveText("0 KiB · none");

  const requested = page.waitForRequest(isMedia);
  await stage.getByRole("button", { name: "Play Video", exact: true }).click();
  const url = (await requested).url();
  expect(url).toMatch(/c_limit,w_\d+/);
  expect(isAutomaticVideo(url)).toBe(true);
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });

  const click = page.getByRole("link", { name: "Play on click", exact: true });
  await click.click();
  await expect(page).toHaveURL(/\/product-video$/);
  await expect(click).toHaveAttribute("aria-current", "page");
});

test("Load when visible loads the player in view, checks the format with HEAD and waits for Play to GET video", async ({ page }) => {
  const requests = trackRequests(page);
  const stage = page.locator(stageSelector);
  await openVideoMode(page, "Load when visible", "scroll");
  await expect(page.locator("[data-player-shell-ready]")).toBeAttached();
  expect(await stage.evaluate((element) => element.getBoundingClientRect().top >= innerHeight)).toBe(true);
  await expect(page.locator("[data-player-ready]")).toHaveCount(0);
  expect(requests.filter(isMedia)).toEqual([]);
  expect(chunks(requests)).not.toContain("526.min.js");

  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  // Hold the full-player chunk fetched on scroll, to see the loading state.
  const isFullPlayer = (url: URL) => url.pathname.endsWith("/526.min.js");
  await page.route(isFullPlayer, async (route) => { await held; await route.continue(); });

  try {
    const playerRequested = page.waitForRequest((request) => isFullPlayer(new URL(request.url())));
    await page.getByRole("link", { name: "Scroll to the video", exact: true }).click();
    await playerRequested;
    await expect(page).toHaveURL(/#watch$/);
    await expect(stage).toHaveAttribute("data-player-state", "loading");
    await expect(stage.getByText("Loading player controls…", { exact: true })).toBeVisible();
    await expect(stage.getByRole("button", { name: "Play Video", exact: true })).toBeHidden();

    release();
    await expect(page.locator("[data-video-status]")).toContainText("Player loaded in view.", { timeout: 15_000 });
    await expect(stage).toHaveAttribute("data-player-state", "ready");
    const play = stage.getByRole("button", { name: "Play Video", exact: true });
    await expect(play).toBeVisible();
    await page.waitForTimeout(1_000);
    expect(requests.filter(isMedia)).toEqual([]);
    await expect(page.locator('[data-video-metric="before-media"]')).toHaveText("0 KiB · none");

    const requested = page.waitForRequest(isMedia);
    await play.click();
    expect(isAutomaticVideo((await requested).url())).toBe(true);
    // A format check before Play carries headers only, never video data.
    await expect(page.locator('[data-video-metric="before-format-check"]')).toHaveText(/^(None|\d+ requests? · headers only)$/);
    expect(requests.filter(isFormatCheck).every((check) => check.method() === "HEAD")).toBe(true);
    await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
    await stage.getByRole("button", { name: "Pause", exact: true }).and(stage.locator(".vjs-play-control")).click();
    await expect(page.locator("[data-video-status]")).toContainText("Video paused.");
    await page.getByText("Open the request timeline", { exact: true }).click();
    await expect(page.locator("[data-video-requests]")).toContainText("In view · before Play");
  } finally {
    release();
  }
});

test("adaptive streaming plays the longer tour with HLS and keeps it free of progressive breakpoints", async ({ page }) => {
  const options = playerOptions("adaptive", "https://example.com/captions.vtt", false);
  expect(options.sourceTypes).toEqual(["hls"]);
  expect(options.breakpoints).toBe(false);
  expect(options.publicId).toBe(LONG_VIDEO?.publicId);
  expect(playerOptions("click", "https://example.com/captions.vtt", false).sourceTypes).toBeUndefined();

  await openVideoMode(page, "Adaptive streaming", "adaptive");
  const requests = trackRequests(page);
  await page.reload();
  const stage = page.locator(stageSelector);
  await expect(page.getByRole("heading", { name: LONG_VIDEO?.title ?? "", exact: true })).toBeVisible();
  const play = stage.getByRole("button", { name: "Play Video", exact: true });
  await expect(play).toBeVisible();
  await page.waitForTimeout(800);
  expect(requests.filter(isMedia)).toEqual([]);
  expect(requests.some(isStreamingModule)).toBe(false);

  const manifest = page.waitForRequest(isMasterPlaylist);
  await play.click();
  expect(new URL((await manifest).url()).pathname).not.toMatch(/[/,](?:w_|c_limit|ar_)/);
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 20_000 });
  expect(requests.some(isStreamingModule)).toBe(true);
  await expect.poll(() => requests.filter(isRenditionSegment).length, { timeout: 15_000 }).toBeGreaterThan(1);
  await expect(stage.locator(".vjs-text-track-display")).toContainText(/sneaker/i, { timeout: 10_000 });
});

test("the oversized poster changes only the poster width", async ({ page }) => {
  const stage = page.locator(stageSelector);
  const poster = stage.locator("img");
  const read = () => poster.evaluate((image: HTMLImageElement) => ({ natural: image.naturalWidth, src: image.currentSrc }));
  await page.goto("/product-video");
  await expect.poll(async () => (await read()).natural).toBeGreaterThan(0);
  const fitted = await read();
  const before = await stage.boundingBox();

  const requests = trackRequests(page);
  await page.getByRole("link", { name: "Oversized poster", exact: true }).click();
  await expect(page).toHaveURL(/\/product-video\/large-poster$/);
  await expect.poll(async () => (await read()).natural).toBe(VIDEO.width);
  const oversized = await read();
  expect(oversized.src.replace(/w_\d+/, "w_X")).toBe(fitted.src.replace(/w_\d+/, "w_X"));
  const after = await stage.boundingBox();
  expect(after?.width).toBe(before?.width);
  expect(after?.height).toBe(before?.height);
  expect(requests.filter(isMedia)).toEqual([]);
});

test("serves click, scroll and adaptive paths without the Next.js runtime", async ({ page }) => {
  const requests = trackRequests(page);
  await page.goto("/product-video-html/index.html");
  const stage = page.locator(stageSelector);
  const play = stage.getByRole("button", { name: "Play Video", exact: true });
  await expect(play).toBeVisible();
  expect(requests.some((request) => new URL(request.url()).pathname.startsWith("/_next/"))).toBe(false);
  expect(requests.filter(isMedia)).toEqual([]);
  await play.click();
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });

  await page.getByRole("link", { name: "Load when visible" }).click();
  await expect(page.getByRole("link", { name: "Load when visible" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-scroll-hint]")).toBeVisible();
  await expect(page.locator("[data-player-shell-ready]")).toBeAttached();
  await expect(page.locator("[data-player-ready]")).toHaveCount(0);
  await stage.scrollIntoViewIfNeeded();
  await expect(page.locator("[data-player-ready]")).toBeAttached({ timeout: 15_000 });

  await expect(page.getByRole("link", { name: "Adaptive streaming" })).toHaveAttribute("href", "./adaptive.html");
});

test("the copy-paste adaptive.html streams HLS with no width or aspect-ratio transformation", async ({ page }) => {
  const requests = trackRequests(page);
  await page.goto("/product-video-html/adaptive.html");
  const play = page.getByRole("button", { name: "Play Video", exact: true });
  await expect(play).toBeVisible();
  expect(requests.filter(isMedia)).toEqual([]);
  const manifest = page.waitForRequest(isMasterPlaylist);
  await play.click();
  expect(new URL((await manifest).url()).pathname).not.toMatch(/[/,](?:w_|c_limit|ar_)/);
  await expect.poll(() => requests.filter(isRenditionSegment).length, { timeout: 15_000 }).toBeGreaterThan(1);
  await expect(page.locator(".vjs-text-track-display")).toContainText(/sneaker/i, { timeout: 15_000 });
  expect(requests.filter(isWebFont)).toEqual([]);
});

for (const [file, scroll] of [["click.html", false], ["scroll.html", true]] as const) {
  test(`the copy-paste ${file} plays with captions and no build step`, async ({ page }) => {
    const requests = trackRequests(page);
    await page.goto(`/product-video-html/${file}`);
    const play = page.getByRole("button", { name: "Play Video", exact: true });
    if (scroll) {
      await page.waitForTimeout(800);
      expect(chunks(requests)).not.toContain("526.min.js");
      await play.scrollIntoViewIfNeeded();
      await expect.poll(() => chunks(requests)).toContain("526.min.js");
    }
    expect(requests.filter(isMedia)).toEqual([]);
    const requested = page.waitForRequest(isMedia);
    await play.click();
    expect((await requested).url()).toMatch(/c_limit,w_\d+/);
    await expect(page.locator(".vjs-text-track-display")).toContainText(/white panel/, { timeout: 15_000 });
    expect(requests.filter(isWebFont)).toEqual([]);
  });
}

test("Autoplay video requests video without a click, muted, and a Pause control stops it", async ({ page }) => {
  await page.goto("/product-video/original");
  const requested = page.waitForRequest(isMedia);
  await page.getByRole("link", { name: "Autoplay video", exact: true }).click();
  expect(isAutomaticVideo((await requested).url())).toBe(true);
  const stage = page.locator(stageSelector);
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
  expect(await stage.locator("video").evaluate((video) => (video as HTMLVideoElement).muted)).toBe(true);
  await expect(page.locator("[data-before-play-label]")).toHaveText("On arrival");
  await stage.hover();
  await stage.getByRole("button", { name: "Pause", exact: true }).and(stage.locator(".vjs-play-control")).click();
  expect(await stage.locator("video").evaluate((video) => (video as HTMLVideoElement).paused)).toBe(true);
});

test("Autoplay video respects reduced motion", async ({ page }) => {
  const requests = trackRequests(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/product-video/autoplay");
  await expect(page.getByText("Autoplay is off because your device prefers reduced motion.")).toBeVisible();
  await expect(page.locator("[data-player-ready]")).toBeAttached();
  await page.waitForTimeout(1_000);
  expect(requests.filter(isMedia)).toEqual([]);
});
