/**
 * @fileoverview Courses sitemap at `/sitemap-courses.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemap,
  sitemapResponse,
} from "@/libs/sitemap";

export function GET() {
  return sitemapResponse(buildUrlSetXml(pathsForSitemap("courses")));
}
