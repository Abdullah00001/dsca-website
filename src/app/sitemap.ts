/**
 * @fileoverview XML sitemap aligned with the live routes on dsca.com.bd.
 * Excludes non-indexed utility pages such as `/thank-you`.
 * @module app/sitemap
 */

import type { MetadataRoute } from "next";
import { listAllBlogSlugs } from "@/features/blog";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import {
  AREA_LIST,
  TRAINERS,
  locationPath,
  trainerPath,
} from "@/libs/catalog";
import { SITE_URL } from "@/libs/seo";

/**
 * Generates the public XML sitemap for live canonical routes.
 *
 * @returns Sitemap entries for the current site surface.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/courses",
    "/trainers",
    "/location",
    "/blog",
    "/about",
    "/certificate",
    "/sca-certification",
    "/gallery",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    ...listCourseDetailSlugs().map((slug) => `/courses/${slug}`),
    ...TRAINERS.map((trainer) => trainerPath(trainer)),
    ...listAllBlogSlugs().map((slug) => `/blog/${slug}`),
    ...AREA_LIST.map((area) => locationPath(area[0])),
  ];

  const lastModified = new Date();

  return paths.map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: path === "/" ? ("daily" as const) : ("weekly" as const),
    priority: path === "/" ? 1 : 0.7,
  }));
}
