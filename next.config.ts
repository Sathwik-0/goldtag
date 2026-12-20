import type { NextConfig } from "next";

const immutable = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // reference screenshots (method only) never ship
  outputFileTracingExcludes: { "*": ["reference/**", "art/**", "review/**"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/films/:path*", headers: immutable },
      { source: "/stills/:path*", headers: immutable },
      { source: "/hero/:path*", headers: immutable },
    ];
  },
};

export default nextConfig;
