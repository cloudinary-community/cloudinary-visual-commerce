"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl px-6 py-16"><h1 className="text-3xl font-semibold">The comparison could not load.</h1><p className="mt-4 leading-7 text-ink-muted">Try again. No benchmark results have been inferred from this failure.</p><button type="button" onClick={reset} className="button-primary mt-6">Try again</button></main>;
}
