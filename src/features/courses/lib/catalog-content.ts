/**
 * @fileoverview Courses index filter labels.
 * @module features/courses/lib/catalog-content
 */

/** Pill labels. The first pill shows every course. */
export const COURSES_FILTERS = ["All", "Beginner", "Professional", "Best value", "Flagship", "Add-on"] as const;

/** Catalog band copy. */
export const COURSES_CATALOG_CONTENT = {
  filterLabel: "Filter courses",
} as const;
