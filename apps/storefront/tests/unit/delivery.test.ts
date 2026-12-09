import { describe, expect, it } from "vitest";
import { formatBytes, getDeliveryMode, getModeHref } from "../../lib/delivery";
import { assets, CLOUDINARY_CLOUD_NAME } from "../../lib/products";

describe("delivery mode", () => {
  it("accepts the explicit original mode", () => expect(getDeliveryMode("original")).toBe("original"));
  it.each([undefined, "optimized", "invalid", ["original", "optimized"]])("defaults safely for %j", (value) => expect(getDeliveryMode(value)).toBe("optimized"));
  it("uses separate navigation URLs", () => { expect(getModeHref("original")).toBe("/?mode=original"); expect(getModeHref("optimized")).toBe("/?mode=optimized"); });
  it("labels binary byte units", () => expect(formatBytes(1024)).toBe("1.0 KiB"));
});

describe("source assets", () => {
  it("keeps public IDs and original URLs aligned to the same product environment", () => {
    expect(CLOUDINARY_CLOUD_NAME).toBe("demo");
    expect(new Set(assets.map((asset) => asset.id)).size).toBe(assets.length);
    for (const asset of assets) {
      expect(asset.publicId).toMatch(/^docs\/pgw_blog\/red_sneaker\//);
      expect(asset.originalUrl).toBe(`https://res.cloudinary.com/demo/image/upload/${asset.publicId}`);
      expect(asset.originalBytes).toBeGreaterThan(0);
      expect(asset.alt.length).toBeGreaterThan(10);
    }
  });
});
