# Build and verify with an AI assistant

This is the prompt and validation workflow for Cookbook 3, not a claim that an assistant guarantees performance. Official documentation remains the implementation reference.

## Reusable prompt

> Inspect my product page and identify the actual largest-contentful-paint candidate. Use the Cloudinary skills pack and current official docs. Keep the product and layout unchanged. Give the likely hero eager loading and high fetch priority, use CldImage with automatic format and quality, and match sizes to the hero and grid. Keep supporting images lazy and reserve their space. Avoid a second image optimizer. Supply runnable plain HTML and isolated failure/fix examples. Measure separate repeated original/optimized navigations under documented browser, viewport, network, CPU and cache conditions. Keep raw attempts and report missing data, regressions and actual response formats. Do not invent savings or customer conversion results.

## What this build actually used

The assistant read `cloudinary-next`, `cloudinary-transformations` and `cloudinary-docs` from the [Cloudinary skills pack](https://github.com/cloudinary-devs/skills). The build uses documented CldImage props, direct Cloudinary delivery, separate transformation components in the HTML example, and responsive candidates capped at the verified source width. No API secret is sent to the browser.

The approved brief pairs AI assistance with Cloudinary's [MCP servers and AI-ready documentation](https://cloudinary.com/documentation/cloudinary_llm_mcp). Account-connected MCP tools can inspect assets when an account workflow calls for that. This checkpoint uses known public assets and does not claim an account lookup, upload, metadata mutation or MCP-generated result that never happened.

## Verification gates

1. Inspect the actual generated markup, currentSrc and Cloudinary response, not only the code diff.
2. Confirm f_auto/q_auto, c_limit and correct sizes in optimized mode; verify no SDK transformation parameters in the public-URL baseline.
3. Check hero priority, supporting-image lazy loading, reserved space, error/retry and keyboard/mobile behavior.
4. Run TypeScript, lint, unit tests, production build and desktop/mobile browser tests.
5. Run the independent benchmark script without recording or extension overhead. Review raw request accounting, format and LCP attribution before publishing the summary.

The evidence record contains actual pass counts and pending stages. A recording of the real prompt/change/test workflow is still pending; this document is not a substitute for that recording.

## Sources checked

- [Cloudinary image optimization](https://cloudinary.com/documentation/image_optimization)
- [CldImage configuration](https://next.cloudinary.dev/cldimage/configuration)
- [Next.js Image component](https://nextjs.org/docs/app/api-reference/components/image)
- [Google's LCP attribution implementation](https://github.com/GoogleChrome/web-vitals/blob/main/src/attribution/onLCP.ts)
