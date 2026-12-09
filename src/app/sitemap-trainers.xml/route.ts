/**
 * @fileoverview Trainers sitemap at `/sitemap-trainers.xml`.
 */

import {
  buildUrlSetXml,
  pathsForSitemapAsync,
  sitemapResponse,
} from "@/libs/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const paths = await pathsForSitemapAsync("trainers");
  return sitemapResponse(buildUrlSetXml(paths));
}
