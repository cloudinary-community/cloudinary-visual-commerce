import { expect, test, type Page } from "@playwright/test";
import { TIERS } from "../../lib/product-gallery";

const gallery = ".pgw.galleryWrapper";
const thumbnails = ".thumbnailButton";
const mainImage = ".carouselItem img.imageCentered";

/** Console errors and uncaught exceptions, so each test can assert a clean page. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  return errors;
}

/** Full-size requests for the first image, ignoring thumbnails (200 px or less). */
function firstImageFiles(page: Page) {
  const files: string[] = [];
  page.on("request", (request) => {
    const width = Number(request.url().match(/[,/]w_(\d+)[,/]/)?.[1] ?? 0);
    if (request.url().includes("red_sneaker_1_three_quarter") && width > 200) files.push(request.url());
  });
  return files;
}

test.describe("plain HTML gallery", () => {
  test("shows the first image straight away, then the gallery reuses that file", async ({ page, request }) => {
    const html = await (await request.get("/product-gallery-html/index.html")).text();
    expect(html).toMatch(/<div id="shoe"[^>]*>\s*(?:<!--[\s\S]*?-->\s*)?<img[^>]+fetchpriority="high"/);
    const errors = trackErrors(page);
    const files = firstImageFiles(page);
    await page.goto("/product-gallery-html/index.html");
    await expect(page.locator(gallery)).toBeVisible();
    await expect(page.locator(mainImage).first()).toHaveJSProperty("complete", true);
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.spin.views.length);
    expect(new Set(files).size).toBe(1);
    expect(errors).toEqual([]);
  });

  test("switches tiers in one gallery and resets", async ({ page }) => {
    await page.goto("/product-gallery-html/index.html");
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.spin.views.length);
    await page.getByRole("button", { name: "Image only" }).click();
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.image.views.length);
    await page.getByRole("button", { name: "Optional 3D" }).click();
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.model.views.length);
    await expect(page.locator("#transcript")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.spin.views.length);
    await expect(page.locator(gallery)).toHaveCount(1);
  });

  test("zooms on click and opens a spin that is ready to turn", async ({ page }) => {
    await page.goto("/product-gallery-html/index.html");
    await page.locator(mainImage).first().click({ position: { x: 150, y: 150 } });
    await expect(page.locator(".zoomImageWrapper--zoomed img.zoomImg")).toHaveJSProperty("complete", true);
    await page.keyboard.press("Escape");
    await page.locator(`${thumbnails}[aria-label*="360"]`).click();
    await expect(page.locator('.spinWrapper[data-ready="true"]')).toBeVisible({ timeout: 30_000 });
  });

  test("keeps the first image when the gallery script can't load", async ({ page }) => {
    await page.route("https://product-gallery-v2.cloudinary.com/**", (route) => route.abort());
    await page.goto("/product-gallery-html/index.html");
    await expect(page.locator("#shoe > img")).toHaveJSProperty("complete", true);
    await expect(page.locator("#note")).toContainText("here’s the main image");
  });

  test("runs the minimal starter as published", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/product-gallery-html/starter.html");
    await expect(page.locator(thumbnails)).toHaveCount(3);
    await expect(page.locator(`${thumbnails}[aria-label*="360"]`)).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("Next.js gallery", () => {
  test("renders the gallery and first image on the server", async ({ request }) => {
    const response = await request.get("/product-gallery");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("galleryWrapper");
    expect(html).toContain("red_sneaker_1_three_quarter");
    expect(html).toContain("red_sneaker_360-36");
  });

  test("shows the first image and keeps one gallery across tier navigation", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/product-gallery");
    await expect(page.locator(mainImage).first()).toHaveCSS("opacity", "1");
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.spin.views.length);
    await expect(page.locator(`${gallery} [data-ready="true"]`).first()).toBeAttached();
    await page.locator(`${thumbnails}[aria-label*="from behind"]`).click();
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>(".carouselItem img.imageCentered")]
      .some((image) => image.currentSrc.includes("red_sneaker_4_rear") && image.complete && image.getBoundingClientRect().left >= 0 && image.getBoundingClientRect().left < innerWidth / 2))).toBe(true);
    await page.getByRole("link", { name: "Optional 3D", exact: true }).click();
    await expect(page).toHaveURL(/\/product-gallery\/model$/);
    await expect(page.locator(thumbnails)).toHaveCount(TIERS.model.views.length);
    await expect(page.locator(gallery)).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test("returns 404 for an unknown tier", async ({ request }) => {
    expect((await request.get("/product-gallery/unknown")).status()).toBe(404);
  });
});

test.describe("failure lab", () => {
  test("shows misordered frames, then the restored order", async ({ page }) => {
    const captions = page.locator(".strip figcaption");
    await page.goto("/product-gallery-html/lab/index.html?break=order");
    await expect(captions.first()).toBeVisible({ timeout: 30_000 });
    expect((await captions.allTextContents()).slice(0, 3)).toEqual(["-1", "-10", "-11"]);
    await expect(page.locator(".strip .jump").first()).toBeVisible();
    await page.goto("/product-gallery-html/lab/index.html?break=none");
    await expect(captions.first()).toBeVisible({ timeout: 30_000 });
    expect((await captions.allTextContents()).slice(0, 3)).toEqual(["-01", "-02", "-03"]);
    await expect(page.locator(".strip .jump")).toHaveCount(0);
    await expect(page.locator(`${thumbnails}[aria-label*="360"]`)).toBeVisible({ timeout: 30_000 });
  });
});
