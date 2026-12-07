import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Les PDF jusqu'à 10 Mo passent par des actions serveur (limite par défaut : 1 Mo).
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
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
