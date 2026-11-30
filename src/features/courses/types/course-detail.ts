/**
 * @fileoverview Course detail document. A later API response uses this shape.
 * @module features/courses/types/course-detail
 */

/** Link rendered as the shared button. */
export type CourseDetailLink = {
  label: string;
  href: string;
};

/** One breadcrumb. The current page omits `href`. */
export type CourseDetailCrumb = {
  label: string;
  href?: string;
};

/** One cell in the at-a-glance row. */
export type CourseGlanceFact = {
  label: string;
  value: string;
  /** Struck price shown beside `value`. */
  compareAt?: string;
  /**
   * ISO start time. When it parses, the cell shows this instead of `value`.
   */
  startsAt?: string;
};

/** One course detail page. Omitted blocks are not rendered. */
export type CourseDetail = {
  slug: string;
  meta: {
    title: string;
    description: string;
  };
  hero: {
    crumbs: readonly CourseDetailCrumb[];
    title: string;
    /** Word or phrase inside `title` drawn in the gold italic accent. */
    accent?: string;
    body: string;
    enroll: CourseDetailLink;
  };
  glance?: {
    title: string;
    accent?: string;
    facts: readonly CourseGlanceFact[];
  };
  quote?: {
    text: string;
  };
  audience?: {
    title: string;
    accent?: string;
    body: string;
  };
  learn?: {
    title: string;
    accent?: string;
    items: readonly string[];
  };
  certification?: {
    title: string;
    accent?: string;
    body: string;
    image: string;
    imageAlt: string;
    cta: CourseDetailLink;
  };
  why?: {
    title: string;
    accent?: string;
    body: string;
    benefits: readonly string[];
  };
  trainer?: {
    title: string;
    accent?: string;
    /** Shown as “Lead trainer: {name}” when the document includes one. */
    name?: string;
    cta: CourseDetailLink;
  };
  fees?: {
    title: string;
    accent?: string;
    priceLabel: string;
    price: string;
    compareAt?: string;
    cta: CourseDetailLink;
  };
  faq?: {
    title: string;
    accent?: string;
    items: readonly (readonly [string, string])[];
  };
  footer?: {
    cta: CourseDetailLink;
  };
};
