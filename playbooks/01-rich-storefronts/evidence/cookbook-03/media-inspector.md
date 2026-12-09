# Cross-check with Cloudinary Media Inspector

Eugene has the extension installed. Its results panel has not yet been inspected in this session. The extension list screenshot proves installation, not asset measurements.

Use Cloudinary's [Media Inspector guide](https://cloudinary.com/documentation/media_inspector_browser_extension) to inspect the live demo:

1. Open `/original` at a fixed browser size and DPR. Open Media Inspector and select the hero image or the full-page report.
2. Record the actual source URL, status, file size, dimensions and response Content-Type. The untransformed public-URL baseline is not proof of account default settings or original-upload bytes.
3. Open `/optimized` with the same viewport/DPR. Select the corresponding hero and compare its actual response size and format. Inspect the `c_limit`, `f_auto` and `q_auto` transformation breakdown.
4. Check grid images separately: their selected width should describe a card, not the entire desktop viewport.
5. Keep an exported report or screenshot with browser version, viewport, DPR and cache state. Never compare an original source-size label with an optimized response-size measurement.

The inspector exposes asset file size, HTTP status, asset TTFB, headers and transformation details. Asset TTFB is not the page's LCP, and a file-size comparison is not evidence of a conversion lift. Page-level LCP, its breakdown, controlled CPU/network/cache runs and medians come from the separate runner.

Use the extension as a diagnostic/recording cross-check. Disable extension overhead for the controlled benchmark session. The runner uses its own clean browser context and does not attach to a personal browser profile.
