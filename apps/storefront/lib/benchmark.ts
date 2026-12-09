export type BenchmarkMetric = "lcpMs" | "loadMs" | "ttfbMs" | "heroRequestStartMs" | "imageNetworkTransferBytes" | "imageEncodedBodyBytes" | "cls";
export type BenchmarkGroup = {
  profile: string; mode: "original" | "optimized"; cache: "cold" | "warm";
  validRuns: number; totalRuns: number;
  medians: Record<BenchmarkMetric, number | null>;
  metricSamples: Record<BenchmarkMetric, number>;
};

export function comparableMetric(original: BenchmarkGroup | undefined, optimized: BenchmarkGroup | undefined, metric: BenchmarkMetric) {
  if (!original || !optimized || original.profile !== optimized.profile || original.cache !== optimized.cache) return null;
  const before = original.medians[metric];
  const after = optimized.medians[metric];
  // Publish neither a percentage from hidden values nor a result from a cherry-picked subset.
  if (before == null || after == null || before <= 0 || original.totalRuns < 5 || optimized.totalRuns < 5 || original.metricSamples[metric] !== original.totalRuns || optimized.metricSamples[metric] !== optimized.totalRuns) return null;
  return { original: before, optimized: after, percentChange: ((after - before) / before) * 100 };
}
