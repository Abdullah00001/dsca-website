/**
 * @fileoverview Trainers sitemap at `/sitemap-trainers.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemap,
  sitemapResponse,
} from "@/libs/sitemap";

export function GET() {
  return sitemapResponse(buildUrlSetXml(pathsForSitemap("trainers")));
}
