import type { Metadata } from "next";
// The npm package doesn't inject its styles. Importing them here keeps them off the other routes.
import "@cloudinary/product-gallery/index.css";
import "./gallery.css";

export const metadata: Metadata = {
  title: "Build a product gallery with zoom, video, 360° spin, and optional 3D",
  description: "Inspect a red sneaker with zoom, a tagged 360° spin, video and an optional 3D model, and see what each view downloads.",
};

export default function ProductGalleryLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
