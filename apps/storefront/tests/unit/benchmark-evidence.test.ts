import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import summary from "../../data/benchmark-summary.json";
import { summarize } from "../../scripts/benchmark.mjs";

describe("published benchmark evidence", () => {
  it("keeps an explicit pending or measured status", () => {
    expect(["pending", "measured"]).toContain(summary.status);
  });

  it("ties published medians to complete raw attempts and an immutable source", () => {
    if (summary.status !== "measured") return;
    expect(summary.targetUrl).toMatch(/^https:\/\/[a-f0-9]{24}--cloudinary-visual-commerce\.netlify\.app\/$/);
    expect(summary.revision).toMatch(/^[a-f0-9]{40}$/);
    expect(summary.rawHref).toMatch(/^\/benchmarks\/cookbook-03-[a-f0-9]{24}\.json$/);
    const raw = JSON.parse(readFileSync(new URL(`../../public${summary.rawHref}`, import.meta.url), "utf8"));
    expect(raw.runs).toHaveLength(40);
    expect(raw.summaries).toHaveLength(8);
    expect(raw.targetUrl).toBe(summary.targetUrl);
    expect(raw.provenance.revision).toBe(summary.revision);
    expect(summary.summaries).toEqual(summarize(raw.runs));
    expect(raw.summaries).toEqual(summary.summaries);
    for (const group of raw.summaries) {
      expect(group.totalRuns).toBe(5);
      expect(group.validRuns).toBeLessThanOrEqual(5);
    }
  });
});
