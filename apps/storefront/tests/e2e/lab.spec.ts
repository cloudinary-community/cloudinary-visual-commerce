import { expect, test } from "@playwright/test";

test("keeps image sizing failures isolated and switches to a layout-matched fix", async ({ page }) => {
  await page.goto("/lab?case=grid-sizes&state=broken");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Break it. Then fix it.");
  const images = page.locator("[data-lab-image]");
  await expect(images).toHaveCount(3);
  await expect(images.first()).toHaveAttribute("sizes", "100vw");
  const navigation = page.waitForRequest((request) => request.isNavigationRequest() && new URL(request.url()).searchParams.get("state") === "fixed");
  await page.getByRole("navigation", { name: "Experiment state" }).getByRole("link", { name: "Fixed", exact: true }).click();
  await navigation;
  await expect(images.first()).toHaveAttribute("sizes", /352px/);
  await expect(page.getByRole("link", { name: "Fixed", exact: true })).toHaveAttribute("aria-current", "page");
  await expect.poll(() => images.first().evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("[data-lab-readout]").first()).toContainText("Selected URL width");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("renders real lazy hero, compression and layout-reservation failures", async ({ page }) => {
  await page.goto("/lab?case=lazy-hero&state=broken");
  await expect(page.locator("[data-lab-image]")).toHaveAttribute("loading", "lazy");
  await expect(page.locator("[data-lab-image]")).toHaveAttribute("fetchpriority", "auto");
  await page.goto("/lab?case=lazy-hero&state=fixed");
  await expect(page.locator("[data-lab-image]")).toHaveAttribute("loading", "eager");
  await expect(page.locator("[data-lab-image]")).toHaveAttribute("fetchpriority", "high");
  await page.goto("/lab?case=overcompression&state=broken");
  await expect(page.locator("[data-lab-image]")).toHaveAttribute("srcset", /q_5[,/]/);
  await page.goto("/lab?case=overcompression&state=fixed");
  await expect(page.locator("[data-lab-image]")).toHaveAttribute("srcset", /q_auto/);
  await page.goto("/lab?case=reserved-space&state=broken");
  await expect(page.locator("[data-lab-frame]")).toHaveAttribute("data-reserved", "false");
  expect(await page.locator("[data-lab-image]").getAttribute("width")).toBeNull();
  await page.goto("/lab?case=reserved-space&state=fixed");
  await expect(page.locator("[data-lab-frame]")).toHaveAttribute("data-reserved", "true");
  await expect(page.locator("[data-layout-marker]")).toBeVisible();
});

test("uses safe query defaults and documents missing sizes without claiming savings", async ({ page }) => {
  await page.goto("/lab?case=unknown&state=unknown");
  await expect(page.locator("[data-lab-case]")).toHaveAttribute("data-lab-case", "grid-sizes");
  await expect(page.locator("[data-lab-state]")).toHaveAttribute("data-lab-state", "fixed");
  await page.goto("/lab?case=missing-sizes&state=broken");
  await expect(page.getByRole("heading", { name: "Missing sizes", exact: true })).toBeVisible();
  await expect(page.locator("[data-lab-image]").first()).toHaveAttribute("sizes", "100vw");
  await expect(page.getByText("not benchmark results", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});
