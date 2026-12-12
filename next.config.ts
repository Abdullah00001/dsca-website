import type { NextConfig } from "next";

const REDIRECT_PAIRS: readonly [string, string][] = [
  // Contact
  ["/contact-us", "/contact"],

  // Locations -> /location & /location/barista-course-in-{area}
  ["/locations", "/location"],
  ["/locations/:slug", "/location/barista-course-in-:slug"],
  ["/barista-course-dhaka-areas", "/location"],
  [
    "/barista-course-:area(farmgate|indira-road|karwan-bazar|dhanmondi|rajabazar|green-road|shahbag|tejgaon|bijoy-sarani|agargaon|hatirjheel|elephant-road|mirpur|uttara)",
    "/location/barista-course-in-:area",
  ],

  // Trainers -> /trainers & /trainers/{slug}
  ["/trainer", "/trainers"],
  ["/trainner", "/trainers"],
  ["/trainer/:slug", "/trainers/:slug"],
  ["/trainers/zobayer", "/trainers/zobayer-hosen"],
  ["/trainers/mehedy", "/trainers/mehedy-hasan"],
  ["/trainers/abdullah", "/trainers/abdullah-al-nahid"],
  ["/trainers/motaher", "/trainers/motaher-hossain-ebon"],

  // Courses -> /courses/{canonical-slug}
  ["/courses/intermediate", "/courses/barista-intermediate"],
  ["/courses/professional", "/courses/barista-professional"],
  ["/courses/starter", "/courses/barista-starter-pack"],
  ["/courses/dsca-barista-starter-pack", "/courses/barista-starter-pack"],
  ["/courses/advance", "/courses/barista-advance-professional"],
  ["/courses/food", "/courses/food-safety-management"],
  ["/barista-intermediate", "/courses/barista-intermediate"],
  ["/barista-professional", "/courses/barista-professional"],
  ["/dsca-barista-starter-pack", "/courses/barista-starter-pack"],
  ["/barista-advance-professional", "/courses/barista-advance-professional"],
  ["/food-safety-management", "/courses/food-safety-management"],

  // Blog -> /blog/{canonical-slug}
  ["/blog/choose", "/blog/how-to-choose-coffee-without-knowing-much"],
  ["/blog/course", "/blog/who-should-choose-barista-course-in-dhaka"],
  ["/blog/growth", "/blog/why-coffee-shops-are-growing-fast-in-bangladesh"],
  [
    "/blog/career",
    "/blog/barista-career-guide-bangladesh-cafes-hotels-and-freelancing",
  ],
  [
    "/who-should-choose-barista-course-in-dhaka",
    "/blog/who-should-choose-barista-course-in-dhaka",
  ],
  [
    "/how-to-choose-coffee-without-knowing-much",
    "/blog/how-to-choose-coffee-without-knowing-much",
  ],
  [
    "/how-to-choose-coffee-without-knowing-much-a-simple-beginners-guide",
    "/blog/how-to-choose-coffee-without-knowing-much",
  ],
  [
    "/why-coffee-shops-are-growing-fast-in-bangladesh",
    "/blog/why-coffee-shops-are-growing-fast-in-bangladesh",
  ],
  [
    "/barista-career-guide-bangladesh-cafes-hotels-and-freelancing",
    "/blog/barista-career-guide-bangladesh-cafes-hotels-and-freelancing",
  ],
  [
    "/barista-career-guide-bangladesh-cafes-hotels-and-freelancing-2",
    "/blog/barista-career-guide-bangladesh-cafes-hotels-and-freelancing",
  ],

  // Legacy certificate verification URL -> /certificate?code=:roll
  ["/verify-certificate/:roll", "/certificate?code=:roll"],

  // Legal -> /privacy-policy & /terms-and-conditions
  ["/privacy", "/privacy-policy"],
  ["/terms", "/terms-and-conditions"],
];

function spacesImageHosts(): string[] {
  const hosts = new Set<string>(["**.digitaloceanspaces.com"]);
  for (const raw of [
    process.env.S3_PUBLIC_URL,
    process.env.S3_ENDPOINT,
    process.env.NEXT_PUBLIC_S3_PUBLIC_URL,
  ]) {
    if (!raw?.trim()) continue;
    try {
      hosts.add(new URL(raw.trim()).hostname);
    } catch {
      // ignore invalid env URLs
    }
  }
  return Array.from(hosts);
}

const nextConfig: NextConfig = {
  /* config options here */
  // Local build → copy `.next/standalone` to the 1GB VPS (no on-server compile).
  output: "standalone",
  reactCompiler: true,
  // Keep local SQLite (and other runtime writes) from thrashing Fast Refresh.
  webpack: (config) => {
    const ignored = [
      "**/node_modules/**",
      "**/.git/**",
      "**/data/**",
      "**/.local/**",
      "**/*.db",
      "**/*.db-*",
    ];
    const prev = config.watchOptions?.ignored;
    config.watchOptions = {
      ...config.watchOptions,
      ignored: [
        ...(Array.isArray(prev) ? prev : prev ? [prev] : []),
        ...ignored,
      ],
    };
    return config;
  },
  images: {
    remotePatterns: spacesImageHosts().map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
  async redirects() {
    return REDIRECT_PAIRS.flatMap(([source, destination]) => [
      { source, destination, statusCode: 301 as const },
      { source: `${source}/`, destination, statusCode: 301 as const },
    ]);
  },
  async headers() {
    return [
      {
        source: "/dsca-739482/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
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
