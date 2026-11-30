/**
 * @fileoverview Course detail coordinator.
 * @module features/courses/components/course-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { CourseDetailSection } from "@/features/courses/components/course-detail-section";
import { CourseHeroSection } from "@/features/courses/components/course-hero-section";
import { CourseRelatedSection } from "@/features/courses/components/course-related-section";
import { COURSES, findById, type CatalogCourse } from "@/features/courses/lib";
import type { CourseDetail } from "@/features/courses/types/course-detail";
import { PAGE_CTA_POUR } from "@/libs/page-cta";

/**
 * Props for {@link CourseView}.
 */
export type CourseViewProps = {
  detail: CourseDetail;
};

/**
 * Reads one at-a-glance cell.
 *
 * @param detail - Course document.
 * @param label - Cell label.
 * @returns The cell value, when present.
 */
function fact(detail: CourseDetail, label: string): string | undefined {
  return detail.glance?.facts.find((item) => item.label === label)?.value;
}

/**
 * One course in the existing photo, syllabus, and fee-card layout.
 * Copy comes from the course document; the day plan stays on the catalog record.
 *
 * @param props - Course document.
 * @returns Course page.
 */
export function CourseView({ detail }: CourseViewProps) {
  const catalog = findById(COURSES, detail.slug);
  if (!catalog) {
    return null;
  }

  const course: CatalogCourse = {
    ...catalog,
    t: detail.hero.body,
    d: fact(detail, "Duration") ?? catalog.d,
    lv: fact(detail, "Level") ?? catalog.lv,
    p: detail.fees?.price ?? catalog.p,
    o: detail.fees?.compareAt ?? catalog.o,
    learn: detail.learn ? [...detail.learn.items] : catalog.learn,
    best: detail.audience?.body ?? catalog.best,
  };

  return (
    <PagesShell>
      <CourseHeroSection
        course={course}
        title={detail.hero.title}
        maxStudents={fact(detail, "Batch size")}
      />
      <CourseDetailSection
        course={course}
        faq={detail.faq?.items}
        batchValue={fact(detail, "Batch size")}
        nextValue={fact(detail, "Batch starts")}
      />
      <CourseRelatedSection course={course} />
      <PageCta content={PAGE_CTA_POUR} />
    </PagesShell>
  );
}
