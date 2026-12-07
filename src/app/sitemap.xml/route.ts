/**
 * @fileoverview Sitemap index at `/sitemap.xml` (points at named child sitemaps).
 */

import {
  buildSitemapIndexXml,
  sitemapResponse,
} from "@/libs/sitemap";

export function GET() {
  return sitemapResponse(buildSitemapIndexXml());
}
