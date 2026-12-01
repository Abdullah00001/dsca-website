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
      {
        source: "/trainers",
        destination: "/trainer",
        statusCode: 301,
      },
      {
        source: "/trainers/",
        destination: "/trainer",
        statusCode: 301,
      },
      {
        source: "/trainers/zobayer",
        destination: "/trainer/zobayer-hosen",
        statusCode: 301,
      },
      {
        source: "/trainers/zobayer/",
        destination: "/trainer/zobayer-hosen",
        statusCode: 301,
      },
      {
        source: "/trainers/mehedy",
        destination: "/trainer/mehedy-hasan",
        statusCode: 301,
      },
      {
        source: "/trainers/mehedy/",
        destination: "/trainer/mehedy-hasan",
        statusCode: 301,
      },
      {
        source: "/trainers/abdullah",
        destination: "/trainer/abdullah-al-nahid",
        statusCode: 301,
      },
      {
        source: "/trainers/abdullah/",
        destination: "/trainer/abdullah-al-nahid",
        statusCode: 301,
      },
      {
        source: "/trainers/motaher",
        destination: "/trainer/motaher-hossain-ebon",
        statusCode: 301,
      },
      {
        source: "/trainers/motaher/",
        destination: "/trainer/motaher-hossain-ebon",
        statusCode: 301,
      },
      {
        source: "/trainner",
        destination: "/trainer",
        statusCode: 301,
      },
      {
        source: "/trainner/",
        destination: "/trainer",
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
