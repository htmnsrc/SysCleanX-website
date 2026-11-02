import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain static files in out/, served by Firebase Hosting (see firebase.json).
  output: "export",
  // A static host has no image optimizer; images are prepared by `npm run sync`.
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
