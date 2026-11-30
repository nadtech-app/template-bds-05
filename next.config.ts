import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Original post URLs end in .html; the app routes them without the suffix.
  async rewrites() {
    return [{ source: "/:slug.html", destination: "/:slug" }, { source: "/:path*/:slug.html", destination: "/:path*/:slug" }];
  },
};

export default nextConfig;
