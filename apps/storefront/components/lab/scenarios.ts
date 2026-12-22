export const scenarios = [
  {
    id: "grid-sizes",
    title: "Wrong grid sizes",
    problem: "A three-column card claims to occupy the whole viewport. The browser may choose an unnecessarily wide image.",
    fix: "Describe the card width at each breakpoint, not the page width.",
    brokenCode: 'sizes="100vw"',
    fixedCode: 'sizes="(min-width: 1152px) 352px, (min-width: 640px) calc((100vw - 96px) / 3), calc(100vw - 48px)"',
    check: "At desktop width, compare the selected w_ candidate with the card’s rendered width × device pixel ratio. Start each comparison with a fresh navigation and browser cache disabled.",
  },
  {
    id: "missing-sizes",
    title: "Missing sizes",
    problem: "A fill image has no sizes value. The browser assumes a 100vw slot even though this image is in a grid.",
    fix: "Give every responsive image a sizes value that matches its layout.",
    brokenCode: "<CldImage fill /* no sizes */ />",
    fixedCode: "<CldImage fill sizes={GRID_SIZES} />",
    check: "Inspect the sizes and srcset attributes, then the selected URL. On a single-column phone layout this mistake may show little difference; a desktop grid exposes it more clearly.",
  },
  {
    id: "lazy-hero",
    title: "Lazy-loaded main image",
    problem: "The image visible first is marked lazy and receives no explicit high fetch priority.",
    fix: "Keep the likely LCP image eager and give it high fetch priority. Keep supporting images lazy.",
    brokenCode: 'loading="lazy" fetchPriority="auto"',
    fixedCode: 'loading="eager" fetchPriority="high"',
    check: "Record the Network waterfall and LCP breakdown on a throttled fresh navigation. Native lazy-loading heuristics can still load an in-viewport image quickly; do not assume every run becomes slower.",
  },
  {
    id: "overcompression",
    title: "Over-compressed detail",
    problem: "A manually forced quality of 5 sacrifices fine detail to chase a small file.",
    fix: "Use automatic quality, then inspect the laces and fabric at the same display size.",
    brokenCode: "quality={5}",
    fixedCode: 'quality="auto"',
    check: "Look at the same detail image in both states. Inspect actual response bytes in Network as well as appearance: the smallest file is not automatically the best product image.",
  },
  {
    id: "reserved-space",
    title: "Unreserved image space",
    problem: "A plain img has neither dimensions nor a ratio-reserving container. Content below can move when the image arrives.",
    fix: "Reserve the display area before the image loads. This example uses a square container and object-contain.",
    brokenCode: '<img style={{ width: "100%", height: "auto" }} />',
    fixedCode: '<div className="relative aspect-square"><img className="absolute size-full object-contain" /></div>',
    check: "Disable the browser cache and throttle the connection before reloading. Watch the marker below the image and inspect Layout Shift entries. A warm image may hide the problem; no CLS improvement is assumed.",
  },
] as const;

export type LabScenario = (typeof scenarios)[number];
export type LabState = "broken" | "fixed";

export function getScenario(value: string | string[] | undefined): LabScenario {
  return scenarios.find((scenario) => scenario.id === value) ?? scenarios[0];
}

export function getLabHref(scenarioId: string, state: LabState): string {
  return `/lab?case=${scenarioId}&state=${state}`;
}
