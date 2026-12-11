import Script from "next/script";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DIRECT_MP4, VIDEO, posterUrl, type VideoMode } from "@/public/product-video/delivery.js";

const metrics = [
  { key: "poster", label: "Poster image", initial: "Checking…" },
  { key: "slot", label: "Rendered player width", initial: "Waiting for layout" },
  { key: "selected", label: "Requested delivery", initial: "Waiting for playback" },
  { key: "decoded", label: "Decoded video dimensions", initial: "Waiting for playback" },
] as const;

export function LazyProductVideo({ mode }: { mode: VideoMode }) {
  return (
    <div data-product-video data-scenario={mode} className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section id="watch" tabIndex={-1} aria-labelledby="video-title" className="min-w-0 scroll-mt-6">
        <Card>
          <CardHeader>
            <CardTitle><h2 id="video-title">Electric sedan on the coast</h2></CardTitle>
            <CardDescription>See the car’s profile and proportions as it moves. The sample has no audio.</CardDescription>
          </CardHeader>
          <CardContent>
            <div data-video-stage className="product-video-stage rounded-xl">
              {/* Keep one still outside the player so the lazy handoff cannot remove it. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- Deliver the same Cloudinary poster URL to the browser and the player. */}
              <img className="product-video-poster" src={posterUrl(mode)} alt="" width={VIDEO.width} height={VIDEO.height} loading={mode === "scroll" ? "lazy" : "eager"} fetchPriority={mode === "scroll" ? "low" : "high"} />
              {/* The Cloudinary player attaches the English WebVTT track when it initializes. */}
              <video id="product-video-player" width={VIDEO.width} height={VIDEO.height} preload="none" playsInline aria-label="Electric sedan driving along a coastal road" />
              {mode === "scroll" && <span data-player-loading className="product-video-message" aria-hidden="true">Loading player controls…</span>}
              <span data-video-busy className="product-video-message" aria-hidden="true">Loading video…</span>
              <span data-video-error className="product-video-message" aria-hidden="true">Player unavailable. Open the MP4 below.</span>
            </div>
            <p role="status" data-video-status className={cn(mode === "scroll" ? "mt-3 min-h-10 text-sm leading-5 text-muted-foreground" : "sr-only")}>
              {mode === "scroll" ? "The player loads when the poster enters view. Video waits for Play." : "Loading the player controls…"}
            </p>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">English captions describe the visuals.</p>
            <p hidden data-reduced-motion className="mt-2 text-sm text-muted-foreground">Autoplay is disabled because your device prefers reduced motion.</p>
          </CardContent>
          <CardFooter>
            <div className="flex flex-col gap-3 text-sm leading-6">
              <details>
                <summary className="w-fit cursor-pointer font-semibold text-primary">Read the video description</summary>
                <p className="mt-2 text-muted-foreground">A white electric sedan drives along a coastal road. Warm light catches the hood. The camera pulls ahead, and the car grows smaller against the rocky coast.</p>
              </details>
              <p className="text-muted-foreground">Player unavailable? <a href={DIRECT_MP4} className="font-semibold text-primary underline underline-offset-4">Open the MP4 directly</a>.</p>
            </div>
          </CardFooter>
        </Card>
      </section>
      <aside aria-labelledby="delivery-title">
        <Card>
          <CardHeader>
            <Badge variant="secondary">This visit</Badge>
            <CardTitle><h2 id="delivery-title">What loads before Play?</h2></CardTitle>
            <CardDescription>Check the first column, then press Play to see what the click adds.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <table className="product-video-phases" aria-label="Player and video requests before and after Play">
              <thead>
                <tr><th scope="col">File type</th><th scope="col" data-before-play-label>Before Play</th><th scope="col">After Play</th></tr>
              </thead>
              <tbody>
                <tr><th scope="row">Player JS</th><td><span data-video-metric="before-player">Checking…</span></td><td><span data-video-metric="after-player">Press Play</span></td></tr>
                <tr><th scope="row">Video &amp; manifests</th><td><span data-video-metric="before-media">Checking…</span></td><td><span data-video-metric="after-media">Press Play</span></td></tr>
              </tbody>
            </table>
            <dl className="grid grid-cols-2 gap-2 text-xs leading-5">
              {metrics.map(({ key, label, initial }) => (
                <div key={key} className="rounded-lg bg-muted px-2.5 py-2">
                  <dt className="font-semibold">{label}</dt>
                  <dd data-video-metric={key} className="m-0 min-h-10 break-words text-muted-foreground tabular-nums">{initial}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
          <CardFooter>
            <p className="text-xs leading-5 text-muted-foreground">Counts include only completed requests. Cached responses or browser restrictions can hide transfer size.</p>
          </CardFooter>
        </Card>
      </aside>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle><h2>See the requests for yourself</h2></CardTitle>
          <CardDescription>Try the same comparison on a cold load with Chrome DevTools.</CardDescription>
        </CardHeader>
        <CardContent>
          <details id="network" data-video-network className="scroll-mt-6">
            <summary className="w-fit cursor-pointer font-semibold text-primary">Open the request timeline</summary>
            <p className="my-3 text-sm leading-6 text-muted-foreground">The first 12 completed poster, player script, and media requests, sorted by when they started. Times are measured from navigation.</p>
            <ul data-video-requests className="product-video-requests"><li>Waiting for requests to finish.</li></ul>
          </details>
        </CardContent>
        <CardFooter>
          <p className="text-sm leading-6 text-muted-foreground">In <a href="https://developer.chrome.com/docs/devtools/network/" className="font-semibold text-primary underline underline-offset-4">Chrome DevTools → Network</a>, enable <strong>Disable cache</strong> and reload. Filter for <code>electric_car_video</code> to see the poster, then press Play to see the MP4 or HLS requests. Filter for <code>cloudinary-video-player</code> to compare script downloads.</p>
        </CardFooter>
      </Card>
      <Script src="/product-video/demo.js" type="module" strategy="afterInteractive" />
    </div>
  );
}
