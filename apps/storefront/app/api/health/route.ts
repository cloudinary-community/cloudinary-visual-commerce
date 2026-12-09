import benchmark from "@/data/benchmark-summary.json";

export function GET() {
  return Response.json({ status: "ok", checkpoint: "cookbook-03-image-speed", mediaSource: "public-cloudinary-demo", benchmarks: benchmark.status, recordings: "pending" });
}
