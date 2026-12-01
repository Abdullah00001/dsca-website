import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/contact-us",
        destination: "/contact",
        statusCode: 301,
      },
      {
        source: "/contact-us/",
        destination: "/contact",
        statusCode: 301,
      },
    ];
  },
  turbopack: {
    rules: {
      "*": {
        condition: {
          all: [{ path: "*.css" }, { not: { path: "*.module.css" } }],
        },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
