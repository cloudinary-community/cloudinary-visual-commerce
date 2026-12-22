import { expect, test } from "@playwright/test";

test("blocked autoplay keeps the poster and Play", async ({ page }) => {
  // Behave like a browser that refuses autoplay until the shopper interacts,
  // even when the video is muted.
  await page.addInitScript(() => {
    let gesture = false;
    addEventListener("pointerdown", (event) => { if (event.isTrusted) gesture = true; }, true);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      return gesture ? play.call(this) : Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
    };
    Object.defineProperty(HTMLMediaElement.prototype, "autoplay", { configurable: true, get: () => false, set() {} });
    const setAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      if (this instanceof HTMLMediaElement && name.toLowerCase() === "autoplay") return;
      setAttribute.call(this, name, value);
    };
  });
  await page.goto("/product-video/autoplay");
  const stage = page.locator("[data-video-stage]");
  await expect(page.locator("[data-video-status]")).toHaveText("This browser blocked autoplay. Press Play to watch.", { timeout: 15_000 });
  await expect(stage.locator(".product-video-poster")).toBeVisible();
  const play = stage.getByRole("button", { name: "Play Video", exact: true }).first();
  await expect(play).toBeVisible();
  await play.click();
  await expect(stage).toHaveAttribute("data-video-state", "playing", { timeout: 15_000 });
});
