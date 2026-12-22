/* eslint-disable @next/next/no-html-link-for-pages -- Each experiment must start with a full document navigation, not a client transition. */
import { LabImages } from "@/components/lab/lab-images";
import { getLabHref, getScenario, scenarios, type LabState } from "@/components/lab/scenarios";

export default async function Lab({ searchParams }: { searchParams: Promise<{ case?: string | string[]; state?: string | string[] }> }) {
  const query = await searchParams;
  const scenario = getScenario(query.case);
  const state: LabState = query.state === "broken" ? "broken" : "fixed";
  return (
    <main id="main" className="mx-auto max-w-6xl px-6 py-8 sm:py-12">
      <a href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand">← Back to image speed comparison</a>
      <p className="eyebrow mb-3 mt-6">Cookbook 03 / Isolated experiments</p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Break it. Then fix it.</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">Change one image-delivery decision at a time. These deliberately flawed examples stay off the main comparison page and are not benchmark results.</p>
      <nav aria-label="Image failure scenarios" className="my-7 flex flex-wrap gap-2">
        {scenarios.map((item) => <a key={item.id} href={getLabHref(item.id, state)} aria-current={item.id === scenario.id ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold ${item.id === scenario.id ? "border-brand bg-brand text-white" : "border-line hover:bg-soft"}`}>{item.title}</a>)}
      </nav>
      <section aria-labelledby="case-title" className="mb-8 rounded-2xl border border-line bg-soft p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="case-title" className="text-2xl font-semibold">{scenario.title}</h2>
          <nav aria-label="Experiment state" className="flex flex-wrap gap-2">
            {(["broken", "fixed"] as const).map((value) => <a key={value} href={getLabHref(scenario.id, value)} aria-current={state === value ? "page" : undefined} className={state === value ? "button-primary" : "button-secondary"}>{value === "broken" ? "Broken" : "Fixed"}</a>)}
          </nav>
        </div>
        <p className="mt-4 text-sm leading-7"><span className="font-semibold">{state === "broken" ? "Problem: " : "Fix: "}</span>{state === "broken" ? scenario.problem : scenario.fix}</p>
        <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-line bg-white p-4 text-xs leading-6"><code>{state === "broken" ? scenario.brokenCode : scenario.fixedCode}</code></pre>
        <p className="mt-4 text-sm leading-7 text-ink-muted"><span className="font-semibold text-ink">What to check: </span>{scenario.check}</p>
      </section>
      <section aria-label="Live experiment" data-lab-state={state} data-lab-case={scenario.id}>
        <LabImages scenario={scenario} state={state} />
      </section>
      <section aria-labelledby="manual-checks" className="mt-12 border-t border-line pt-8">
        <h2 id="manual-checks" className="text-xl font-semibold">Also check in DevTools</h2>
        <dl className="mt-5 grid gap-5 text-sm leading-7 sm:grid-cols-2">
          <div><dt className="font-semibold">Competing scripts or video</dt><dd className="mt-1 text-ink-muted">In your own page, record a Performance trace with the carousel or video enabled and disabled. Look for request contention and main-thread work before the main image appears. No competing video is loaded by this demo.</dd></div>
          <div><dt className="font-semibold">Double optimization</dt><dd className="mt-1 text-ink-muted">Inspect the request URL. The working comparison delivers directly from res.cloudinary.com, not through /_next/image or /.netlify/images. Do not put a second optimizer in front of an already transformed URL.</dd></div>
          <div><dt className="font-semibold">Format fallback</dt><dd className="mt-1 text-ink-muted">Read the response Content-Type in each browser. f_auto negotiates using browser support; a URL extension does not prove which format arrived. Test an older browser separately—changing a user-agent string is not that test.</dd></div>
          <div><dt className="font-semibold">Fast desktop versus throttled phone</dt><dd className="mt-1 text-ink-muted">Use separate, labeled runs with fixed viewport, device pixel ratio, CPU and network settings. A fast cached desktop load can conceal a phone’s problem. Never combine those runs into one average.</dd></div>
        </dl>
        <p className="mt-6 text-xs leading-6 text-ink-muted">The URL and dimensions above are observations from this page load, not transferred bytes or a controlled LCP test. Resizing after load can reuse a previously cached larger candidate; reload at the target viewport.</p>
        <div className="mt-4 flex flex-wrap gap-x-6 text-sm font-semibold text-brand">
          <a href="https://next.cloudinary.dev/cldimage/configuration" className="inline-flex min-h-11 items-center">CldImage configuration ↗</a>
          <a href="https://cloudinary.com/documentation/responsive_images" className="inline-flex min-h-11 items-center">Cloudinary responsive images ↗</a>
        </div>
      </section>
    </main>
  );
}
