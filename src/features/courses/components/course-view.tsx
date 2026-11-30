/**
 * @fileoverview Course detail coordinator.
 * @module features/courses/components/course-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { CourseDetailSection } from "@/features/courses/components/course-detail-section";
import { CourseHeroSection } from "@/features/courses/components/course-hero-section";
import { CourseRelatedSection } from "@/features/courses/components/course-related-section";
import type { CatalogCourse } from "@/features/courses/lib";
import { PAGE_CTA_POUR } from "@/libs/page-cta";

/**
 * Props for {@link CourseView}.
 */
export type CourseViewProps = { course: CatalogCourse };

/**
 * One course: hero, syllabus, related courses, and the closing CTA.
 *
 * @param props - Course record.
 * @returns Course page.
 */
export function CourseView({ course }: CourseViewProps) {
  return (
    <PagesShell>
      <CourseHeroSection course={course} />
      <CourseDetailSection course={course} />
      <CourseRelatedSection course={course} />
      <PageCta content={PAGE_CTA_POUR} />
    </PagesShell>
  );
}
