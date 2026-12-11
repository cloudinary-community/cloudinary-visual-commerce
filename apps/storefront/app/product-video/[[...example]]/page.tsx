/* eslint-disable @next/next/no-html-link-for-pages -- Each comparison starts with a new document and clean visit-level measurements. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LazyProductVideo } from "@/components/lazy-product-video";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { isVideoMode, VIDEO_MODES, type VideoMode } from "@/public/product-video/delivery.js";
import "@/public/product-video/stage.css";

const modes = {
  click: { label: "Play on click", description: "The full player and video wait for Play. Cloudinary picks an MP4 width for the space it has to fill." },
  scroll: { label: "Load when visible", description: "Scroll to load the full player. The video itself still waits for Play." },
  adaptive: { label: "Adaptive streaming", description: "Start on click and stream via HLS. The player can switch quality as playback conditions change." },
  original: { label: "Eager player", description: "The full player loads on arrival. The same clip plays as an original-width MP4 when you press Play." },
  autoplay: { label: "Above-the-fold autoplay", description: "The full player attempts muted autoplay on arrival. Compare with Eager player to see what autoplay adds." },
  "large-poster": { label: "Oversized poster", description: "An original-width poster fills the same space. Compare its transfer size with Play on click." },
} satisfies Record<VideoMode, { label: string; description: string }>;

const primaryModes = ["click", "original", "scroll", "adaptive"] as const;
const labModes = ["autoplay", "large-poster"] as const;

function modePath(mode: VideoMode) {
  return mode === "click" ? "/product-video" : `/product-video/${mode}`;
}

export const metadata: Metadata = {
  title: "Lazy-load and stream product video with Cloudinary",
  description: "Compare poster-first playback, an eager player, and adaptive streaming in the same product storefront.",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ example: [] }, ...VIDEO_MODES.map((mode) => ({ example: [mode] }))];
}

export default async function ProductVideoPage({ params }: { params: Promise<{ example?: string[] }> }) {
  const { example } = await params;
  const mode = example?.[0] ?? "click";
  if ((example?.length ?? 0) > 1 || !isVideoMode(mode)) notFound();
  const experiment = mode === "autoplay" || mode === "large-poster";
  const hasBelowFoldVideo = mode === "scroll";

  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-5 px-5 py-2 sm:px-8">
          <a href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><span className="font-bold text-foreground">Cloudinary</span><span aria-hidden="true">/</span> Visual Commerce</a>
          <a href="https://github.com/cloudinary-community/cloudinary-visual-commerce/tree/main/apps/storefront" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">View source</a>
        </div>
      </header>
      <main id="main" className="bg-background">
        <div className="bg-linear-to-b from-secondary/65 to-background">
          <div className="mx-auto max-w-6xl px-5 pb-5 pt-8 sm:px-8 sm:pt-12">
            <div className={hasBelowFoldVideo ? "min-h-[calc(100svh-5.5rem)]" : undefined}>
              <Badge variant="secondary">Product video demo</Badge>
              <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl">Show product video when shoppers want it</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Show a still frame first. Load the video when shoppers want to see the product in motion.</p>
              <nav aria-label="Compare video delivery" className="my-6 flex flex-wrap gap-2">
                {primaryModes.map((option) => (
                  <a key={option} href={modePath(option)} aria-current={option === mode ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
                    {modes[option].label}
                  </a>
                ))}
              </nav>
              <Alert role="note" variant={experiment ? "destructive" : "default"} className="min-h-24 content-center sm:min-h-16">
                <AlertTitle>{modes[mode].label}{experiment ? " · Trade-off test" : ""}</AlertTitle>
                <AlertDescription>{modes[mode].description}</AlertDescription>
              </Alert>
              {hasBelowFoldVideo && <ScrollPlaybackGuide />}
            </div>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pb-12 sm:px-8">
          <LazyProductVideo mode={mode} />
          <section aria-labelledby="trade-offs" className="rounded-xl border border-border bg-muted p-5 sm:p-6">
            <h2 id="trade-offs" className="text-xl font-semibold tracking-tight">Explore the trade-offs</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Pick one change, reload at the same screen size, and note what the browser downloads before play.</p>
            <ul className="mt-3 grid gap-x-5 sm:grid-cols-3">
              <li><a href={modePath("original")} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Load the full player eagerly</a></li>
              {labModes.map((option) => <li key={option}><a href={modePath(option)} aria-current={option === mode ? "page" : undefined} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">{modes[option].label}</a></li>)}
            </ul>
          </section>
          <nav aria-label="More about product video" className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold text-primary">
            <a href="/product-video-html/index.html" className="inline-flex min-h-11 items-center underline underline-offset-4">Try it without Next.js</a>
            <a href="https://cloudinary.com/documentation/video_player_how_to_embed" className="inline-flex min-h-11 items-center underline underline-offset-4">Cloudinary Video Player docs</a>
          </nav>
        </div>
      </main>
    </>
  );
}

function ScrollPlaybackGuide() {
  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle><h2>Bring the video into view</h2></CardTitle>
        <CardDescription>The video sits below the first screen so you can see exactly when the player loads.</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid gap-4 sm:grid-cols-2">
          <li className="flex items-start gap-2.5">
            <Badge variant="secondary">1</Badge>
            <div><p className="font-semibold">Scroll to the poster</p><p className="mt-1 leading-6 text-muted-foreground">The controls load when the poster enters view. The clip stays paused.</p></div>
          </li>
          <li className="flex items-start gap-2.5">
            <Badge variant="secondary">2</Badge>
            <div><p className="font-semibold">Press Play</p><p className="mt-1 leading-6 text-muted-foreground">Now the browser requests the video. Watch the request panel change.</p></div>
          </li>
        </ol>
      </CardContent>
      <CardFooter>
        <a href="#watch" className="button-primary gap-2">Scroll to the video <span aria-hidden="true">↓</span></a>
      </CardFooter>
    </Card>
  );
}
