# Cookbook 3: Optimize your product images for speed with Cloudinary

Build order 1 of 5. Playbook Steps 1/3/6. The original working-draft target was December 9, 2026; implementation continued December 10, with verification and editorial review still required. Live visit measurements, JSON export, detail comparison, the standalone HTML example and five failure/fix experiments are implemented. Controlled benchmark results and recording status are tracked separately. See the [verification record](../evidence/cookbook-03/verification.md).

1. **Why it matters.** Help phone shoppers see the product sooner without losing useful detail. Keep this about first impressions, not Gallery inspection.
2. **What you need.** Node 24, pnpm 10.34.5, shared storefront, verified public images and compatible SDK/framework versions; recorded browser/network/cache conditions. No API secret is needed for public delivery.
3. **Build it.** Same-layout hero and grid, Original/Optimized full-navigation modes, CldImage automatic format/quality, responsive sizes/srcset and reserved space. Non-lazy prioritized hero; no double optimization.
4. **Measure it.** Reusable runner for LCP breakdown, load-event timing, hero request start, actual Content-Type, bytes, selected sources and detail. Forty controlled production attempts completed successfully, with five per profile/mode/cache group. The embedded comparison retains the slower warm-cache/desktop findings and raw data, not only cold-phone improvements. See [results and limitations](../evidence/cookbook-03/results.md); rerun the same method for monthly review.
5. **Break it on purpose.** Isolate lazy hero, competing carousel/video, missing/grid-inappropriate sizes, overcompression, double optimization, missing dimensions, older-browser format behavior and misleading fast-desktop tests. Show symptom and retest the fix.
6. **Do it without Next.js.** Runnable HTML/CSS at `/image-speed-html/index.html`, with an original baseline at `original.html`: Cloudinary widths, automatic format/quality, srcset/sizes, dimensions and high-priority non-lazy hero. It works with JavaScript disabled and does not reuse Next.js timings as its own evidence.
7. **Build it with your AI assistant.** Use the Cloudinary skills pack and current docs with the approved prompt. Include the MCP option where an account-connected operation is needed; this public-delivery build does not claim one. Validate generated changes, not assumed performance numbers. See the [actual workflow and prompt](../evidence/cookbook-03/ai-workflow.md).
8. **Next steps.** Playbook Step 3, Step 1 baseline and Step 6 review connections, then Cookbook 4.

## Recording checkpoints

| Verified stage | Capture | Embed at |
| --- | --- | --- |
| Baseline product | Original mobile load and source image | Why / What we build |
| Optimized slice | Hero priority, format/quality and responsive sources | Build it |
| Benchmark runner | Results, conditions, Network/Performance evidence | Measure it |
| Isolated failures | Symptom, correction and retest | Break it |
| Standalone HTML | Same principles without Next.js | Without Next.js |
| AI workflow | Actual prompt, generated code and verification | AI assistant |

Plan a captioned 6–7 minute chaptered walkthrough and shorter section clips only where useful. Capture benchmarks without recording overhead, then record the explanation. No recordings, audio, captions, uploads or published embeds have been produced. See the [recording plan](../evidence/cookbook-03/recordings/README.md).

## Evidence and sources

Demo results are lab findings, not field Core Web Vitals or a conversion lift. Customer stories remain separately attributed context. Confirm account delivery defaults and media-use permissions before publication. The older format/quality, hero-LCP and responsive-image notes are parts of this one approved recipe.

- https://cloudinary.com/documentation/nextjs_image_optimization_tutorial
- https://cloudinary.com/documentation/image_optimization
- https://cloudinary.com/documentation/responsive_html
- https://next.cloudinary.dev/cldimage/configuration
- https://nextjs.org/docs/app/api-reference/components/image
