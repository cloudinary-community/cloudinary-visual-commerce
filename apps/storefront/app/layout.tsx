import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Optimize your product images for speed with Cloudinary",
  description: "Compare original and Cloudinary-optimized product images in the same storefront layout.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <a href="#main" className="sr-only fixed left-4 top-4 z-50 rounded-lg bg-white px-4 py-3 focus:not-sr-only">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
