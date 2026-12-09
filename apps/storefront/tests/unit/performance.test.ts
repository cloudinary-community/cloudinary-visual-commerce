import { describe, expect, it } from "vitest";
import { formatBodySize, getCandidateWidth, getLcpBreakdown } from "../../lib/performance";

describe("measurement honesty", () => {
  it("does not turn hidden or zero bytes into savings", () => {
    expect(formatBodySize(0)).toBe("Not exposed / not loaded");
    expect(formatBodySize(null)).toBe("Not exposed / not loaded");
    expect(formatBodySize(2048)).toBe("2.0 KiB");
  });
  it("reads URL candidate width without inventing original pixels", () => {
    expect(getCandidateWidth("https://res.cloudinary.com/demo/image/upload/c_limit,w_1080/f_auto/test")).toBe(1080);
    expect(getCandidateWidth("https://res.cloudinary.com/demo/image/upload/test")).toBeNull();
  });
  it("requires exposed timing and an image candidate", () => {
    expect(getLcpBreakdown(100, { time: 1000, url: "", element: "h1" })).toBeNull();
    const resource = { url: "image", start: 150, requestStart: 160, responseStart: 200, end: 500, encodedBytes: 100, transferBytes: 400, contentType: "image/avif" };
    expect(getLcpBreakdown(100, { time: 600, url: "image", element: "Product hero" }, resource)).toEqual({ ttfb: 100, loadDelay: 60, loadDuration: 340, renderDelay: 100 });
    expect(getLcpBreakdown(100, { time: 600, url: "image", element: "Product hero" }, { ...resource, requestStart: 0 })).toBeNull();
  });
});
