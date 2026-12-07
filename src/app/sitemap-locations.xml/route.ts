/**
 * @fileoverview Location pages sitemap at `/sitemap-locations.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemap,
  sitemapResponse,
} from "@/libs/sitemap";

export function GET() {
  return sitemapResponse(buildUrlSetXml(pathsForSitemap("locations")));
}
