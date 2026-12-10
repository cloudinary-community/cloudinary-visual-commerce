import { expect, test } from "@playwright/test";
import benchmark from "../../data/benchmark-summary.json" with { type: "json" };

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
  await page.goto("/optimized");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Optimize your product images for speed");
  await expect(page.getByText("Explore three views of the same sneaker, from the full silhouette to the laces and stitching.", { exact: true })).toBeVisible();
  await expect(page).toHaveTitle("Optimize your product images for speed with Cloudinary");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const health = await page.request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: "ok", checkpoint: "cookbook-03-image-speed" });
  await expect(page.getByRole("link", { name: "View source" })).toHaveAttribute("href", "https://github.com/cloudinary-community/cloudinary-visual-commerce");
  const settings = page.getByRole("table", { name: "Delivery settings comparison" });
  await expect(settings.getByRole("columnheader", { name: "Optimized Viewing now", exact: true })).toBeVisible();
  await expect(page.getByText("Original source size", { exact: true })).toHaveCount(3);
  await expect(page.getByText("Delivered bytes (optimized)", { exact: true })).toHaveCount(3);
  await expect(page.getByText(/^Source:/)).toHaveCount(0);
  await expect(settings.getByText("Measured below ↓", { exact: true })).toHaveCount(2);
  await expect(page.locator("figcaption").getByText("Inspect this visit ↓", { exact: true })).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  const hero = page.locator("[data-hero-image=true]");
  await expect.poll(() => hero.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("[data-image-body-size]").first()).toContainText(/Encoded body: \d+\.\d+ KiB/);
  expect(await hero.getAttribute("srcset")).toContain("f_auto");
  expect(await hero.getAttribute("srcset")).toContain("q_auto");
  expect(await hero.getAttribute("srcset")).toContain("c_limit");
  await expect(hero).toHaveAttribute("loading", "eager");
  await expect(hero).toHaveAttribute("fetchpriority", "high");
  for (const image of await page.locator("[data-product-image]:not([data-hero-image])").all()) {
    await expect(image).toHaveAttribute("loading", "lazy");
  }
  const navigationRequest = page.waitForRequest((request) =>
    request.isNavigationRequest() && new URL(request.url()).pathname === "/original",
  );
  await page.getByRole("link", { name: "Original", exact: true }).click();
  await navigationRequest;
  await expect(page).toHaveURL(/\/original/);
  await expect(page.getByTestId("delivery-mode")).toHaveText("original");
  await expect(settings.getByRole("columnheader", { name: "Original Viewing now", exact: true })).toBeVisible();
  await expect(page.getByText("Delivered bytes (original)", { exact: true })).toHaveCount(3);
  await expect(page.getByText("Original source size", { exact: true })).toHaveCount(3);
  await expect(settings.getByText("Measured below ↓", { exact: true })).toHaveCount(2);
  await expect(page.locator("figcaption").getByText("Inspect this visit ↓", { exact: true })).toHaveCount(3);
  const original = page.locator("[data-hero-image=true]");
  await expect.poll(() => original.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await original.getAttribute("srcset")).toBeNull();
  expect(await original.getAttribute("src")).not.toMatch(/f_auto|q_auto|w_\d/);
  expect(proxiedImages).toEqual([]);
  expect(failedStaticAssets).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await expect(page.getByRole("heading", { name: "Benchmark comparison", exact: true })).toBeVisible();
});

test("shows passive visit measurements and loads the detail comparison only on request", async ({ page }) => {
  await page.goto("/optimized");
  const panel = page.getByTestId("live-measurements");
  const heroBytes = panel.getByText("Hero encoded image body", { exact: true }).locator("..");
  await expect.poll(() => heroBytes.textContent()).toMatch(/\d+\.\d+ KiB/);
  await expect(panel.getByRole("button", { name: "Export this visit" })).toBeEnabled();
  await expect(page.getByAltText("optimized center crop of the sneaker's laces and tongue")).toHaveCount(0);
  await page.getByRole("button", { name: "Load detail comparison" }).click();
  for (const mode of ["original", "optimized"]) {
    const image = page.getByAltText(`${mode} center crop of the sneaker's laces and tongue`);
    await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(image).toHaveCSS("width", "1000px");
  }
  await panel.getByText("Inspect selected files and LCP breakdown").click();
  await expect(panel.getByRole("table", { name: "Files selected in this visit" })).toBeVisible();
  const download = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Export this visit" }).click();
  expect((await download).suggestedFilename()).toBe("image-speed-optimized-visit.json");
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
  await expect(page).toHaveURL(/\/original/);
  await expect(page.getByRole("link", { name: "Original", exact: true })).toHaveAttribute("aria-current", "page");
});

test("serves the recorded benchmark and its complete raw evidence", async ({ page }) => {
  test.skip(benchmark.status !== "measured", "This build does not include a recorded benchmark.");
  await page.goto("/optimized");
  await expect(page.getByRole("heading", { name: "Recorded lab comparison", exact: true })).toBeVisible();
  await expect(page.getByRole("table", { name: "mobile controlled benchmark medians", exact: true })).toBeVisible();
  await expect(page.getByRole("table", { name: "desktop controlled benchmark medians", exact: true })).toBeVisible();
  const download = page.getByRole("link", { name: "Download all raw attempts (JSON)" });
  await expect(download).toHaveAttribute("href", benchmark.rawHref!);
  const response = await page.request.get(benchmark.rawHref!);
  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(data.runs).toHaveLength(40);
  expect(data.provenance.revision).toBe(benchmark.revision);
  expect(data.provenance.measuredDeployment).toBe(benchmark.targetUrl);
  await expect(page.getByRole("link", { name: "Reproduce the benchmark", exact: false })).toHaveAttribute("href", /\/benchmark-method\.md$/);
  await expect(page.getByText("No recorded benchmark for this build.", { exact: false })).toHaveCount(0);
});
