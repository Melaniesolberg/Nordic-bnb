import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Sample images are uploaded through server actions. Netlify accepts
    // about 6 MB per request, so that is the practical ceiling.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    // Photos are pre-sized WebP files (scripts/build-images.mjs), served as
    // static files. The loader picks the file for each width below.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1080, 1280, 1600, 2048],
    imageSizes: [96, 192, 256],
  },
};

export default nextConfig;
