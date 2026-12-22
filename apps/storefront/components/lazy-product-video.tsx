"use client";

import { useEffect, useRef } from "react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { LONG_VIDEO, POSTER_SIZES, assetFor, directMp4, posterSrcset, posterUrl, type VideoMode } from "@/public/product-video/delivery.js";
import { REQUEST_ROWS } from "@/public/product-video/network.js";
import { mount } from "@/public/product-video/player.js";

const metrics = [
  { key: "slot", label: "Rendered player width", initial: "Waiting for layout" },
  { key: "selected", label: "Requested delivery", initial: "Waiting for Play" },
  { key: "decoded", label: "Decoded video", initial: "Waiting for Play" },
] as const;

/**
 * A poster first, then Cloudinary Video Player when the shopper asks for it.
 * The page reserves the video's aspect ratio, so nothing moves when the player arrives.
 */
export function LazyProductVideo({ mode }: { mode: VideoMode }) {
  const root = useRef<HTMLDivElement>(null);
  const waiting = mode === "adaptive" && !LONG_VIDEO;
  const video = assetFor(mode);
  const adaptive = mode === "adaptive" && !waiting;
  const fileName = video.publicId.split("/").at(-1);

  useEffect(() => {
    if (!root.current) return;
    const controller = new AbortController();
    void mount(root.current, { signal: controller.signal });
    return () => controller.abort();
  }, [mode]);

  return (
    <div ref={root} data-product-video data-scenario={mode} data-long-video={LONG_VIDEO ? "ready" : "pending"}
      data-video-label={`${video.title}. ${video.duration}-second product video, no audio.`}
      className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section id="watch" tabIndex={-1} aria-labelledby="video-title" className="min-w-0 scroll-mt-6">
        <Card>
          <CardHeader>
            <CardTitle><h2 id="video-title">{waiting ? "Longer product demonstration" : video.title}</h2></CardTitle>
            <CardDescription>{waiting
              ? "Adaptive streaming needs a longer video than this four-second turn. This example waits for an approved demonstration of the same sneaker."
              : adaptive ? "A 33-second tour of the sneaker, streamed with HLS. The video has no audio."
              : "Follow the white side panel as it wraps around the heel. The video has no audio."}</CardDescription>
          </CardHeader>
          <CardContent>
            <div data-video-stage data-player-state={waiting ? "waiting" : undefined} className="product-video-stage rounded-xl">
              {/* The poster sits outside the player, so it stays visible until the first video frame. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- One Cloudinary URL serves the page and the player. */}
              <img className="product-video-poster" src={posterUrl(mode)} srcSet={posterSrcset(mode)} sizes={posterSrcset(mode) ? POSTER_SIZES : undefined}
                alt="" width={video.width} height={video.height} fetchPriority={mode === "scroll" ? "low" : "high"} />
              {mode === "scroll" && <span data-player-loading className="product-video-message" aria-hidden="true">Loading player controls…</span>}
              <span data-video-waiting className="product-video-message" aria-hidden="true">Waiting for the approved longer video</span>
              <span data-video-busy className="product-video-message" aria-hidden="true">Loading video…</span>
              <span data-video-error className="product-video-message" aria-hidden="true">Player unavailable. Open the video below.</span>
            </div>
            <p role="status" data-video-status className={cn(mode === "scroll" || waiting ? "mt-3 min-h-10 text-sm leading-5 text-muted-foreground" : "sr-only")}>
              {waiting ? "Adaptive streaming waits for an approved longer video of this product."
                : mode === "scroll" ? "The player loads when the poster comes into view. The video waits for Play." : "Loading the player controls…"}
            </p>
            {!waiting && <p className="mt-3 text-xs leading-5 text-muted-foreground">English captions describe what you see.</p>}
            <p hidden data-reduced-motion className="mt-2 text-sm text-muted-foreground">Autoplay is off because your device prefers reduced motion. Press Play to watch.</p>
          </CardContent>
          <CardFooter>
            <div className="flex flex-col gap-3 text-sm leading-6">
              {waiting ? (
                <p className="text-muted-foreground">The configuration is ready: <code>sourceTypes: [&quot;hls&quot;]</code> with <code>breakpoints: false</code>. Set <code>LONG_VIDEO</code> in <code>delivery.js</code> to the approved video’s public ID.</p>
              ) : (
                <>
                  <details>
                    <summary className="w-fit cursor-pointer font-semibold text-primary">Read the video description</summary>
                    <p className="mt-2 text-muted-foreground">{video.description}</p>
                  </details>
                  <p className="text-muted-foreground">Player unavailable? <a href={directMp4(video)} className="font-semibold text-primary underline underline-offset-4">Open the video directly</a>.</p>
                </>
              )}
            </div>
          </CardFooter>
        </Card>
      </section>
      <aside aria-labelledby="delivery-title">
        <Card>
          <CardHeader>
            <Badge variant="secondary">This visit</Badge>
            <CardTitle><h2 id="delivery-title">What loads before Play?</h2></CardTitle>
            <CardDescription>Read the first column, then press Play to see what the click adds.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <table className="product-video-phases" aria-label="Requests before and after Play">
              <thead>
                <tr><th scope="col">Request</th><th scope="col" data-before-play-label>Before Play</th><th scope="col">After Play</th></tr>
              </thead>
              <tbody>
                {REQUEST_ROWS.map(([key, label]) => (
                  <tr key={key}><th scope="row">{label}</th><td><span data-video-metric={`before-${key}`}>Checking…</span></td><td><span data-video-metric={`after-${key}`}>Press Play</span></td></tr>
                ))}
              </tbody>
            </table>
            <dl className="grid grid-cols-1 gap-2 text-xs leading-5 sm:grid-cols-3 lg:grid-cols-1">
              {metrics.map(({ key, label, initial }) => (
                <div key={key} className="rounded-lg bg-muted px-2.5 py-2">
                  <dt className="font-semibold">{label}</dt>
                  <dd data-video-metric={key} className="m-0 break-words text-muted-foreground tabular-nums">{initial}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
          <CardFooter>
            <p className="text-xs leading-5 text-muted-foreground">Sizes are transferred bytes for completed requests. A download still in progress shows its size when it finishes. Cached responses can hide sizes.</p>
          </CardFooter>
        </Card>
      </aside>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle><h2>See the requests for yourself</h2></CardTitle>
          <CardDescription>Repeat the test on a fresh load with Chrome DevTools.</CardDescription>
        </CardHeader>
        <CardContent>
          <details id="network" data-video-network className="scroll-mt-6">
            <summary className="w-fit cursor-pointer font-semibold text-primary">Open the request timeline</summary>
            <p className="my-3 text-sm leading-6 text-muted-foreground">Player, poster, caption and video requests in the order they started, timed from navigation.</p>
            <ul data-video-requests className="product-video-requests"><li>Waiting for requests to finish.</li></ul>
          </details>
        </CardContent>
        <CardFooter>
          <p className="text-sm leading-6 text-muted-foreground">In <a href="https://developer.chrome.com/docs/devtools/network/" className="font-semibold text-primary underline underline-offset-4">Chrome DevTools → Network</a>, turn on <strong>Disable cache</strong> and reload. Filter for <code>{fileName}</code> to see the poster, then press Play and {adaptive
            ? <>look for the <code>.m3u8</code> manifest, a rendition playlist and the <code>.m4s</code> segments. Throttle the connection in DevTools and watch the segment names change rendition.</>
            : <>look for the <code>f_auto:video</code> request. Read its response <strong>Content-Type</strong> for the delivered format.</>} Filter for <code>cloudinary-video-player</code> to compare player files.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
