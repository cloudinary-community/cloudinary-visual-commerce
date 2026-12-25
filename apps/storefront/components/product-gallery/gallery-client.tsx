"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Gallery, type ConfigProps } from "@cloudinary/product-gallery";

const subscribe = () => () => {};

// Hydrate with the server's config, which carries only the first image, then preload the other images.
export function GalleryClient({ resolvedConfig }: { resolvedConfig: ConfigProps }) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const config = useMemo(() => (hydrated ? { ...resolvedConfig, preload: ["image"] } : resolvedConfig), [hydrated, resolvedConfig]);
  return <Gallery resolvedConfig={config} />;
}
