/**
 * @fileoverview Minimal sitemap until feature routes are rebuilt.
 * @module app/sitemap
 */

import type { MetadataRoute } from "next";
import { listCourseDetailSlugs } from "@/features/courses/services/courses.service";
import { AREA_LIST, POSTS, TRAINERS, trainerPath } from "@/libs/catalog";
import { SITE_URL } from "@/libs/seo";

/**
 * Generates the public sitemap for known routes.
 *
 * @returns Sitemap entries for the current site surface.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/courses",
    "/trainer",
    "/locations",
    "/blog",
    "/about",
    "/certificate",
    "/gallery",
    "/contact",
    "/privacy",
    "/terms",
    ...listCourseDetailSlugs().map((slug) => `/courses/${slug}`),
    ...TRAINERS.map((trainer) => trainerPath(trainer)),
    ...POSTS.map((post) => `/blog/${post.id}`),
    ...AREA_LIST.map((area) => `/locations/${area[0]}`),
  ];

  return paths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" as const : "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
}
