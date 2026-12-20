import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // 產生 /decode/index.html，靜態主機與 Vercel 較容易對到 /decode
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
