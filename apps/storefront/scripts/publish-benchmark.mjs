import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [input, revision] = process.argv.slice(2);
if (!input || !/^[a-f0-9]{40}$/.test(revision || "")) throw new Error("Provide a reviewed benchmark JSON and its 40-character measured source revision.");
const result = JSON.parse(await readFile(resolve(input), "utf8"));
const target = new URL(result.targetUrl);
if (!/^\/[\w\-/]*$/.test(target.pathname) || target.search || target.hash || target.username || target.password || target.protocol !== "https:" || !/^[a-f0-9]{24}--cloudinary-visual-commerce\.netlify\.app$/.test(target.hostname)) throw new Error("Publication requires the immutable Cloudinary Visual Commerce deployment URL.");
if (result.schemaVersion !== 1 || result.method.runsPerGroup < 5 || result.runs.length < 40 || result.summaries.length !== 8) throw new Error("Expected five attempts per device/mode/cache group and complete raw evidence.");
const root = fileURLToPath(new URL("../", import.meta.url));
const rawName = `cookbook-03-${target.hostname.split("--")[0]}.json`;
const rawHref = `/benchmarks/${rawName}`;
const summary = {
  status: "measured", generatedAt: result.generatedAt, targetUrl: result.targetUrl, revision,
  environment: result.environment, method: result.method, profiles: result.profiles,
  summaries: result.summaries, formats: [...new Set(result.runs.flatMap((run) => run.requests.map((request) => request.contentType || request.mimeType).filter(Boolean)))], rawHref,
};
await mkdir(resolve(root, "public/benchmarks"), { recursive: true });
await writeFile(resolve(root, `public/benchmarks/${rawName}`), `${JSON.stringify({ ...result, provenance: { revision, measuredDeployment: result.targetUrl } }, null, 2)}\n`);
await writeFile(resolve(root, "data/benchmark-summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
console.log("Saved reviewed summary and complete raw attempts. Rebuild and test before deploying.");
