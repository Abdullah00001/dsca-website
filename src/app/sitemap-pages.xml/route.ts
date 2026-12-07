/**
 * @fileoverview Static pages sitemap at `/sitemap-pages.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemap,
  sitemapResponse,
} from "@/libs/sitemap";

export function GET() {
  return sitemapResponse(buildUrlSetXml(pathsForSitemap("pages")));
}
