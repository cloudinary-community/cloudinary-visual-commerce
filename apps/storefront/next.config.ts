import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Preserve earlier shared links. Static measured routes avoid streaming
    // relocating image nodes and restarting otherwise identical downloads.
    return ["original", "optimized"].map((mode) => ({
      source: "/",
      has: [{ type: "query" as const, key: "mode", value: mode }],
      destination: `/${mode}`,
      permanent: false,
    }));
  },
  images: {
    // These sample sources are 1000px square. Do not advertise wider candidates
    // whose actual c_limit output would still be only 1000px.
    deviceSizes: [640, 750, 828, 1000],
    imageSizes: [160, 256, 320, 480],
  },
};

export default nextConfig;
