/**
 * @fileoverview Sitemap path lists and XML builders matching dsca.com.bd.
 * Serves `/sitemap.xml` (index) plus named child sitemaps.
 * @module libs/sitemap
 */

import { listPublicBlogSlugs } from "@/features/blog/lib/blog-public";
import { listPublicTrainerSlugs } from "@/features/trainers/lib/trainers-public";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import {
  AREA_LIST,
  locationPath,
  trainerPath,
} from "@/libs/catalog";
import { SITE_URL } from "@/libs/seo";

/** Child sitemap ids that appear in the index (production filenames). */
export const SITEMAP_CHILDREN = [
  "pages",
  "courses",
  "locations",
  "trainers",
  "blog",
] as const;

export type SitemapChildId = (typeof SITEMAP_CHILDREN)[number];

/** Static marketing / legal paths for `sitemap-pages.xml`. */
export const PAGE_PATHS = [
  "/",
  "/about",
  "/certificate",
  "/sca-certification",
  "/gallery",
  "/contact",
  "/privacy-policy",
  "/terms-and-conditions",
] as const;

/**
 * Absolute URL for an app path.
 */
export function absoluteUrl(path: string): string {
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path}`;
}

/**
 * Public path for a named child sitemap file.
 */
export function childSitemapPath(id: SitemapChildId): string {
  return `/sitemap-${id}.xml`;
}

/**
 * Paths included in each named child sitemap.
 */
export function pathsForSitemap(id: SitemapChildId): string[] {
  switch (id) {
    case "pages":
      return [...PAGE_PATHS];
    case "courses":
      return [
        "/courses",
        ...listCourseDetailSlugs().map((slug) => `/courses/${slug}`),
      ];
    case "locations":
      return [
        "/location",
        ...AREA_LIST.map((area) => locationPath(area[0])),
      ];
    case "trainers":
      return ["/trainers"];
    case "blog":
      // Child sitemap routes are async; pathsForSitemap stays sync for pages/courses.
      return ["/blog"];
  }
}

/**
 * Async path lists when a child sitemap needs DB (blog / trainers).
 */
export async function pathsForSitemapAsync(
  id: SitemapChildId,
): Promise<string[]> {
  if (id === "blog") {
    const slugs = await listPublicBlogSlugs();
    return ["/blog", ...slugs.map((slug) => `/blog/${slug}`)];
  }
  if (id === "trainers") {
    const slugs = await listPublicTrainerSlugs();
    return ["/trainers", ...slugs.map((slug) => trainerPath({ slug }))];
  }
  return pathsForSitemap(id);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatLastMod(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "+00:00");
}

/**
 * Builds a sitemap index XML document pointing at named child sitemaps.
 */
export function buildSitemapIndexXml(lastModified = new Date()): string {
  const lastmod = formatLastMod(lastModified);
  const body = SITEMAP_CHILDREN.map((id) => {
    const loc = escapeXml(absoluteUrl(childSitemapPath(id)));
    return `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>
`;
}

/**
 * Builds a urlset XML document for the given app paths.
 */
export function buildUrlSetXml(
  paths: readonly string[],
  lastModified = new Date(),
): string {
  const lastmod = formatLastMod(lastModified);
  const body = paths
    .map((path) => {
      const loc = escapeXml(absoluteUrl(path));
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

/**
 * XML Response helper for sitemap route handlers.
 */
export function sitemapResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
