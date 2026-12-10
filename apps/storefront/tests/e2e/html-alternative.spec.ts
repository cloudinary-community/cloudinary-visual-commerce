import { expect, test } from "@playwright/test";

test("plain HTML delivers responsive images without framework scripts or proxies", async ({ page }) => {
  const scripts: string[] = [];
  const proxies: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
    const path = new URL(request.url()).pathname;
    if (path === "/_next/image" || path === "/.netlify/images") proxies.push(path);
  });
  await page.goto("/image-speed-html/index.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Optimize your product images for speed");
  const productIntro = page.getByText("Explore three views of the same sneaker, from the full silhouette to the laces and stitching.", { exact: true });
  await expect(productIntro).toBeVisible();
  await expect(page.getByRole("link", { name: "Optimized", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow");
  const images = page.locator("[data-product-image]");
  await expect(images).toHaveCount(4);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(image).toHaveAttribute("width", "1000");
    await expect(image).toHaveAttribute("height", "1000");
    await expect(image).toHaveAttribute("sizes", /calc\(100vw - 48px\)/);
    const currentSource = await image.evaluate((element) => (element as HTMLImageElement).currentSrc);
    expect(currentSource).toMatch(/\/c_limit,w_(320|480|640|800|1000)\/f_auto\/q_auto\//);
    expect(await image.getAttribute("srcset")).not.toMatch(/(?:1200|1600|2048)w/);
  }
  const hero = page.locator("[data-hero-image]");
  await expect(hero).toHaveAttribute("loading", "eager");
  await expect(hero).toHaveAttribute("fetchpriority", "high");
  for (const image of await page.locator("[data-product-image]:not([data-hero-image])").all()) {
    await expect(image).toHaveAttribute("loading", "lazy");
  }
  // Netlify's HTML processing may normalize .html links to extensionless URLs.
  const navigation = page.waitForRequest((request) => request.isNavigationRequest() && /\/image-speed-html\/original(?:\.html)?$/.test(new URL(request.url()).pathname));
  await page.getByRole("link", { name: "Original", exact: true }).click();
  await navigation;
  await expect(page.getByRole("link", { name: "Original", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(productIntro).toBeVisible();
  for (const image of await page.locator("[data-product-image]").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBe(1000);
    expect(await image.getAttribute("srcset")).toBeNull();
    expect(await image.getAttribute("src")).not.toMatch(/f_auto|q_auto|w_\d/);
  }
  expect(scripts).toEqual([]);
  expect(proxies).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("plain HTML remains runnable with JavaScript disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/image-speed-html/index.html");
  const hero = page.locator("[data-hero-image]");
  await expect.poll(() => hero.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("link", { name: "Original", exact: true }).click();
  await expect(page).toHaveURL(/\/image-speed-html\/original(?:\.html)?$/);
  await expect(page.getByRole("link", { name: "Original", exact: true })).toHaveAttribute("aria-current", "page");
  await context.close();
});
