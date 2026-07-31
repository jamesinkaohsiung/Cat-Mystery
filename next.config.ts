import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // All shipped artwork is pre-sized WebP in /public; avoid a second runtime
  // optimization hop so Vinext and Vercel render the same assets.
  images: { unoptimized: true },
};

export default nextConfig;
