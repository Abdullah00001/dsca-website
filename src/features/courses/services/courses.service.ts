/**
 * @fileoverview Courses Service Layer
 * @module features/courses/services
 */

import { ADVANCE_COURSE_DETAIL } from "@/features/courses/lib/details/advance";
import { FOOD_COURSE_DETAIL } from "@/features/courses/lib/details/food";
import { INTERMEDIATE_COURSE_DETAIL } from "@/features/courses/lib/details/intermediate";
import { PROFESSIONAL_COURSE_DETAIL } from "@/features/courses/lib/details/professional";
import { STARTER_COURSE_DETAIL } from "@/features/courses/lib/details/starter";
import { courseIdFromSlug, courseSlug } from "@/libs/catalog";
import type { CourseDetail, CoursesItem } from "../types";

/**
 * Local course documents. Replace this map with the course API response;
 * each record already matches {@link CourseDetail}.
 */
const COURSE_DETAILS: readonly CourseDetail[] = [
  INTERMEDIATE_COURSE_DETAIL,
  PROFESSIONAL_COURSE_DETAIL,
  STARTER_COURSE_DETAIL,
  ADVANCE_COURSE_DETAIL,
  FOOD_COURSE_DETAIL,
];

/**
 * Detail document for one course, or null when that page is not published.
 * Accepts either the canonical URL slug (`barista-intermediate`) or internal id (`intermediate`).
 *
 * @param slug - Course route slug or internal id.
 * @returns The document, or null.
 */
export function getCourseDetail(slug: string): CourseDetail | null {
  const id = courseIdFromSlug(slug);
  return COURSE_DETAILS.find((detail) => detail.slug === id || detail.slug === slug) ?? null;
}

/**
 * Canonical URL slugs that currently have a detail page.
 *
 * @returns Published detail URL slugs.
 */
export function listCourseDetailSlugs(): string[] {
  return COURSE_DETAILS.map((detail) => courseSlug(detail.slug));
}

/**
 * Fetches Courses data items with simulated latency.
 */
export async function getCoursesItems(): Promise<CoursesItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return [
    {
      id: "1",
      name: "Sample Courses Item",
      status: "active",
      createdAt: new Date().toISOString(),
    },
  ];
}
