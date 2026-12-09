import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import { attachNetworkCollector, getLcpBreakdown, median, parseArguments, summarize } from "./benchmark.mjs";

test("median ignores missing values without turning them into zero", () => {
  assert.equal(median([null, 1, 5, 3]), 3);
  assert.equal(median([10, 2, 4, 8]), 6);
  assert.equal(median([null, undefined, NaN]), null);
});

test("CLI validates public URLs and bounds", () => {
  assert.equal(parseArguments(["--url", "https://example.com", "--runs", "5"]).runs, 5);
  assert.throws(() => parseArguments(["--url", "https://user:secret@example.com"]));
  assert.throws(() => parseArguments(["--url", "https://example.com?token=secret"]));
  assert.throws(() => parseArguments(["--runs", "0"]));
  assert.throws(() => parseArguments(["--profile", "nonsense"]));
});

test("summaries retain failed counts but exclude failed metrics", () => {
  const runs = [
    { profile: "mobile", mode: "original", cache: "cold", status: "valid", lcp: { startTimeMs: 1200 }, totals: { imageNetworkTransferBytes: 10000 } },
    { profile: "mobile", mode: "original", cache: "cold", status: "incomplete", lcp: { startTimeMs: 5 }, totals: { imageNetworkTransferBytes: 0 } },
  ];
  const [summary] = summarize(runs);
  assert.equal(summary.totalRuns, 2);
  assert.equal(summary.validRuns, 1);
  assert.equal(summary.medians.lcpMs, 1200);
  assert.equal(summary.medians.imageNetworkTransferBytes, 10000);
  assert.equal(summary.medians.loadMs, null);
});

test("LCP breakdown is only attached when the measured hero is LCP", () => {
  const snapshot = {
    navigation: { ttfbMs: 200 },
    images: [{ hero: true, currentSrc: "https://example.com/image", resourceTiming: { startTimeMs: 250, requestStartMs: 255, responseEndMs: 700 } }],
    lcp: { startTimeMs: 750, url: "https://example.com/image", element: { hero: true } },
  };
  assert.deepEqual(getLcpBreakdown(snapshot), { ttfbMs: 200, loadDelayMs: 55, loadDurationMs: 445, renderDelayMs: 50 });
  assert.equal(getLcpBreakdown({ ...snapshot, lcp: { ...snapshot.lcp, url: null, element: { hero: false } } }), null);
  assert.equal(getLcpBreakdown({ ...snapshot, images: [{ ...snapshot.images[0], resourceTiming: { startTimeMs: 250, requestStartMs: 0, responseEndMs: 700 } }] }), null);
  assert.equal(getLcpBreakdown({ ...snapshot, images: [{ ...snapshot.images[0], resourceTiming: { startTimeMs: 800, requestStartMs: 810, responseEndMs: 820 } }] }), null);
});

test("network collector uses request IDs, preserving real duplicate requests but not inventing DOM downloads", () => {
  const cdp = new EventEmitter();
  const read = attachNetworkCollector(cdp);
  const url = "https://res.cloudinary.com/demo/image/upload/sample";
  for (const requestId of ["one", "two"]) {
    cdp.emit("Network.requestWillBeSent", { requestId, request: { url }, timestamp: 10, type: "Image" });
    cdp.emit("Network.responseReceived", { requestId, type: "Image", response: { status: 200, mimeType: "image/avif", headers: { "Content-Type": "image/avif" } } });
    cdp.emit("Network.loadingFinished", { requestId, encodedDataLength: 123, timestamp: 11 });
  }
  assert.equal(read().length, 2);
  assert.equal(read().reduce((sum, request) => sum + request.networkTransferBytes, 0), 246);
  assert.equal(read()[0].mimeType, "image/avif");
  // Re-reading is passive; rendering the same URL in another <img> creates no synthetic request.
  assert.equal(read().length, 2);
});

test("cached zero transfer stays distinct from missing/failed transfer", () => {
  const cdp = new EventEmitter();
  const read = attachNetworkCollector(cdp);
  for (const requestId of ["cached", "failed"]) cdp.emit("Network.requestWillBeSent", { requestId, request: { url: `https://res.cloudinary.com/demo/image/upload/${requestId}` }, timestamp: 10, type: "Image" });
  cdp.emit("Network.requestServedFromCache", { requestId: "cached" });
  cdp.emit("Network.loadingFinished", { requestId: "cached", encodedDataLength: 0, timestamp: 11 });
  cdp.emit("Network.loadingFailed", { requestId: "failed", errorText: "net::ERR_CONNECTION_RESET" });
  assert.equal(read()[0].networkTransferBytes, 0);
  assert.equal(read()[0].servedFromCache, true);
  assert.equal(read()[1].networkTransferBytes, null);
  assert.equal(read()[1].failed, true);
});
