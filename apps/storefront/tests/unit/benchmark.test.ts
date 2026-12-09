import { describe, expect, it } from "vitest";
import { comparableMetric, type BenchmarkGroup } from "../../lib/benchmark";

const group: BenchmarkGroup = {
  profile: "mobile", mode: "original", cache: "cold", validRuns: 5, totalRuns: 5,
  medians: { lcpMs: 1000, loadMs: 1200, ttfbMs: 200, heroRequestStartMs: 300, imageNetworkTransferBytes: 10000, imageEncodedBodyBytes: 9000, cls: 0 },
  metricSamples: { lcpMs: 5, loadMs: 5, ttfbMs: 5, heroRequestStartMs: 5, imageNetworkTransferBytes: 5, imageEncodedBodyBytes: 5, cls: 5 },
};

describe("published comparison guards", () => {
  it("preserves measured regressions", () => {
    expect(comparableMetric(group, { ...group, mode: "optimized", medians: { ...group.medians, lcpMs: 1100 } }, "lcpMs")?.percentChange).toBe(10);
  });
  it("refuses different profiles, missing values, zero denominators and partial samples", () => {
    expect(comparableMetric(group, { ...group, profile: "desktop" }, "lcpMs")).toBeNull();
    expect(comparableMetric(group, { ...group, medians: { ...group.medians, lcpMs: null } }, "lcpMs")).toBeNull();
    expect(comparableMetric({ ...group, medians: { ...group.medians, lcpMs: 0 } }, group, "lcpMs")).toBeNull();
    expect(comparableMetric(group, { ...group, metricSamples: { ...group.metricSamples, lcpMs: 4 } }, "lcpMs")).toBeNull();
  });
});
