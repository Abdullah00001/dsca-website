/**
 * @fileoverview Blog sitemap at `/sitemap-blog.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemapAsync,
  sitemapResponse,
} from "@/libs/sitemap";

export async function GET() {
  const paths = await pathsForSitemapAsync("blog");
  return sitemapResponse(buildUrlSetXml(paths));
}
