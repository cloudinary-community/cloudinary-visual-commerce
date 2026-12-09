import { expect, test } from "@playwright/test";

test("loads the real product and switches delivery with a full navigation", async ({ page }) => {
  const proxiedImages: string[] = [];
  const failedStaticAssets: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path === "/_next/image" || path === "/.netlify/images") proxiedImages.push(path);
  });
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.startsWith("/_next/static/") && response.status() >= 400) {
      failedStaticAssets.push(new URL(response.url()).pathname);
    }
  });
  await page.goto("/?mode=optimized");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Optimize your product images for speed");
  await expect(page).toHaveTitle("Optimize your product images for speed with Cloudinary");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const health = await page.request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: "ok", checkpoint: "cookbook-03-foundation" });
  await expect(page.getByRole("link", { name: "View source" })).toHaveAttribute("href", "https://github.com/cloudinary-community/cloudinary-visual-commerce");
  const settings = page.getByRole("table", { name: "Delivery settings comparison" });
  await expect(settings.getByRole("columnheader", { name: "Optimized Viewing now", exact: true })).toBeVisible();
  await expect(page.getByText("Original source size", { exact: true })).toHaveCount(3);
  await expect(page.getByText("Delivered bytes (optimized)", { exact: true })).toHaveCount(3);
  await expect(page.getByText(/^Source:/)).toHaveCount(0);
  await expect(settings.getByText("Not measured yet", { exact: true })).toHaveCount(2);
  await expect(page.locator("figcaption").getByText("Not measured yet", { exact: true })).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  const hero = page.locator("[data-hero-image=true]");
  await expect.poll(() => hero.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await hero.getAttribute("srcset")).toContain("f_auto");
  expect(await hero.getAttribute("srcset")).toContain("q_auto");
  expect(await hero.getAttribute("srcset")).toContain("c_limit");
  await expect(hero).toHaveAttribute("loading", "eager");
  await expect(hero).toHaveAttribute("fetchpriority", "high");
  for (const image of await page.locator("[data-product-image]:not([data-hero-image])").all()) {
    await expect(image).toHaveAttribute("loading", "lazy");
  }
  const navigationRequest = page.waitForRequest((request) =>
    request.isNavigationRequest() && new URL(request.url()).searchParams.get("mode") === "original",
  );
  await page.getByRole("link", { name: "Original", exact: true }).click();
  await navigationRequest;
  await expect(page).toHaveURL(/mode=original/);
  await expect(page.getByTestId("delivery-mode")).toHaveText("original");
  await expect(settings.getByRole("columnheader", { name: "Original Viewing now", exact: true })).toBeVisible();
  await expect(page.getByText("Delivered bytes (original)", { exact: true })).toHaveCount(3);
  await expect(page.getByText("Original source size", { exact: true })).toHaveCount(3);
  await expect(settings.getByText("Not measured yet", { exact: true })).toHaveCount(2);
  await expect(page.locator("figcaption").getByText("Not measured yet", { exact: true })).toHaveCount(3);
  const original = page.locator("[data-hero-image=true]");
  await expect.poll(() => original.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await original.getAttribute("srcset")).toBeNull();
  expect(await original.getAttribute("src")).not.toMatch(/f_auto|q_auto|w_\d/);
  expect(proxiedImages).toEqual([]);
  expect(failedStaticAssets).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await expect(page.getByText("No benchmark runs published yet.", { exact: false })).toBeVisible();
});

test("handles unavailable media without a broken-image replacement", async ({ page }) => {
  const backgroundFetches: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith("https://res.cloudinary.com/") && request.resourceType() === "fetch") {
      backgroundFetches.push(request.url());
    }
  });
  await page.route("https://res.cloudinary.com/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByText("Image unavailable", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry image" }).first()).toBeVisible();
  expect(await page.locator("[data-hero-image=true]").count()).toBe(0);
  expect(backgroundFetches).toEqual([]);
  await page.unroute("https://res.cloudinary.com/**");
  await page.getByRole("button", { name: "Retry image" }).first().click();
  const hero = page.locator("[data-hero-image=true]");
  await expect.poll(() => hero.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test("supports keyboard mode switching and preserves image space", async ({ page }) => {
  await page.goto("/");
  const frame = page.locator("[data-image-state]").first();
  await expect(frame).toBeVisible();
  const box = await frame.boundingBox();
  expect(box).not.toBeNull();
  expect(Math.abs(box!.width - box!.height)).toBeLessThan(1);
  const original = page.getByRole("link", { name: "Original", exact: true });
  await original.focus();
  await expect(original).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/mode=original/);
  await expect(page.getByRole("link", { name: "Original", exact: true })).toHaveAttribute("aria-current", "page");
});
