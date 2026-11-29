import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // All images are local (public/images). AVIF first: ~20–30 % smaller
    // than WebP for photos; browsers without AVIF get WebP.
    formats: ["image/avif", "image/webp"],
    // Optimised images are cached for a year; file names change if an
    // image is replaced.
    minimumCacheTTL: 31536000,
    // Needed for the local Eiendomly placeholder graphics in /public,
    // which are static SVGs authored in this repo, not user uploads.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
