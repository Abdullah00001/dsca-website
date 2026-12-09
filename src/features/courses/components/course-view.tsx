/**
 * @fileoverview Course detail coordinator.
 * @module features/courses/components/course-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { CourseCertSection } from "@/features/courses/components/course-cert-section";
import { CourseDetailSection } from "@/features/courses/components/course-detail-section";
import { CourseFaqSection } from "@/features/courses/components/course-faq-section";
import { CourseGlanceSection } from "@/features/courses/components/course-glance-section";
import { CourseHeroSection } from "@/features/courses/components/course-hero-section";
import { CourseRelatedSection } from "@/features/courses/components/course-related-section";
import { COURSE_DETAIL_CONTENT } from "@/features/courses/lib/detail-content";
import { COURSES, findById, type CatalogCourse } from "@/features/courses/lib";
import type { CourseDetail } from "@/features/courses/types/course-detail";
import { getPublicTrainers } from "@/features/trainers/lib/trainers-public";
import { PAGE_CTA_POUR } from "@/libs/page-cta";

/**
 * Props for {@link CourseView}.
 */
export type CourseViewProps = {
  detail: CourseDetail;
};

/**
 * Reads one at-a-glance cell.
 */
function fact(detail: CourseDetail, label: string): string | undefined {
  return detail.glance?.facts.find((item) => item.label === label)?.value;
}

/**
 * Full course detail page: photo hero, at-a-glance strip, syllabus/benefits/trainer
 * split beside the sticky fee card, certification band, FAQ, related courses, and CTA.
 *
 * @param props - Course document.
 * @returns Course page.
 */
export async function CourseView({ detail }: CourseViewProps) {
  const catalog = findById(COURSES, detail.slug);
  if (!catalog) {
    return null;
  }

  const trainers = await getPublicTrainers();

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

  const faqItems = detail.faq?.items ?? COURSE_DETAIL_CONTENT.faq;
  const ctaContent = detail.footer
    ? { ...PAGE_CTA_POUR, cta: detail.footer.cta }
    : PAGE_CTA_POUR;

  return (
    <PagesShell>
      <CourseHeroSection
        course={course}
        title={detail.hero.title}
        accent={detail.hero.accent}
        crumbs={detail.hero.crumbs}
        maxStudents={fact(detail, "Batch size")}
        enroll={detail.hero.enroll}
      />
      {detail.glance ? (
        <CourseGlanceSection
          title={detail.glance.title}
          accent={detail.glance.accent}
          facts={detail.glance.facts}
          discount={course.off}
        />
      ) : null}
      <CourseDetailSection
        course={course}
        detail={detail}
        batchValue={fact(detail, "Batch size")}
        nextValue={fact(detail, "Batch starts")}
        trainers={trainers}
      />
      {detail.certification ? (
        <CourseCertSection
          title={detail.certification.title}
          accent={detail.certification.accent}
          body={detail.certification.body}
          image={detail.certification.image}
          imageAlt={detail.certification.imageAlt}
          cta={detail.certification.cta}
        />
      ) : null}
      <CourseFaqSection
        title={detail.faq?.title ?? "Frequently Asked Questions"}
        accent={detail.faq?.accent}
        items={faqItems}
      />
      <CourseRelatedSection course={course} />
      <PageCta content={ctaContent} />
    </PagesShell>
  );
}
