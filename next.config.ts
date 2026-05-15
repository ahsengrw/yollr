import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true, // <-- REQUIRED: Generates /page/index.html so Capacitor routing works
  images: {
    unoptimized: true, // <-- REQUIRED: Next.js image optimization fails on static mobile exports
  },
};

export default nextConfig;