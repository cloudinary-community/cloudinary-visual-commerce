# Cookbook 4: Lazy-load and stream product video with Cloudinary

Build order 2 of 5. Playbook Step 3. Planned, not implemented. Use the direct Cloudinary Video Player for the agreed lazy-player story, not eagerly loaded CldVideoPlayer.

1. Why: Product video should help without holding up the initial page.
2. Prerequisites: Verified video, poster, captions, player version and module access.
3. Build: Separate click/scroll activation and MP4 breakpoints versus adaptive HLS/DASH without breakpoints.
4. Measure: Poster, loader, player and media bytes/timing before/after activation. Check selected rendition; do not claim an assumed 4 KB result.
5. Break: Autoplay, eager player and oversized poster; show fixes.
6. Without Next.js: Complete pinned HTML/CSS/JavaScript example.
7. AI assistant: Tested prompt using Cloudinary MCP and docs.
8. Next: Playbook Step 3, then Cookbook 5.

Record the activation/network walkthrough after verification. Generation stays in Cookbook 2.
