/**
 * @fileoverview Blog sitemap at `/sitemap-blog.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemap,
  sitemapResponse,
} from "@/libs/sitemap";

export function GET() {
  return sitemapResponse(buildUrlSetXml(pathsForSitemap("blog")));
}
