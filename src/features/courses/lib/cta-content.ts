/**
 * @fileoverview Courses index closing CTA. Detail pages keep {@link PAGE_CTA_POUR}.
 * @module features/courses/lib/cta-content
 */

import type { PageCtaContent } from "@/libs/page-cta";

/** Closing band on the courses listing only. */
export const COURSES_CTA_CONTENT: PageCtaContent = {
  eyebrow: "Next batch · 12 seats",
  titleBefore: "Ready to start your",
  titleAccent: "barista career?",
  body: "Compare all courses and enroll today.",
  cta: { label: "Enroll now", href: "/contact" },
};
