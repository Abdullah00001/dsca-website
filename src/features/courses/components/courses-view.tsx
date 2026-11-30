/**
 * @fileoverview Courses index coordinator. Composes the listing sections.
 * @module features/courses/components/courses-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { CoursesCatalogSection } from "@/features/courses/components/courses-catalog-section";
import { CoursesCompareSection } from "@/features/courses/components/courses-compare-section";
import { CoursesFaqSection } from "@/features/courses/components/courses-faq-section";
import { CoursesHeroSection } from "@/features/courses/components/courses-hero-section";
import { PAGE_CTA_POUR } from "@/libs/page-cta";

/**
 * Courses listing: hero, filters, comparison table, FAQ, and closing CTA.
 *
 * @returns Courses page.
 */
export function CoursesView() {
  return (
    <PagesShell>
      <CoursesHeroSection />
      <CoursesCatalogSection />
      <CoursesCompareSection />
      <CoursesFaqSection />
      <PageCta content={PAGE_CTA_POUR} />
    </PagesShell>
  );
}
