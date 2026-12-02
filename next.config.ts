import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
