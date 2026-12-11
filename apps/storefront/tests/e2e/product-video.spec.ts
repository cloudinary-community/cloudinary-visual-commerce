import { expect, test, type Page } from "@playwright/test";
import { videoResourceKind } from "../../public/product-video/delivery.js";

const stageSelector = "[data-video-stage]";
const mediaRequest = (url: string) => videoResourceKind(url) === "media";

function trackRequests(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => urls.push(request.url()));
  return urls;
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

test("loads the full player in view without starting the video", async ({ page }) => {
  const requests = trackRequests(page);
  const stage = page.locator(stageSelector);
  await page.goto("/product-video/scroll");
  await expect(page.locator("[data-player-shell-ready]")).toBeAttached();
  expect(await stage.evaluate((element) => element.getBoundingClientRect().top >= innerHeight)).toBe(true);
  await expect(page.locator("[data-player-ready]")).toHaveCount(0);
  expect(requests.filter(mediaRequest)).toEqual([]);

  await stage.scrollIntoViewIfNeeded();
  await expect(page.locator("[data-player-ready]")).toBeAttached();
  expect(requests.filter(mediaRequest)).toEqual([]);
  const requested = page.waitForRequest((request) => mediaRequest(request.url()));
  await stage.getByRole("button", { name: "Play Video", exact: true }).click();
  expect((await requested).url()).toMatch(/\.mp4\?/);
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
});

test("streams an HLS manifest and segments after play without progressive breakpoints", async ({ page }) => {
  const requests = trackRequests(page);
  const stage = page.locator(stageSelector);
  await page.goto("/product-video/adaptive");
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
