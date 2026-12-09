# Cookbook 3 without Next.js

Open `/image-speed-html/index.html` on the storefront server. The optimized and
original pages are static HTML with shared CSS: no JavaScript, SDK, build step or
image proxy. You can also copy this directory to any static host and open
`index.html` there; the optional return link points to the hosting site's root.

The original page uses each untransformed Cloudinary delivery URL. The optimized
page adds `c_limit,w_<width>/f_auto/q_auto`, a width-descriptor `srcset` and a
`sizes` value that matches the CSS. No Client Hints are required. The browser
chooses a candidate using layout size, device-pixel ratio and its own policy;
this is not a promise of one fixed selected width.

The three Caroline PGW public demo assets match `lib/products.ts`. Isolated
Chromium checks on December 10, 2026 verified all three originals are 1000×1000.
Candidates stop at 1000 pixels: `c_limit` never upscales, so claiming a larger
width descriptor would misdescribe the output. Explicit width and height
reserve image space. Only the hero is eager/high priority; grid images are lazy.

Mode links load new documents. There are no embedded performance numbers. Run
separate controlled measurements for this implementation rather than presenting
the Next.js runner's results as HTML-page results. Distinguish original source
bytes from encoded response bytes and actual network transfer, deduplicate
reused requests, and disclose browser/CDN cache state. Delivery account defaults
still apply to the original URLs.

Verified source documentation:

- [Responsive HTML and dynamic transformations](https://cloudinary.com/documentation/responsive_html)
- [Image optimization](https://cloudinary.com/documentation/image_optimization)

This is runnable plain HTML suitable for adapting to a storefront template. It
does not assert that a Shopify theme or Salesforce integration was installed or
tested.
