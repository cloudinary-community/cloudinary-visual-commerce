# Stop overserving mobile product images with Next.js and Cloudinary

**Status:** Legacy planning note, retained for history. This topic is now part of [Cookbook 3: Optimize your product images for speed](03-image-speed.md), not a separate cookbook. Use that approved outline and its current implementation status.

**Objective:** Deliver image candidates that fit the rendered size and device pixel ratio.

**Planned verification:** Record currentSrc, delivered image dimensions and bytes at several viewport and pixel-ratio combinations. Keep image sizing evidence separate from hero request-priority evidence.

## Implementation plan

Use the shared application in `apps/storefront/`. Add exact source-file links, the demo route, setup commands and runnable code after this feature is implemented. Explain how the code works, why the choices matter and when to use the approach.

## Evidence

Record reproducible checks and limitations in the [evidence folder](../evidence/README.md).

[All cookbooks](../README.md)
